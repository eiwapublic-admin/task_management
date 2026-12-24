import { useCallback, useEffect, useMemo, useState } from 'react'
import AppHeader from '../components/AppHeader'
import useNavStateAction from '../lib/useNavStateAction'
import FeatureHeader from '../components/FeatureHeader'
import WasteExcelImportModal from '../components/WasteExcelImportModal'
import WastePhotoImportModal from '../components/WastePhotoImportModal'
import useWasteSheetPdfExport from '../hooks/useWasteSheetPdfExport'
import { IconChevronLeft, IconChevronRight, IconTrash } from '../components/Icons'
import { getCurrentUser, isLimitedRole } from '../lib/auth'
import {
  WASTE_FLOORS,
  classifyWasteWeight,
  currentFiscalYear,
  fetchWasteRecords,
  fetchWasteMonthlyTotals,
  upsertWasteRecord,
  deleteWasteRecord,
  confirmWasteMonth,
  deleteWasteMonth,
} from '../lib/waste'
import { todayJST, shiftMonth, daysInMonth, weekdayInfo, fetchHolidays } from '../lib/reports'
import { HistoryPanel, YearSummaryPanel } from '../components/YearCompareCharts'
import './Dashboard.css'
import './Waste.css'

// 入力タブの最初に出す月。毎月10日（JST）までは前月分の集計表を入力・取込する時期なので前月を出す
// （2026-12-01〜。12月1日に当月のまま11月分を取り込んでしまったことがあったため）
function defaultInputMonth() {
  const today = todayJST()
  const month = today.slice(0, 7)
  return Number(today.slice(8, 10)) <= 10 ? shiftMonth(month, -1) : month
}

