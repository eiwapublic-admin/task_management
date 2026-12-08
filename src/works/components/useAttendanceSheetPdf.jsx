import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import AttendanceSheet from './AttendanceSheet.jsx'
import AttachmentPreview from '../../components/AttachmentPreview.jsx'
import PdfPreviewActions from '../../components/PdfPreviewActions.jsx'
import PdfBusyOverlay from '../../components/PdfBusyOverlay.jsx'
import { createPrintablePdf } from '../../lib/printablePdf.js'
import { api, getToken } from '../lib/api.js'

// 出勤簿 PDF の出力（2026-11-24。タスク管理の帳票 useWasteSheetPdfExport と同じ流れ）
//   データを読む → 画面外に A4 のシートを並べる → 1 枚ずつ html2canvas で撮って jsPDF の 1 ページに →
//   サーバーに一時保存して、タスク管理と同じプレビュー画面（AttachmentPreview：共有・ダウンロード・プリント）で開く。
//   target: スタッフの id（1 人分）または 'proxy'（入力方法が「管理者が代理入力」の全員分）
//   openMany(months, staffIds): 選んだスタッフ × 月（過去 N か月分）を 1 つの PDF に（勤務一覧の一括出力。2026-12-08）
async function createPreviewUrl(blob, filename) {
  const res = await fetch('/api/works/pdf-preview?kind=attendance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/pdf', Authorization: `Bearer ${getToken()}` },
    body: blob,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.token) throw new Error(data.error || `プレビューの準備に失敗しました（${res.status}）`)
  return `/api/works/pdf-preview?${new URLSearchParams({ token: data.token, filename })}`
}

function sheetFilename(month, sheets, months = null) {
  if (months && months.length > 1) return `出勤簿_${months[0].replace('-', '')}-${months[months.length - 1].replace('-', '')}_${sheets.length}枚.pdf`
  const ym = month.replace('-', '')
  if (sheets.length === 1) return `出勤簿_${ym}_${sheets[0].staff.code}_${sheets[0].staff.name.replace(/\s+/g, '')}.pdf`
  return `出勤簿_${ym}_代理入力_${sheets.length}名.pdf`
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

export default function useAttendanceSheetPdf() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [data, setData] = useState(null)
  const sheetRef = useRef(null)

  const open = (month, target) => run([month], target)
  const openMany = (months, staffIds) => run(months, null, staffIds)

  async function run(months, target, staffIds = null) {
    setBusy(true)
    setError('')
    try {
      const month = months[months.length - 1]
      // 月ごとに読み、スタッフ順・月の古い順に並べる（シートごとに月を持たせる）
      const parts = await Promise.all(
        months.map((m) => api(`/api/works/attendance-sheet?${new URLSearchParams(staffIds ? { month: m, staff_ids: staffIds.join(',') } : { month: m, staff_id: target })}`))
      )
      const sheets = []
      for (const p of parts) for (const sh of p.sheets) sheets.push({ ...sh, month: p.month, holidays: p.holidays, company_holidays: p.company_holidays })
      const order = new Map((staffIds || []).map((id, i) => [id, i]))
      sheets.sort((a, b) => (order.get(a.staff.id) ?? 0) - (order.get(b.staff.id) ?? 0) || a.staff.code.localeCompare(b.staff.code) || a.month.localeCompare(b.month))
      if (!sheets.length) {
        throw new Error(target === 'proxy' ? '入力方法が「管理者が代理入力」のスタッフがいません（スタッフの画面で設定できます）' : 'スタッフが見つかりません')
      }
      const d = { month, sheets }
      setData(d)
      await nextFrame()
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
      document.body.classList.add('pdf-capture-mode')
      try {
        await nextFrame()
        const pages = sheetRef.current ? [...sheetRef.current.querySelectorAll('.att-sheet')] : []
        if (pages.length !== d.sheets.length) throw new Error('シートの準備に失敗しました')
        // Safari の「プリント」で上へずれるのを補正したプレビュー用 PDF も一緒に作る（lib/printablePdf.js）
        const pdf = createPrintablePdf(jsPDF, { unit: 'mm', format: 'a4', orientation: 'portrait' })
        // 人数が多いとファイルが大きくなるので JPEG にする（保存先の上限 10MB）。枚数が多いときは解像度を少し下げる
        const scale = pages.length > 24 ? 1.6 : pages.length > 10 ? 2 : 2.5
        const quality = pages.length > 24 ? 0.8 : 0.9
        for (let i = 0; i < pages.length; i++) {
          const canvas = await html2canvas(pages[i], { scale, backgroundColor: '#ffffff' })
          if (i > 0) pdf.addPage()
          pdf.addImage(canvas.toDataURL('image/jpeg', quality), 'JPEG', 0, 0, 210, 297, undefined, 'FAST')
        }
        const filename = sheetFilename(month, d.sheets, months)
        const blob = pdf.output('blob')
        setPreview({ filename, blob, url: await createPreviewUrl(pdf.printBlob(), filename) })
      } finally {
        document.body.classList.remove('pdf-capture-mode')
      }
    } catch (e) {
      setError(`出勤簿の作成に失敗しました（${e instanceof Error ? e.message : String(e)}）`)
    } finally {
      setBusy(false)
      setData(null)
    }
  }

  const portal = data
    ? createPortal(
        <div ref={sheetRef}>
          {data.sheets.map((s) => (
            <AttendanceSheet key={`${s.staff.id}-${s.month}`} month={s.month} sheet={s} holidays={s.holidays} companyHolidays={s.company_holidays} />
          ))}
        </div>,
        document.body,
      )
    : null

  const ui = (
    <>
      {portal}
      {preview && (
        <AttachmentPreview
          attachment={{ filename: preview.filename, mimeType: 'application/pdf' }}
          url={preview.url}
          onClose={() => setPreview(null)}
          headerAction={<PdfPreviewActions blob={preview.blob} filename={preview.filename} />}
        />
      )}
      <PdfBusyOverlay show={busy} label="出勤簿を作成しています…" />
    </>
  )

  return { busy, error, open, openMany, ui }
}
