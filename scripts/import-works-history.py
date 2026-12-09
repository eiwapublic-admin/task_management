#!/usr/bin/env python3
"""FileMaker（eWork2）の過去の勤務実績（作業明細・勤務表日別・勤務表月締め）を eWorks に入れる SQL を年ごとに作る。

データ（個人名・勤務実績）はリポジトリに入れない。手元で SQL を作り、Supabase で実行する。
2026年10・11月分は scripts/import-works-shifts.py で取込済み（2026-12-07）。こちらはそれより前（既定 〜2026-09-30）。

使い方:
  python3 scripts/import-works-history.py --detail 作業明細.csv --daily 勤務表日別.csv --month 勤務表月締め.csv \
    [--detail-diff 作業明細_差分.csv --daily-diff 勤務表日別_差分.csv] --to 2026-09-30 --out 出力フォルダ

  --detail-diff / --daily-diff は「修正タイムスタンプ≥…」で書き出した差分。同じ「人 × 日」は差分の行で置き換える。
  出力: 出力フォルダ/works-history-YYYY.sql（年ごと。1 ファイル 1 トランザクション、何度実行しても同じ結果）と summary.txt

取込のきまり（import-works-shifts.py と同じ。違いは ★）:
  - 作業明細の 1 行 = works_shifts の 1 行。予定も実績もない行は入れない
  - 予定のない行（臨時の出勤・予定を入れていなかった頃）は実績の時刻を予定にも入れ、補足に「予定なし」
  - ★予定の開始と終了が逆（17:00〜9:00 など）の行は入れ替える（実績も同じく逆なら入れ替える）
  - ★「1100」のような区切りのない時刻は、実績の時刻があればそれを使う。24:00 はそのまま 24:00
  - ★残業・休日の時間は FileMaker の値（うち実績残業時間・うち実績休日時間）を overtime_minutes / holiday_minutes に固定
  - パターンは出退勤タイプの名前で works_shift_patterns に合わせる（ないものは空）。現場は納品場所コード、
    なければその日に有効な勤務体系の主な現場
  - 日別の備考が「テレワーク」の日はテレワークの印
  - 交通費: 日別の交通費 → works_days、月締めの通勤手当 → works_months（FileMaker の交通費計 = 両者の合計）
  - ★皆勤: 月締めの皆勤フラグを works_months.perfect_attendance に固定（対象外のスタッフには使われない）
  - works_staff にない担当者コード（テスト用など）は入れず、summary.txt に件数を出す
  - その年の期間（〜--to）の works_shifts・works_days・works_months は消して入れ直す
"""
import argparse
import collections
import csv
import io
import os
import re
import unicodedata


def norm(s):
    return unicodedata.normalize('NFC', (s or '').strip())


def read_csv(path):
    text = open(path, encoding='utf-8-sig', newline='').read().replace('\r\n', '\n').replace('\r', '\n')
    rows = list(csv.reader(io.StringIO(text)))
    head = [norm(h) for h in rows[0]]
    return [dict(zip(head, (norm(c) for c in r))) for r in rows[1:] if any(c.strip() for c in r)]


def date(s):
    s = (s or '').split(' ')[0].replace('/', '-')
    if not s:
        return None
    p = s.split('-')
    if len(p) == 2:
        p.append('1')
    y, m, d = p
    return f'{int(y):04d}-{int(m):02d}-{int(d):02d}'


def tm(s):
    """(時刻 or None, 読めなかったか)"""
    s = (s or '').strip()
    if not s:
        return None, False
    m = re.match(r'^(\d{1,2}):(\d{2})', s)
    if not m:
        return None, True
    h, mi = int(m.group(1)), int(m.group(2))
    if h > 24 or mi > 59 or (h == 24 and mi):
        return None, True
    return f'{h:02d}:{mi:02d}', False


def num(s):
    try:
        return float(s or 0)
    except ValueError:
        return 0.0