// 廃棄物実測値管理（BKBビル・一般廃棄物。2026-09-03〜）。docs/waste-plan.md 参照。
// 紙の「廃棄物実測集計表」（1ヶ月1枚・日×1〜7階）をそのまま画面の表として再現し、
// セルの直接編集（手入力・訂正）と取込（Excel・手書き表の写真読み取り）の両方をこの1つの表で
// 受け止める。年度（4月〜翌3月）集計は別ビューとして切り替える。
export default function Waste() {
  const user = getCurrentUser()
  // 書き込みは残留塩素・自主検査と同じ扱い（owner・備品出庫限定ロールは閲覧のみ）
  const readOnly = isLimitedRole(user)

  // 'month'＝入力 | 'year'＝年度集計 | 'history'＝過去推移（2026-11-24〜 タブ名を「月別」から「入力」に、過去推移を追加）
  const [viewMode, setViewMode] = useState('month')
  // 機能検索（lib/featureIndex.js）から「年度集計」などのタブを指定して開く
  useNavStateAction('featureTab', (tab) => {
    if (['month', 'year', 'history'].includes(tab)) setViewMode(tab)
  })
  const [month, setMonth] = useState(defaultInputMonth)
  const [fiscalYear, setFiscalYear] = useState(currentFiscalYear())
  const [records, setRecords] = useState([])
  // 年度集計で前年度と比べるための前年度の実測値（2026-11-24〜）
  const [prevRecords, setPrevRecords] = useState([])
  // 過去推移タブ用の全期間の月別合計（'YYYY-MM' -> kg）
  const [historyTotals, setHistoryTotals] = useState(new Map())
  const [holidays, setHolidays] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  // 取込後の再読込用（2026-09-30）。取込前と同じ月を表示中だと month / viewMode が変わらず
  // load が作り直されないため、一覧が取込前の状態のまま（削除した下書きも表示されたまま）になっていた
  const [reloadKey, setReloadKey] = useState(0)
  const [importOpen, setImportOpen] = useState(false)
  // 手書きの集計表の写真読み取り（2026-11-11〜。docs/waste-plan.md 10-10）
  const [photoOpen, setPhotoOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  // 「この月を削除」の確認（2026-12-01〜。別の月の表を取り込んだときのやり直し用）
  const [deleteMonthOpen, setDeleteMonthOpen] = useState(false)
  const [deletingMonth, setDeletingMonth] = useState(false)
  const sheetExport = useWasteSheetPdfExport()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (viewMode === 'month') {
        setRecords(await fetchWasteRecords({ month }))
      } else if (viewMode === 'history') {
        const rows = await fetchWasteMonthlyTotals()
        setHistoryTotals(new Map(rows.map((r) => [r.month, Number(r.total)])))
      } else {
        const [rows, prev] = await Promise.all([
          fetchWasteRecords({ fiscalYear }),
          fetchWasteRecords({ fiscalYear: fiscalYear - 1 }),
        ])
        setRecords(rows)
        setPrevRecords(prev)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
    // reloadKey は再読込のきっかけにだけ使う（値そのものは参照しない）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, month, fiscalYear, reloadKey])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    fetchHolidays()
      .then(setHolidays)
      .catch(() => setHolidays({}))
  }, [])

  const byKey = useMemo(() => {
    const map = new Map()
    for (const r of records) map.set(`${r.record_date}|${r.floor}`, r)
    return map
  }, [records])

  const days = useMemo(() => {
    if (viewMode !== 'month') return []
    const count = daysInMonth(month)
    return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
  }, [viewMode, month])

  const unconfirmedCount = useMemo(() => records.filter((r) => !r.is_confirmed).length, [records])

  async function handleSaveCell(recordDate, floor, weightKg) {
    setError('')
    try {
      const saved = await upsertWasteRecord({ record_date: recordDate, floor, weight_kg: weightKg })
      setRecords((prev) => [...prev.filter((r) => !(r.record_date === recordDate && r.floor === floor)), saved])
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleClearCell(record) {
    setError('')
    setRecords((prev) => prev.filter((r) => r.id !== record.id))
    try {
      await deleteWasteRecord(record.id)
    } catch (err) {
      setError(err.message)
      load()
    }
  }

  async function handleConfirmMonth() {
    setConfirming(true)
    setError('')
    try {
      await confirmWasteMonth(month)
      setRecords((prev) => prev.map((r) => ({ ...r, is_confirmed: true })))
      setInfo(`${month.replace('-', '年')}月の実測値を確認済みにしました。`)
    } catch (err) {
      setError(err.message)
    } finally {
      setConfirming(false)
    }
  }

  async function handleDeleteMonth() {
    setDeletingMonth(true)
    setError('')
    try {
      const removed = await deleteWasteMonth(month)
      setRecords([])
      setDeleteMonthOpen(false)
      setInfo(`${month.replace('-', '年')}月の実測値を${removed}件削除しました。`)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingMonth(false)
    }
  }

  function handleImportDone(targetMonth, importedCount, removedCount = 0, sourceLabel = 'ファイル') {
    setImportOpen(false)
    setPhotoOpen(false)
    const removedNote = removedCount > 0 ? `（${sourceLabel}で空欄だった未確認の${removedCount}件は削除しました）` : ''
    setInfo(`${targetMonth.replace('-', '年')}月分を${importedCount}件取り込みました${removedNote}。内容を確認してください。`)
    setViewMode('month')
    setMonth(targetMonth)
    setReloadKey((k) => k + 1)
  }

  return (
    <div className="ui-page">
      <AppHeader />
      <div className={`ui-container is-wide app-scroll waste-page${viewMode === 'month' ? ' is-input' : ''}`}>
        <FeatureHeader
          filters={
            <>
              <div className="ui-segmented" role="group" aria-label="表示の切り替え">
                {[
                  ['month', '入力'],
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
              {viewMode === 'month' ? (
                <div className="inspection-month">
                  <button
                    type="button"
                    className="icon-btn-nav"
                    onClick={() => setMonth(shiftMonth(month, -1))}
                    aria-label="前月"
                    title="前月"
                  >
                    <IconChevronLeft size={28} />
                  </button>
                  <span className="inspection-month-label">{month.replace('-', '年')}月</span>
                  <button
                    type="button"
                    className="icon-btn-nav"
                    onClick={() => setMonth(shiftMonth(month, 1))}
                    aria-label="翌月"
                    title="翌月"
                  >
                    <IconChevronRight size={28} />
                  </button>
                </div>
              ) : viewMode === 'year' ? (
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
                </div>
              ) : null}
            </>
          }
          actions={
            viewMode === 'month' && (
              <>
                <button
                  type="button"
                  className="btn-plain"
                  onClick={() => sheetExport.download(month, holidays)}
                  disabled={sheetExport.busy}
                  title="記入用の空欄シートをPDF出力（印刷して手書きの入力用紙として配布）"
                >
                  入力用フォーム
                </button>
                {!readOnly && unconfirmedCount > 0 && (
                  <button type="button" className="btn-plain" onClick={handleConfirmMonth} disabled={confirming}>
                    {confirming ? '確認中…' : `この月を確認済みにする（${unconfirmedCount}）`}
                  </button>
                )}
                {!readOnly && (
                  <button
                    type="button"
                    className="btn-plain is-primary"
                    onClick={() => setPhotoOpen(true)}
                    title="手書きの集計表を読み取って登録する"
                  >
                    手書き表の読み取り
                  </button>
                )}
                {!readOnly && (
                  <button
                    type="button"
                    className="btn-plain"
                    onClick={() => setImportOpen(true)}
                    title="Excelアップロード"
                  >
                    Excelアップロード
                  </button>
                )}
                {!readOnly && records.length > 0 && (
                  <button
                    type="button"
                    className="icon-btn-delete waste-delete-month-btn"
                    onClick={() => setDeleteMonthOpen(true)}
                    aria-label="この月を削除"
                    title="この月の実測値をすべて削除する（別の月の表を取り込んだときのやり直し用）"
                  >
                    <IconTrash size={22} />
                  </button>
                )}
              </>
            )
          }
        >
          {/* 取込の手順の案内（2026-09-30。docs/waste-plan.md 10-9）。2026-11-11 に手書き表の
              写真読み取り（10-10）を足したため文言を差し替えた。取込ボタンが見える人にだけ出す */}
          {viewMode === 'month' && !readOnly && (
            <p className="ui-note waste-head-note">
              手書きの集計表は[手書き表の読み取り]から、Claudeのチャットで読み取った結果を貼り付けて確認・登録できます。Excelにした表は[Excelアップロード]から取り込めます。
            </p>
          )}
        </FeatureHeader>

        {error && (
          <p className="dashboard-error dashboard-banner" role="alert">
            {error}
          </p>
        )}
        {sheetExport.error && (
          <p className="dashboard-error dashboard-banner" role="alert">
            {sheetExport.error}
          </p>
        )}
        {info && <p className="dashboard-banner">{info}</p>}

        {loading ? (
          <p className="dashboard-loading">読み込み中…</p>
        ) : viewMode === 'month' ? (
          <MonthTable
            days={days}
            holidays={holidays}
            byKey={byKey}
            readOnly={readOnly}
            onSave={handleSaveCell}
            onClear={handleClearCell}
          />
        ) : viewMode === 'year' ? (
          <YearTable fiscalYear={fiscalYear} records={records} prevRecords={prevRecords} />
        ) : (
          <HistoryPanel monthTotals={historyTotals} totalFormat={formatWasteTotalKg} />
        )}

        {viewMode === 'month' && (
        <p className="settings-hint waste-legend">
          単位: kg／通常0〜20kg、
          <span className="waste-legend-high">20kg超</span>は多め、
          <span className="waste-legend-extreme">50kg以上</span>
          は書き間違いの疑いがあるため確認してください（自動修正はしません）。
        </p>
        )}
      </div>

      {importOpen && (
        <WasteExcelImportModal
          defaultMonth={month}
          onClose={() => setImportOpen(false)}
          onDone={handleImportDone}
        />
      )}

      {photoOpen && (
        <WastePhotoImportModal
          defaultMonth={month}
          holidays={holidays}
          onClose={() => setPhotoOpen(false)}
          onDone={(m, imported, removed) => handleImportDone(m, imported, removed, '写真')}
        />
      )}

      {deleteMonthOpen && (
        <DeleteMonthModal
          month={month}
          records={records}
          busy={deletingMonth}
          onCancel={() => setDeleteMonthOpen(false)}
          onConfirm={handleDeleteMonth}
        />
      )}

      {sheetExport.sheetsPortal}
      {sheetExport.previewModal}
      {sheetExport.busyOverlay}
    </div>
  )
}

function WasteCell({ record, recordDate, floor, readOnly, onSave, onClear }) {
  const [draft, setDraft] = useState(record ? String(record.weight_kg) : '')
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!editing) setDraft(record ? String(record.weight_kg) : '')
  }, [record, editing])

  const level = record ? classifyWasteWeight(record.weight_kg) : 'normal'
  const unconfirmed = Boolean(record && !record.is_confirmed)

  async function commit() {
    setEditing(false)
    const trimmed = draft.trim()
    if (trimmed === '') {
      if (record) await onClear(record)
      return
    }
    const num = Number(trimmed)
    if (!Number.isFinite(num) || num < 0) {
      setDraft(record ? String(record.weight_kg) : '')
      return
    }
    if (record && num === Number(record.weight_kg)) return
    await onSave(recordDate, floor, num)
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      className={`waste-cell-input${level !== 'normal' ? ` is-${level}` : ''}${unconfirmed ? ' is-unconfirmed' : ''}`}
      value={draft}
      disabled={readOnly}
      placeholder="—"
      title={unconfirmed ? '未確認（Excel取込。内容を確認してください）' : undefined}
      onFocus={() => setEditing(true)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      aria-label={`${recordDate} ${floor}階`}
    />
  )
}

// 「この月を削除」の確認。件数と確認済みの件数を見せてから消す
function DeleteMonthModal({ month, records, busy, onCancel, onConfirm }) {
  const label = month.replace('-', '年') + '月'
  const confirmedCount = records.filter((r) => r.is_confirmed).length
  return (
    <div className="ui-overlay" role="dialog" aria-modal="true" onClick={busy ? undefined : onCancel}>
      <div className="ui-modal is-sm" onClick={(e) => e.stopPropagation()}>
        <div className="ui-modal-head">
          <h2>{label}の実測値を削除</h2>
          <button type="button" className="icon-btn-close" onClick={onCancel} aria-label="閉じる" disabled={busy}>
            ×
          </button>
        </div>
        <div className="ui-modal-body is-stacked">
          <p>
            {label}の実測値<strong>{records.length}件</strong>をすべて削除します。
            {confirmedCount > 0 && (
              <>
                {' '}
                このうち<strong>{confirmedCount}件は確認済み</strong>の値です。
              </>
            )}
          </p>
          <p className="ui-note">削除すると元に戻せません。ほかの月のデータは消えません。</p>
        </div>
        <div className="ui-modal-foot">
          <div className="ui-modal-foot-start" />
          <div className="ui-modal-foot-end">
            <button type="button" className="btn-plain" onClick={onCancel} disabled={busy}>
              キャンセル
            </button>
            <button type="button" className="btn-danger" onClick={onConfirm} disabled={busy}>
              {busy ? '削除中…' : `${records.length}件を削除する`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function MonthTable({ days, holidays, byKey, readOnly, onSave, onClear }) {
  const colTotals = WASTE_FLOORS.map((floor) =>
    days.reduce((sum, d) => sum + Number(byKey.get(`${d}|${floor}`)?.weight_kg || 0), 0)
  )
  const grandTotal = colTotals.reduce((a, b) => a + b, 0)

  return (
    // 見出し行の固定（2026-11-24。依頼）。表のラッパーは横スクロールを持つため、ページ基準の
    // sticky は効かない（.claude/skills/sticky-header-overflow-trap）。古紙回収の入力表と同じく
    // 画面を縦の flex にしてラッパー自身を縦スクロールさせ、見出しをその上端に貼り付ける
    <div className="ui-table-wrap waste-month-wrap">
      <table className="ui-table waste-table waste-month-table">
        <thead>
          <tr>
            <th>日</th>
            <th>曜日</th>
            {WASTE_FLOORS.map((f) => (
              <th key={f} className="is-numeric">
                {f}階
              </th>
            ))}
            <th className="is-numeric">合計</th>
          </tr>
        </thead>
        <tbody>
          {days.map((date, i) => {
            const wd = weekdayInfo(date, holidays)
            const rowTotal = WASTE_FLOORS.reduce(
              (sum, f) => sum + Number(byKey.get(`${date}|${f}`)?.weight_kg || 0),
              0
            )
            return (
              <tr key={date}>
                <td className={`waste-day ${wd.className}`}>{i + 1}</td>
                <td className={`waste-day ${wd.className}`}>{wd.label}</td>
                {WASTE_FLOORS.map((floor) => (
                  <td key={floor} className="waste-col-cell">
                    <WasteCell
                      record={byKey.get(`${date}|${floor}`) || null}
                      recordDate={date}
                      floor={floor}
                      readOnly={readOnly}
                      onSave={onSave}
                      onClear={onClear}
                    />
                  </td>
                ))}
                <td className="is-numeric waste-row-total">{rowTotal > 0 ? rowTotal.toFixed(2) : ''}</td>
              </tr>
            )
          })}
          <tr className="waste-total-row">
            <td colSpan={2}>合計</td>
            {colTotals.map((total, i) => (
              <td key={WASTE_FLOORS[i]} className="is-numeric">
                {total > 0 ? total.toFixed(2) : ''}
              </td>
            ))}
            <td className="is-numeric">{grandTotal > 0 ? grandTotal.toFixed(2) : ''}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function sumByMonth(records) {
  const map = new Map() // 'YYYY-MM' -> total
  for (const r of records) {
    const key = r.record_date.slice(0, 7)
    map.set(key, (map.get(key) || 0) + Number(r.weight_kg))
  }
  return map
}

function formatWasteKg(value) {
  const num = Number(value) || 0
  return num > 0 ? num.toFixed(1) : '0'
}

function formatWasteTotalKg(value) {
  return Math.round(Number(value) || 0).toLocaleString('ja-JP')
}

// 年度集計。2026-11-24〜 月別合計を前年同月と横並びで比べる棒グラフと、年間合計を前年度と
// 比べる横棒（最新年度は締まった月の月平均から推計し、点線枠で示す）、月別の表
// （合計・前年同月・前年比）。上にあった年度合計のカードはグラフと重複するため削除（依頼）
function YearTable({ fiscalYear, records, prevRecords }) {
  const monthTotals = useMemo(() => sumByMonth(records), [records])
  const prevMonthTotals = useMemo(() => sumByMonth(prevRecords), [prevRecords])
  return (
    <YearSummaryPanel
      fiscalYear={fiscalYear}
      monthTotals={monthTotals}
      prevMonthTotals={prevMonthTotals}
      format={formatWasteKg}
      totalFormat={formatWasteTotalKg}
    />
  )
}
