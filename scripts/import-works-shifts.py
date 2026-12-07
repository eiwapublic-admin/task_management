#!/usr/bin/env python3
"""FileMaker（eWork2）の「作業明細」「勤務表日別」から、指定した期間の勤務実績を eWorks に入れる SQL を作る。

データ（個人名・勤務実績）はリポジトリに入れない。手元で SQL を作り、Supabase の SQL Editor で実行する。
並行運用の間に、FileMaker の直近の月を eWorks へ写すためのもの（2026-12-07 決定: まず 2026年10・11月）。
何度実行しても同じ結果になる。

使い方:
  python3 scripts/import-works-shifts.py --detail 作業明細.csv --daily 勤務表日別.csv \
    --from 2026-10-01 --to 2026-11-30 > works-shifts.sql

取込のきまり:
  - 作業明細の 1 行 = works_shifts の 1 行（予定の開始・終了がある行だけ。空の日は入れない）
  - 予定のない日に実績だけある行（臨時の出勤）は、実績の時刻を予定にも入れ、補足に「予定なし」と残す
  - 予定 = 作業開始予定時刻／作業終了予定時刻、実績 = 作業開始時刻／作業終了時刻（FileMaker が採用した時刻。
    手入力 → 取込 → 予定 の順で決まった値）。有休の日も FileMaker は時間を数えているので、そのまま入れる
  - パターンは出退勤タイプの名前で works_shift_patterns に合わせる。現場は作業明細の納品場所コード、
    なければその人の勤務体系の主な現場
  - 日別の備考が「テレワーク」の日はテレワークの印を付ける
  - 残業・休日の時間は eWorks にまだ列がない（Phase 5）ため、補足（note）に「FileMaker: 残業 1 時間」の形で残す
  - eWorks で出勤・退勤を記録した日、手で追加・変更した日、打刻のある日が 1 日でもある「人 × 月」は、
    eWorks で運用を始めた月として eWorks を正とし、その月は何も変えない（FileMaker の行も入れない）。
    それ以外の期間内の予定は消して FileMaker の行で置き換える
  - 交通費（日別）は、eWorks で入力していない日だけ入れる
"""
import argparse
import csv
import io
import sys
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
    y, m, d = s.split('-')
    return f'{int(y):04d}-{int(m):02d}-{int(d):02d}'


def tm(s):
    s = (s or '').strip()
    if not s:
        return None
    p = s.split(':')
    return f'{int(p[0]):02d}:{int(p[1]):02d}'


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
    return "'" + str(v).replace("'", "''") + "'"


def hours(v):
    return ('%g' % v)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--detail', required=True, help='作業明細.csv')
    ap.add_argument('--daily', required=True, help='勤務表日別.csv')
    ap.add_argument('--from', dest='dfrom', required=True)
    ap.add_argument('--to', dest='dto', required=True)
    a = ap.parse_args()

    telework, fees = set(), {}
    for r in read_csv(a.daily):
        d = date(r.get('出勤日付'))
        if not d or not (a.dfrom <= d <= a.dto):
            continue
        key = (r['担当者コード'], d)
        if 'テレワーク' in r.get('備考', ''):
            telework.add(key)
        fee = int(num(r.get('交通費')))
        if fee > 0:
            fees[key] = (fee, r.get('交通機関補足', '')[:200])

    shifts, skipped = [], 0
    for r in read_csv(a.detail):
        d = date(r.get('出勤日付'))
        if not d or not (a.dfrom <= d <= a.dto):
            continue
        ps, pe = tm(r.get('作業開始予定時刻')), tm(r.get('作業終了予定時刻'))
        acs, ace = tm(r.get('作業開始時刻')), tm(r.get('作業終了時刻'))
        notes = []
        if not ps or not pe or ps >= pe:
            # 予定のない日に実績だけ入っている（臨時の出勤）。eWorks の予定は必須なので実績の時刻を予定にも入れる
            if not acs or not ace or acs >= ace:
                if acs:
                    skipped += 1
                continue
            ps, pe = acs, ace
            notes.append('予定なし')
        ot, hol = num(r.get('うち実績残業時間')), num(r.get('うち実績休日時間'))
        if ot:
            notes.append(f'残業 {hours(ot)} 時間')
        if hol:
            notes.append(f'休日 {hours(hol)} 時間')
        note = ('FileMaker: ' + '・'.join(notes)) if notes else (r.get('備考') or None)
        key = (r['担当者コード'], d)
        shifts.append((key[0], d, r.get('出退勤タイプ') or None, r.get('納品場所コード') or None,
                       ps, pe, acs, ace, key in telework, note))

    w = sys.stdout.write
    w(f'-- FileMaker の勤務実績の取込（{a.dfrom}〜{a.dto}、作業明細 {len(shifts)} 行・交通費 {len(fees)} 日）\n')
    if skipped:
        w(f'-- 予定の時刻がなく入れなかった行: {skipped}\n')
    w('begin;\n')
    w('create temp table fm_shift (code text, d date, ptype text, site text, ps time, pe time, acs time, ace time, tw boolean, note text) on commit drop;\n')
    for i in range(0, len(shifts), 500):
        vals = ',\n  '.join('(' + ', '.join(q(v) for v in s) + ')' for s in shifts[i:i + 500])
        w(f'insert into fm_shift values\n  {vals};\n')
    w('create temp table fm_fee (code text, d date, fee integer, note text) on commit drop;\n')
    if fees:
        vals = ',\n  '.join(f'({q(k[0])}, {q(k[1])}, {v[0]}, {q(v[1])})' for k, v in sorted(fees.items()))
        w(f'insert into fm_fee values\n  {vals};\n')
    w(f"""
-- eWorks を正として残す「人 × 月」（出勤・退勤の記録、手で追加・変更、打刻が 1 日でもある月）
create temp table keep_month on commit drop as
select distinct sh.staff_id, date_trunc('month', sh.work_date)::date as m from works_shifts sh
where sh.work_date between {q(a.dfrom)} and {q(a.dto)}
  and (sh.actual_start is not null or sh.actual_end is not null or sh.source = 'manual'
       or exists (select 1 from works_punches p where p.shift_id = sh.id));

delete from works_shifts sh
where sh.work_date between {q(a.dfrom)} and {q(a.dto)}
  and not exists (select 1 from keep_month k where k.staff_id = sh.staff_id and k.m = date_trunc('month', sh.work_date)::date);

insert into works_shifts (staff_id, work_date, site_id, pattern_id, plan_start, plan_end, actual_start, actual_end, telework, note, source)
select s.id, f.d,
       coalesce(site.id, (select sc.main_site_id from works_staff_schedules sc where sc.staff_id = s.id order by sc.valid_from desc limit 1)),
       p.id, f.ps, f.pe, f.acs, f.ace, f.tw, f.note, 'auto'
from fm_shift f
join works_staff s on s.code = f.code
left join works_shift_patterns p on p.name = f.ptype
left join works_sites site on site.code = f.site
where not exists (select 1 from keep_month k where k.staff_id = s.id and k.m = date_trunc('month', f.d)::date);

insert into works_days (staff_id, work_date, transport_fee, transport_note)
select s.id, f.d, f.fee, nullif(f.note, '')
from fm_fee f join works_staff s on s.code = f.code
on conflict (staff_id, work_date) do nothing;

-- 取り込めなかった担当者コード（works_staff にない）
select 'unknown staff' as check, f.code, count(*) from fm_shift f
where not exists (select 1 from works_staff s where s.code = f.code) group by f.code;
commit;
""")


if __name__ == '__main__':
    sys.exit(main())