def q(v):
    if v is None or v == '':
        return 'null'
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def merge(base, diff, to):
    rows = [r for r in base if (date(r.get('出勤日付')) or '9999') <= to]
    if not diff:
        return rows, 0
    dd = [r for r in diff if (date(r.get('出勤日付')) or '9999') <= to]
    keys = {(r['担当者コード'], date(r['出勤日付'])) for r in dd}
    return [r for r in rows if (r['担当者コード'], date(r['出勤日付'])) not in keys] + dd, len(keys)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--detail', required=True)
    ap.add_argument('--daily', required=True)
    ap.add_argument('--month', required=True)
    ap.add_argument('--detail-diff')
    ap.add_argument('--daily-diff')
    ap.add_argument('--staff-codes', required=True, help='works_staff のコード（カンマ区切り）')
    ap.add_argument('--to', default='2026-09-30')
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    staff = set(a.staff_codes.split(','))
    st = collections.Counter()
    unknown = collections.Counter()

    detail, nd = merge(read_csv(a.detail), read_csv(a.detail_diff) if a.detail_diff else None, a.to)
    daily, _ = merge(read_csv(a.daily), read_csv(a.daily_diff) if a.daily_diff else None, a.to)
    st['差分で置き換えた人×日'] = nd

    telework, fees = set(), {}
    for r in daily:
        d, code = date(r.get('出勤日付')), r['担当者コード']
        if not d or code not in staff:
            continue
        if 'テレワーク' in r.get('備考', ''):
            telework.add((code, d))
        fee = int(num(r.get('交通費')))
        if fee > 0:
            fees[(code, d)] = (fee, r.get('交通機関補足', '')[:200])

    shifts = []
    for r in detail:
        d, code = date(r.get('出勤日付')), r['担当者コード']
        if not d:
            continue
        if code not in staff:
            unknown[code] += 1
            continue
        (ps, bps), (pe, bpe) = tm(r.get('作業開始予定時刻')), tm(r.get('作業終了予定時刻'))
        (acs, _), (ace, _) = tm(r.get('作業開始時刻')), tm(r.get('作業終了時刻'))
        if bps or bpe:
            st['区切りのない予定時刻を実績で補正'] += 1
            ps, pe = (acs if bps else ps), (ace if bpe else pe)
        notes = []
        if ps and pe and ps > pe:
            ps, pe = pe, ps
            if acs and ace and acs > ace:
                acs, ace = ace, acs
            st['予定の開始・終了が逆→入れ替え'] += 1
        if not ps or not pe or ps >= pe:
            if not acs or not ace or acs >= ace:
                st['予定も実績もそろわず入れない' if (acs or ace) else '空の行（入れない）'] += 1
                continue
            ps, pe = acs, ace
            notes.append('予定なし')
        if r.get('備考'):
            notes.append(r['備考'])
        note = ('FileMaker: ' + '・'.join(notes)) if notes else None
        ot = int(round(num(r.get('うち実績残業時間')) * 60))
        hol = int(round(num(r.get('うち実績休日時間')) * 60))
        shifts.append((code, d, r.get('出退勤タイプ') or None, r.get('納品場所コード') or None,
                       ps, pe, acs, ace, (code, d) in telework, note, min(ot, 1440), min(hol, 1440)))
        st['勤務（入れる）'] += 1
        if notes and notes[0] == '予定なし':
            st['うち予定なし'] += 1

    months = []
    for r in read_csv(a.month):
        ym = date(r.get('年月'))
        if not ym or ym > a.to or r['担当者コード'] not in staff:
            continue
        fee = int(num(r.get('通勤手当支給額')))
        months.append((r['担当者コード'], ym[:7], fee or None, '通勤手当（FileMakerから）' if fee else None,
                       r.get('皆勤フラグ') == '1'))

    os.makedirs(a.out, exist_ok=True)
    years = sorted({s[1][:4] for s in shifts} | {k[1][:4] for k in fees} | {m[1][:4] for m in months})
    summary = collections.defaultdict(collections.Counter)
    for y in years:
        lo, hi = f'{y}-01-01', min(f'{y}-12-31', a.to)
        ys = [s for s in shifts if s[1][:4] == y]
        yf = sorted((k, v) for k, v in fees.items() if k[1][:4] == y)
        ym = [m for m in months if m[1][:4] == y]
        summary[y].update({'勤務': len(ys), '日別交通費': len(yf), '月締め': len(ym)})
        with open(os.path.join(a.out, f'works-history-{y}.sql'), 'w', encoding='utf-8') as f:
            w = f.write
            w(f'-- FileMaker の過去の勤務実績 {lo}〜{hi}（勤務 {len(ys)} 行・日別交通費 {len(yf)} 日・月締め {len(ym)} 件）\n')
            w('begin;\n')
            w('create temp table fm_shift (code text, d date, ptype text, site text, ps time, pe time, acs time, ace time, tw boolean, note text, ot int, hol int) on commit drop;\n')
            for i in range(0, len(ys), 1000):
                w('insert into fm_shift values\n  ' + ',\n  '.join('(' + ', '.join(q(v) for v in s) + ')' for s in ys[i:i + 1000]) + ';\n')
            w(f"""delete from works_shifts where work_date between {q(lo)} and {q(hi)};
insert into works_shifts (staff_id, work_date, site_id, pattern_id, plan_start, plan_end, actual_start, actual_end, telework, note, source, overtime_minutes, holiday_minutes)
select s.id, f.d,
       coalesce(site.id, (select sc.main_site_id from works_staff_schedules sc where sc.staff_id = s.id and sc.valid_from <= f.d order by sc.valid_from desc limit 1)),
       p.id, f.ps, f.pe, f.acs, f.ace, f.tw, f.note, 'auto', f.ot, f.hol
from fm_shift f
join works_staff s on s.code = f.code
left join works_shift_patterns p on p.name = f.ptype
left join works_sites site on site.code = f.site;
delete from works_days where work_date between {q(lo)} and {q(hi)};
""")
            if yf:
                w('insert into works_days (staff_id, work_date, transport_fee, transport_note)\nselect s.id, v.d::date, v.fee, v.note from (values\n  '
                  + ',\n  '.join(f'({q(k[0])}, {q(k[1])}, {v[0]}, {q(v[1])})' for k, v in yf)
                  + ') v(code, d, fee, note) join works_staff s on s.code = v.code;\n')
            w(f"delete from works_months where month between '{y}-01' and {q(hi[:7])};\n")
            if ym:
                w("insert into works_months (staff_id, month, transport_fee, transport_note, transport_auto, perfect_attendance, updated_at)\nselect s.id, v.m, v.fee, v.note, false, v.perfect, now() from (values\n  "
                  + ',\n  '.join(f'({q(m[0])}, {q(m[1])}, {q(m[2]) if m[2] else "null::int"}, {q(m[3]) if m[3] else "null::text"}, {q(m[4])})' for m in ym)
                  + ') v(code, m, fee, note, perfect) join works_staff s on s.code = v.code;\n')
            w('commit;\n')
    with open(os.path.join(a.out, 'summary.txt'), 'w', encoding='utf-8') as f:
        for k, v in st.items():
            f.write(f'{k}: {v}\n')
        f.write('works_staff にないコード（入れない）: ' + ', '.join(f'{k}={v}行' for k, v in sorted(unknown.items())) + '\n')
        for y in years:
            f.write(f'{y}: ' + '、'.join(f'{k} {v}' for k, v in summary[y].items()) + '\n')


if __name__ == '__main__':
    main()
