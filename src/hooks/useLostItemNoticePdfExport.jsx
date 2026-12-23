import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import LostItemNoticeSheet from '../components/LostItemNoticeSheet'
import LostItemPosterSheet from '../components/LostItemPosterSheet'
import AttachmentPreview from '../components/AttachmentPreview'
import PdfPreviewActions from '../components/PdfPreviewActions'
import PdfBusyOverlay from '../components/PdfBusyOverlay'
import { getReportPdfPreviewUrl } from '../lib/reports'
import { createPrintablePdf } from '../lib/printablePdf'
import { todayJst } from '../lib/lostItems'

const POSTER_OFFICE = '備後町コイズミビル　管理事務所'

// 落とし物・忘れ物の PDF（A4縦1枚。2026-12-23）。作り方は修理伝票（useEquipmentSlipPdfExport）と同じ:
// 画面外の様式シートを html2canvas で撮り、アプリ内プレビューで開く。
//   downloadList({ rows, footer }) … 一覧の掲示（rows は新しい順・1ページに収まる件数に絞って渡す）
//   downloadPoster(item)           … 1件ごとの貼り紙「忘れ物のお知らせ」
export default function useLostItemNoticePdfExport() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [sheet, setSheet] = useState(null) // { kind: 'list' | 'poster', ... }
  const sheetRef = useRef(null)

  async function render(sheetData, filename) {
    setBusy(true)
    setError('')
    try {
      setSheet(sheetData)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (!sheetRef.current) throw new Error('シートの準備に失敗しました')

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])

      document.body.classList.add('pdf-capture-mode')
      try {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const target = sheetRef.current.firstElementChild
        const pdf = createPrintablePdf(jsPDF, { unit: 'mm', format: 'a4', orientation: 'portrait' })
        const canvas = await html2canvas(target, { scale: 3, backgroundColor: '#ffffff' })
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST')
        const pdfBlob = pdf.output('blob')
        const previewUrl = await getReportPdfPreviewUrl(pdf.printBlob(), filename, 'lost-items')
        setPreview({ filename, url: previewUrl, blob: pdfBlob })
      } finally {
        document.body.classList.remove('pdf-capture-mode')
      }
    } catch (err) {
      setError(`PDFの作成に失敗しました（${err instanceof Error ? err.message : String(err)}）`)
    } finally {
      setBusy(false)
      setSheet(null)
    }
  }

  function downloadList({ rows, footer }) {
    const asOf = todayJst()
    return render({ kind: 'list', rows, footer, asOf }, `拾得物の掲示_${asOf.replaceAll('-', '')}.pdf`)
  }

  function downloadPoster(item) {
    const issuedOn = todayJst()
    const name = (item.item || '').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 20)
    return render({ kind: 'poster', item, issuedOn }, `忘れ物のお知らせ_${name}_${item.found_on.replaceAll('-', '')}.pdf`)
  }

  const sheetsPortal = sheet
    ? createPortal(
        <div ref={sheetRef}>
          {sheet.kind === 'list' ? (
            <LostItemNoticeSheet rows={sheet.rows} asOf={sheet.asOf} footer={sheet.footer} />
          ) : (
            <LostItemPosterSheet item={sheet.item} issuedOn={sheet.issuedOn} office={POSTER_OFFICE} />
          )}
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

  return { busy, error, downloadList, downloadPoster, sheetsPortal, previewModal, busyOverlay }
}
