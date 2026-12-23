import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import LostItemNoticeSheet, { NOTICE_ROWS_PER_PAGE } from '../components/LostItemNoticeSheet'
import AttachmentPreview from '../components/AttachmentPreview'
import PdfPreviewActions from '../components/PdfPreviewActions'
import PdfBusyOverlay from '../components/PdfBusyOverlay'
import { getReportPdfPreviewUrl } from '../lib/reports'
import { createPrintablePdf } from '../lib/printablePdf'
import { todayJst } from '../lib/lostItems'

// 落とし物・忘れ物の掲示PDF（A4縦。2026-12-23）。作り方は修理伝票（useEquipmentSlipPdfExport）と同じ:
// 画面外の様式シートを html2canvas で撮り、アプリ内プレビューで開く。
// rows は拾得日付の古い順に並べて渡す（Excel の掲示と同じ順）。
export default function useLostItemNoticePdfExport() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [pages, setPages] = useState(null)
  const sheetsRef = useRef(null)

  async function download({ rows, footer, showReturned }) {
    setBusy(true)
    setError('')
    try {
      const asOf = todayJst()
      const chunks = []
      for (let i = 0; i < rows.length; i += NOTICE_ROWS_PER_PAGE) chunks.push(rows.slice(i, i + NOTICE_ROWS_PER_PAGE))
      if (chunks.length === 0) chunks.push([])
      setPages({ chunks, asOf, footer, showReturned })
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (!sheetsRef.current) throw new Error('シートの準備に失敗しました')

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])

      document.body.classList.add('pdf-capture-mode')
      try {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const sheets = sheetsRef.current.querySelectorAll('.lost-notice-sheet')
        const pdf = createPrintablePdf(jsPDF, { unit: 'mm', format: 'a4', orientation: 'portrait' })
        for (const [i, sheet] of [...sheets].entries()) {
          const canvas = await html2canvas(sheet, { scale: 3, backgroundColor: '#ffffff' })
          if (i > 0) pdf.addPage()
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST')
        }
        const filename = `拾得物の掲示_${asOf.replaceAll('-', '')}.pdf`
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
      setPages(null)
    }
  }

  const sheetsPortal = pages
    ? createPortal(
        <div ref={sheetsRef}>
          {pages.chunks.map((chunk, i) => (
            <LostItemNoticeSheet
              key={i}
              rows={chunk}
              asOf={pages.asOf}
              footer={pages.footer}
              showReturned={pages.showReturned}
              page={i + 1}
              pageCount={pages.chunks.length}
            />
          ))}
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
