import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import BilmenScheduleSheet from '../components/BilmenScheduleSheet'
import BilmenScheduleCalendarSheet from '../components/BilmenScheduleCalendarSheet'
import AttachmentPreview from '../components/AttachmentPreview'
import PdfPreviewActions from '../components/PdfPreviewActions'
import PdfBusyOverlay from '../components/PdfBusyOverlay'
import { fetchClosedDays, getReportPdfPreviewUrl, todayJST } from '../lib/reports'
import { notifyTargets, BILMEN_BUILDING_NAME } from '../lib/bilmen'
import { createPrintablePdf } from '../lib/printablePdf'

// 日程表（1階掲示用）のPDF出力（docs/bilmen-plan.md 8-1）。
// 構成は自主検査表・残留塩素等検査のPDF出力（useInspectionPdfExport.jsx 等）と同じで、
// 画面外に組んだ紙様式のシートを html2canvas で撮り、A4縦1枚のPDFにしてアプリ内で
// プレビュー表示する。呼び出し元（Bilmen.jsx）が既に読み込んでいる当月の予定
// （schedules）と祝日をそのまま渡してもらう形にし、このフック自身は取得を行わない。
// layout は 'table'（表型・既定）か 'calendar'（カレンダー型、2026-12-28〜）。
export default function useBilmenSchedulePdfExport() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [sheetData, setSheetData] = useState(null)
  const sheetRef = useRef(null)

  async function download(month, schedules, holidays, revisedOn = '', layout = 'table') {
    setBusy(true)
    setError('')
    try {
      const items = notifyTargets(schedules)
      const outputDate = todayJST().replaceAll('-', '/')
      // 休館日（2026-12-21）。土日祝以外に手で休館日にした日も行をピンクにするため、
      // 日報・自主検査表と同じ /api/report/closed-days から取る。取れなくても日程表は出す
      const closed = await fetchClosedDays({ month }).catch(() => [])

      setSheetData({ month, items, holidays, closedDays: new Set(closed), outputDate, revisedOn, layout })
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (!sheetRef.current) throw new Error('シートの準備に失敗しました')

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ])

      document.body.classList.add('pdf-capture-mode')
      try {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const sheet = sheetRef.current.querySelector('.bsch-sheet, .bcal-sheet')
        if (!sheet) throw new Error('シートの準備に失敗しました')

        const canvas = await html2canvas(sheet, { scale: 3, backgroundColor: '#ffffff' })
        const pdf = createPrintablePdf(jsPDF, { unit: 'mm', format: 'a4', orientation: 'portrait' })
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST')

        const filename = layout === 'calendar' ? `日程表_カレンダー_${month}.pdf` : `日程表_${month}.pdf`
        const pdfBlob = pdf.output('blob')
        const previewUrl = await getReportPdfPreviewUrl(pdf.printBlob(), filename, 'bilmen-schedule')
        setPreview({ filename, url: previewUrl, blob: pdfBlob })
      } finally {
        document.body.classList.remove('pdf-capture-mode')
      }
    } catch (err) {
      setError(`PDFの作成に失敗しました（${err instanceof Error ? err.message : String(err)}）`)
    } finally {
      setBusy(false)
      setSheetData(null)
    }
  }

  const Sheet = sheetData?.layout === 'calendar' ? BilmenScheduleCalendarSheet : BilmenScheduleSheet
  const sheetsPortal = sheetData
    ? createPortal(
        <div ref={sheetRef}>
          <Sheet
            month={sheetData.month}
            buildingName={BILMEN_BUILDING_NAME}
            items={sheetData.items}
            holidays={sheetData.holidays}
            closedDays={sheetData.closedDays}
            outputDate={sheetData.outputDate}
            revisedOn={sheetData.revisedOn}
          />
        </div>,
        document.body,
      )
    : null

  const previewModal = preview ? (
    <AttachmentPreview
      attachment={{ filename: preview.filename, mimeType: 'application/pdf' }}
      url={preview.url}
      onClose={() => setPreview(null)}
      headerAction={<PdfPreviewActions blob={preview.blob} filename={preview.filename} />}
    />
  ) : null

  const busyOverlay = <PdfBusyOverlay show={busy} />

  return { busy, error, download, sheetsPortal, previewModal, busyOverlay }
}
