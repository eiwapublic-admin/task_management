import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AppHeader from '../components/AppHeader'
import useNavStateAction from '../lib/useNavStateAction'
import FeatureHeader from '../components/FeatureHeader'
import { IconChevronLeft, IconChevronRight } from '../components/Icons'
import { getCurrentUser, isLimitedRole } from '../lib/auth'
import {
  PAPER_CATEGORIES,
  collectDatesOfFiscalYear,
  currentFiscalYear,
  deletePaperRecord,
  fetchPaperRecords,
  fetchPaperMonthlyTotals,
  fiscalYearOf,
  formatKg,
  paperRowTotal,
  upsertPaperRecord,
} from '../lib/paper'
import { fetchHolidays, todayJST, weekdayInfo } from '../lib/reports'
import { HistoryPanel, YearSummaryPanel } from '../components/YearCompareCharts'
import './Dashboard.css'
import './Paper.css'

// 古紙回収量の記録（備後町コイズミビル＝BKB。2026-09-08〜）。
// 従来のExcel「月別古紙回収量一覧表」（年度ごとのシート・毎週月曜の行・段ボール／
// シュレッダ／雑誌／その他の4区分）をそのまま画面に移したもの。回収予定日はDBに持たず
// 年度内の月曜を自動生成し、入力のあった回だけをDBへ保存する（src/lib/paper.js）。
// 祝日・休館日に当たった週は「中止」にでき、日程がずれた週は回収予定日そのものを
// 直接書き換える（2026-09-09。備考欄は自由記入の備考専用）。
export default function Paper() {
  const user = getCurrentUser()
  // 書き込みは廃棄物・残留塩素と同じ扱い（owner・備品出庫限定ロールは閲覧のみ）
  const readOnly = isLimitedRole(user)

  // 'input'＝入力 | 'year'＝年度集計 | 'history'＝過去推移（2026-11-24〜。廃棄物の画面と同じ構成）
  const [viewMode, setViewMode] = useState('input')
  // 機能検索（lib/featureIndex.js）から「年度集計」などのタブを指定して開く
  useNavStateAction('featureTab', (tab) => {
    if (['input', 'year', 'history'].includes(tab)) setViewMode(tab)
  })
  const [fiscalYear, setFiscalYear] = useState(currentFiscalYear())
  const [records, setRecords] = useState([])
  // 前年度の記録（年度集計タブの前年同月・年間合計の比較用。2026-11-24〜）
  const [prevRecords, setPrevRecords] = useState([])
  // 過去推移タブ用の全期間の月別合計（'YYYY-MM' -> kg）
  const [historyTotals, setHistoryTotals] = useState(new Map())
  const [holidays, setHolidays] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (viewMode === 'history') {
        const rows = await fetchPaperMonthlyTotals()
        setHistoryTotals(new Map(rows.map((r) => [r.month, Number(r.total)])))
      } else if (viewMode === 'year') {
        const [current, previous] = await Promise.all([
          fetchPaperRecords(fiscalYear),
          fetchPaperRecords(fiscalYear - 1),
        ])
        setRecords(current)
        setPrevRecords(previous)
      } else {
        setRecords(await fetchPaperRecords(fiscalYear))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [fiscalYear, viewMode])

  useEffect(() => {
    load()
  }, [load])

  // 祝日は「その週が中止になりやすい日」の目印（日付を赤字にする）として使う。
  // 取得できなくても一覧自体は表示する（自主検査表・日報一覧と同じ共通データ）
  useEffect(() => {
    fetchHolidays()
      .then(setHolidays)
      .catch(() => setHolidays({}))
  }, [])

  const byDate = useMemo(() => {
    const map = new Map()
    for (const r of records) map.set(r.collect_date, r)
    return map
  }, [records])

  // 画面に出す行＝年度内の回収予定日（毎週月曜）。日程変更で月曜以外に回収した回が
  // DBにあれば、その日付も行として差し込む（予定日から外れた記録を隠さないため）
  const rows = useMemo(() => {
    const dates = new Set(collectDatesOfFiscalYear(fiscalYear))
    for (const r of records) dates.add(r.collect_date)
    return [...dates].sort()
  }, [fiscalYear, records])

  // 「本日」の行＝本日、または本日に一番近い過去の回収予定日（回収は週1回なので、
  // 水曜に開いたときは直前の月曜＝その週の回収日を指す）。今年度を見ているときだけ出す
  const today = todayJST()
  const todayDate = useMemo(() => {
    if (fiscalYear !== currentFiscalYear()) return ''
    let found = ''
    for (const date of rows) {
      if (date > today) break
      found = date
    }
    return found
  }, [rows, today, fiscalYear])

  // 「本日」ボタン（日報一覧と同じ流儀）。他年度を見ているときは今年度へ切り替えてから
  // スクロールする必要があるため、切替後の再読み込みの完了を待つ
  const scrollToTodayRef = useRef(false)

  function scrollToToday() {
    requestAnimationFrame(() => {
      document.querySelector('.paper-row.is-today')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  function handleGoToToday() {
    if (viewMode !== 'input') {
      scrollToTodayRef.current = true
      setViewMode('input')
      setFiscalYear(currentFiscalYear())
      return
    }
    if (fiscalYear === currentFiscalYear()) {
      scrollToToday()
    } else {
      scrollToTodayRef.current = true
      setFiscalYear(currentFiscalYear())
    }
  }

  useEffect(() => {
    if (!loading && scrollToTodayRef.current) {
      scrollToTodayRef.current = false
      scrollToToday()
    }
  }, [loading])

  // 月ごとにまとめる（Excelの「年月」列＋右側の月別集計に相当）
  const months = useMemo(() => {
    const map = new Map() // 'YYYY-MM' -> { month, dates[], total }
    for (const date of rows) {
      const key = date.slice(0, 7)
      if (!map.has(key)) map.set(key, { month: key, dates: [], total: 0 })
      const group = map.get(key)
      group.dates.push(date)
      group.total += paperRowTotal(byDate.get(date))
    }
    return [...map.values()]
  }, [rows, byDate])

  // 年度集計タブ用の月別合計（'YYYY-MM' -> kg）。中止の回は paperRowTotal が0を返す
  const monthTotals = useMemo(() => sumByMonth(records), [records])
  const prevMonthTotals = useMemo(() => sumByMonth(prevRecords), [prevRecords])

  async function handleSave(collectDate, patch) {
    setError('')
    const current = byDate.get(collectDate) || {}
    const payload = {
      collect_date: collectDate,
      skipped: current.skipped || false,
      note: current.note || '',
      ...Object.fromEntries(PAPER_CATEGORIES.map((c) => [c.key, current[c.key] ?? ''])),
      ...patch,
    }
    // 楽観的に反映してから保存する（週の入力を続けて打てるようにするため）
    setRecords((prev) => [...prev.filter((r) => r.collect_date !== collectDate), { ...current, ...payload }])
    try {
      const saved = await upsertPaperRecord(payload)
      setRecords((prev) => [...prev.filter((r) => r.collect_date !== collectDate), saved])
    } catch (err) {
      setError(err.message)
      load()
    }
  }

  // 回収予定日そのものを直接書き換える（2026-09-09。依頼。祝日・休館日で日がずれた週を
  // 備考への自由記入ではなく、実際にその週の行を目的の日付へ動かす形にした）。
  // 元の日付に記録（重量・中止・備考）があれば、その内容を新しい日付へ移し、
  // 元の行は削除する（回収予定日はDBに持たないため、移動元は自動生成の空行に戻る）
  async function handleDateChange(oldDate, newDate) {
    if (!newDate || newDate === oldDate || !/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return
    setError('')
    if (fiscalYearOf(newDate.slice(0, 7)) !== fiscalYear) {
      setError('表示中の年度をまたぐ日付には変更できません。まずその年度に切り替えてください。')
      return
    }
    const current = byDate.get(oldDate)
    const target = byDate.get(newDate)
    if (target && (target.skipped || target.note || PAPER_CATEGORIES.some((c) => target[c.key] != null))) {
      setError(`${newDate.replace(/-/g, '/')} には既に記録があるため、その日付には変更できません。`)
      return
    }
    const payload = {
      collect_date: newDate,
      skipped: current?.skipped || false,
      note: current?.note || '',
      ...Object.fromEntries(PAPER_CATEGORIES.map((c) => [c.key, current?.[c.key] ?? ''])),
    }
    // 楽観的に反映してから保存する
    setRecords((prev) => [...prev.filter((r) => r.collect_date !== oldDate), { ...current, ...payload }])
    try {
      const saved = await upsertPaperRecord(payload)
      if (current?.id) await deletePaperRecord(current.id)
      setRecords((prev) => [...prev.filter((r) => r.collect_date !== oldDate && r.collect_date !== newDate), saved])
    } catch (err) {
      setError(err.message)
      load()
    }
  }

  return (
    <div className="ui-page">
      <AppHeader />
      <div className={`ui-container is-wide app-scroll${viewMode === 'input' ? ' paper-page' : ''}`}>
        <FeatureHeader
          filters={
            <>
              <div className="ui-segmented" role="group" aria-label="表示の切り替え">
                {[
                  ['input', '入力'],
                  ['year', '年度集計'],
                  ['history', '過去推移'],
                ].map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    className={`ui-segmented-btn${viewMode === mode ? ' is-active' : ''}`}
                    aria-pressed={viewMode === mode}
                    onClick={() => setViewMode(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {viewMode !== 'history' && (
                <div className="inspection-month">
                  <button
                    type="button"
                    className="icon-btn-nav"
                    onClick={() => setFiscalYear((y) => y - 1)}
                    aria-label="前年度"
                    title="前年度"
                  >
                    <IconChevronLeft size={28} />
                  </button>
                  <span className="inspection-month-label">{fiscalYear}年度</span>
                  <button
                    type="button"
                    className="icon-btn-nav"
                    onClick={() => setFiscalYear((y) => y + 1)}
                    aria-label="翌年度"
                    title="翌年度"
                  >
                    <IconChevronRight size={28} />
                  </button>
                  {/* 押すと入力タブ・今年度へ切り替え、本日（または本日に一番近い過去）の回収日の
                      行までスクロールする。年度は52週あり、目当ての週を探すのに毎回スクロールが要るため */}
                  {viewMode === 'input' && (
                    <button type="button" className="btn-plain reports-today-btn" onClick={handleGoToToday}>
                      本日
                    </button>
                  )}
                </div>
              )}
            </>
          }
        />

        {error && (
          <p className="dashboard-error dashboard-banner" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="dashboard-loading">読み込み中…</p>
        ) : (
          viewMode === 'year' ? (
            <YearSummaryPanel
              fiscalYear={fiscalYear}
              monthTotals={monthTotals}
              prevMonthTotals={prevMonthTotals}
              format={formatKg}
              totalFormat={formatTotalKg}
            />
          ) : viewMode === 'history' ? (
            <HistoryPanel monthTotals={historyTotals} totalFormat={formatTotalKg} />
          ) : (
            // 入力タブは入力用の表だけを置く（2026-11-24。依頼。グラフは年度集計タブへ）
            <PaperTable
              months={months}
              byDate={byDate}
              todayDate={todayDate}
              holidays={holidays}
              readOnly={readOnly}
              onSave={handleSave}
              onDateChange={handleDateChange}
            />
          )
        )}

        {viewMode === 'input' && (
        <p className="settings-hint paper-legend">
          単位: kg／回収は原則毎週月曜。祝日・休館日で回収が無かった週は「中止」にすると、
          月平均の計算から外れます。日程がずれた週は日付欄を直接書き換えてください。
        </p>
        )}
      </div>
    </div>
  )
}

function sumByMonth(records) {
  const map = new Map()
  for (const r of records) {
    const key = r.collect_date.slice(0, 7)
    map.set(key, (map.get(key) || 0) + paperRowTotal(r))
  }
  return map
}

// 年間合計の表示用（桁区切り・整数）
function formatTotalKg(value) {
  return Math.round(Number(value) || 0).toLocaleString('ja-JP')
}

function PaperTable({ months, byDate, todayDate, holidays, readOnly, onSave, onDateChange }) {
  return (
    // 表そのものを縦スクロールコンテナにして、その中で列見出しを固定する。
    // 横スクロール（overflow-x）を持つ要素はCSSの仕様で縦もスクロールコンテナになるため、
    // 列見出しの固定はページ基準では効かない（.claude/skills/sticky-header-overflow-trap）。
    // table-layout: fixed で列幅を各 th の指定値に固定し、入力内容やバッジの有無で
    // 表の横幅が揺れる（＝固定した1列目ごと左右にぐらつく）のを防ぐ（2026-09-09）
    <div className="ui-table-wrap paper-table-wrap">
      <table className="ui-table paper-table">
        <thead>
          <tr>
            {/* 「中止」はこのセルの右端に載せる（明細行も同様。備考欄から独立させた。
                2026-09-09。見出しはラベルあり、明細はチェックボックスのみ） */}
            <th className="paper-th-date">
              <div className="paper-th-date-row">
                <span>回収予定日</span>
                <span className="paper-th-skip">中止</span>
              </div>
            </th>
            {PAPER_CATEGORIES.map((c) => (
              <th key={c.key} className="is-numeric paper-th-weight">
                {c.label}
              </th>
            ))}
            <th className="is-numeric paper-th-total">合計</th>
            <th className="paper-note-col">備考</th>
          </tr>
        </thead>
        <tbody>
          {months.map((group) => (
            <PaperMonthGroup
              key={group.month}
              group={group}
              byDate={byDate}
              todayDate={todayDate}
              holidays={holidays}
              readOnly={readOnly}
              onSave={onSave}
              onDateChange={onDateChange}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PaperMonthGroup({ group, byDate, todayDate, holidays, readOnly, onSave, onDateChange }) {
  const monthLabel = `${group.month.slice(0, 4)}年${Number(group.month.slice(5, 7))}月`
  return (
    <>
      {/* 1列目（回収予定日）は横スクロールしても追えるよう固定するため、月見出し行も
          1列目だけは他の行と同じ幅の単独セルにしておく（colSpanでまとめない）。
          備考は表の右端へ移したので、空セルも右端に付け直す */}
      <tr className="paper-month-row">
        <td className="ui-table-group-head">{monthLabel}</td>
        <td colSpan={PAPER_CATEGORIES.length} className="ui-table-group-head" />
        <td className="ui-table-group-head is-numeric paper-month-total">
          {group.total > 0 ? formatKg(group.total) : ''}
        </td>
        <td className="ui-table-group-head" />
      </tr>
      {group.dates.map((date) => (
        <PaperRow
          key={date}
          date={date}
          record={byDate.get(date) || null}
          isToday={date === todayDate}
          holidays={holidays}
          readOnly={readOnly}
          onSave={onSave}
          onDateChange={onDateChange}
        />
      ))}
    </>
  )
}

function PaperRow({ date, record, isToday, holidays, readOnly, onSave, onDateChange }) {
  const wd = weekdayInfo(date, holidays)
  const skipped = Boolean(record?.skipped)
  const total = paperRowTotal(record)

  return (
    <tr className={`paper-row${skipped ? ' is-skipped' : ''}${isToday ? ' is-today' : ''}`}>
      {/* 年は月見出し行が示すので日付からは省く（「9/7（月）」）。日付そのものは
          透明化したネイティブの <input type="date"> で直接編集できる（祝日・休館日で
          日がずれた週を、備考への自由記入ではなく実際の日付に直す。
          src/components/ReminderForm.jsx と同じ技法）。見た目は他の入力欄と同じ
          枠付きにして、編集できることを示す。右端の「中止」はラベル無しの
          チェックボックスのみ（見出し側にラベルがあるため） */}
      <td className={`paper-date ${wd.className}`}>
        <div className="paper-date-row">
          <div className="paper-date-field">
            <input
              type="date"
              className="paper-date-native"
              value={date}
              disabled={readOnly}
              aria-label={`回収予定日 ${date}${wd.holidayName ? `（${wd.holidayName}）` : ''}`}
              onChange={(e) => onDateChange(date, e.target.value)}
            />
            <div className="paper-date-display">
              {Number(date.slice(5, 7))}/{Number(date.slice(8, 10))}（{wd.label}）
            </div>
          </div>
          <input
            type="checkbox"
            className="paper-skip-checkbox"
            checked={skipped}
            disabled={readOnly}
            aria-label="中止"
            onChange={(e) => onSave(date, { skipped: e.target.checked })}
          />
        </div>
      </td>
      {PAPER_CATEGORIES.map((c) => (
        <td key={c.key} className="paper-weight-cell">
          <PaperWeightInput
            value={record?.[c.key]}
            disabled={readOnly || skipped}
            label={`${date} ${c.label}`}
            onCommit={(next) => onSave(date, { [c.key]: next })}
          />
        </td>
      ))}
      <td className="is-numeric paper-row-total">{skipped ? '—' : total > 0 ? formatKg(total) : ''}</td>
      <td className="paper-note-col">
        <PaperNoteInput value={record?.note || ''} readOnly={readOnly} onCommit={(note) => onSave(date, { note })} />
      </td>
    </tr>
  )
}

// 計量値の入力。廃棄物の実測値セル（Waste.jsx の WasteCell）と同じく、フォーカス中は
// 入力途中の文字をそのまま持ち、離れたときだけ確定して保存する
function PaperWeightInput({ value, disabled, label, onCommit }) {
  const [draft, setDraft] = useState(value == null ? '' : String(value))
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!editing) setDraft(value == null ? '' : String(value))
  }, [value, editing])

  function commit() {
    setEditing(false)
    const trimmed = draft.trim()
    if (trimmed === '') {
      if (value != null) onCommit('')
      return
    }
    const num = Number(trimmed)
    if (!Number.isFinite(num) || num < 0) {
      setDraft(value == null ? '' : String(value))
      return
    }
    if (Number(value) === num) return
    onCommit(num)
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      className="paper-weight-input"
      value={draft}
      disabled={disabled}
      placeholder="—"
      aria-label={label}
      onFocus={() => setEditing(true)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
    />
  )
}

function PaperNoteInput({ value, readOnly, onCommit }) {
  const [draft, setDraft] = useState(value)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!editing) setDraft(value)
  }, [value, editing])

  return (
    <input
      type="text"
      className="paper-note-input"
      value={draft}
      disabled={readOnly}
      aria-label="備考"
      onFocus={() => setEditing(true)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        setEditing(false)
        if (draft !== value) onCommit(draft)
      }}
    />
  )
}
