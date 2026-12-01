import { currentMonthJST, daysInMonth, shiftMonth, todayJST } from './reports'

// 廃棄物実測集計の取込で「シートの月」と「画面の対象月」の取り違えを防ぐ（2026-12-01〜）。
// 11月の集計表を12月の画面のまま取り込み、11月分が12月に入ってしまったことがあったため、
// 取込（Excel・写真/チャット）の保存前に次の3点を確かめ、怪しければ確認を挟む。
//   1. シートの見出し・ファイル名にある年月（「2026年11月」など）が対象月と違う
//   2. シートの曜日欄が対象月のカレンダーと合わない（曜日が合う別の月があればそれを候補にする）
//   3. まだ来ていない日（今日より後の日付）の値が入っている

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']

/** 'YYYY-MM' を「2026年11月」に */
export function formatMonthLabel(month) {
  const [y, m] = month.split('-').map(Number)
  return `${y}年${m}月`
}

/**
 * 文字列から年月を取り出す（「2026年11月」「令和8年11月」「2026/11」「2026-11」）。
 * 無ければ null。
 */
export function monthFromText(text) {
  const t = String(text ?? '').normalize('NFKC')
  let m = /(\d{4})\s*年\s*(\d{1,2})\s*月/.exec(t)
  let year = m ? Number(m[1]) : null
  if (!m) {
    m = /令和\s*(\d{1,2}|元)\s*年\s*(\d{1,2})\s*月/.exec(t)
    if (m) year = 2018 + (m[1] === '元' ? 1 : Number(m[1]))
  }
  if (!m) {
    m = /(20\d{2})\s*[/\-.]\s*(\d{1,2})(?!\d)/.exec(t)
    if (m) year = Number(m[1])
  }
  if (!m) return null
  const month = Number(m[2])
  if (month < 1 || month > 12) return null
  return `${year}-${String(month).padStart(2, '0')}`
}

/** 曜日欄の文字（「火」「(火)」「火曜日」「Tue」）を 0〜6 に。読めなければ null */
export function weekdayIndexOf(text) {
  const t = String(text ?? '').normalize('NFKC').replace(/[()（）\s]/g, '')
  if (!t) return null
  const ja = WEEKDAY_LABELS.indexOf(t[0])
  if (ja >= 0 && (t.length === 1 || /^.曜日?$/.test(t))) return ja
  const en = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(t.slice(0, 3).toLowerCase())
  return en >= 0 ? en : null
}

function weekdayOf(month, day) {
  return new Date(`${month}-${String(day).padStart(2, '0')}T00:00:00Z`).getUTCDay()
}

// 曜日欄（日 -> 0〜6）が month のカレンダーと何日合うか
function countWeekdayMatches(month, weekdays) {
  const last = daysInMonth(month)
  let match = 0
  let total = 0
  for (const [day, dow] of weekdays) {
    if (day > last) continue
    total += 1
    if (weekdayOf(month, day) === dow) match += 1
  }
  return { match, total }
}

/**
 * 月の取り違えの疑いを調べる。
 * @param {object} p
 * @param {string} p.targetMonth 画面で選んでいる対象月 'YYYY-MM'
 * @param {string[]} p.recordDates 取り込む値の日付 'YYYY-MM-DD'
 * @param {{ label: string, month: string }[]} [p.sheetMonths] シート・ファイル名から読めた年月
 * @param {Map<number, number>} [p.weekdays] シートの曜日欄（日 -> 0〜6）
 * @returns {{ warnings: string[], suggestedMonth: string|null }} 疑いが無ければ warnings は空
 */
export function checkImportMonth({ targetMonth, recordDates = [], sheetMonths = [], weekdays = new Map() }) {
  const warnings = []
  let suggestedMonth = null
  const target = formatMonthLabel(targetMonth)

  for (const s of sheetMonths) {
    if (s.month && s.month !== targetMonth) {
      warnings.push(`${s.label}が「${formatMonthLabel(s.month)}」ですが、対象月は「${target}」です。`)
      suggestedMonth = suggestedMonth || s.month
    }
  }

  // 曜日欄は3日以上読めたときだけ使う（AIが作った表の曜日の誤記1つで騒がないよう、半分以上ずれたら疑う）
  if (weekdays.size >= 3) {
    const { match, total } = countWeekdayMatches(targetMonth, weekdays)
    if (total >= 3 && match * 2 < total) {
      // 前後1年で曜日がすべて合う月を、対象月に近い順に探す
      let candidate = null
      for (let d = 1; d <= 12 && !candidate; d += 1) {
        for (const m of [shiftMonth(targetMonth, -d), shiftMonth(targetMonth, d)]) {
          const c = countWeekdayMatches(m, weekdays)
          if (c.total >= 3 && c.match === c.total) {
            candidate = m
            break
          }
        }
      }
      warnings.push(
        `シートの曜日が${target}のカレンダーと合いません` +
          (candidate ? `（${formatMonthLabel(candidate)}の曜日と一致します）。` : '。')
      )
      suggestedMonth = suggestedMonth || candidate
    }
  }

  const today = todayJST()
  const future = recordDates.filter((d) => d > today).sort()
  if (future.length > 0) {
    const [, fm, fd] = future[0].split('-').map(Number)
    warnings.push(`まだ来ていない日（${fm}月${fd}日以降）の値が${future.length}件含まれています。`)
    if (!suggestedMonth && targetMonth === currentMonthJST()) suggestedMonth = shiftMonth(targetMonth, -1)
  }

  return { warnings, suggestedMonth }
}

/** 'YYYY-MM-DD' の年月だけを差し替える（日が新しい月に無ければ落とす） */
export function moveRowsToMonth(rows, month) {
  const last = daysInMonth(month)
  return rows
    .filter((r) => Number(r.record_date.slice(8, 10)) <= last)
    .map((r) => ({ ...r, record_date: `${month}-${r.record_date.slice(8, 10)}` }))
}
