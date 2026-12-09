import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ParkingHistorySheet, { PARKING_HISTORY_ROWS } from '../components/ParkingHistorySheet'
import AttachmentPreview from '../components/AttachmentPreview'
import PdfPreviewActions from '../components/PdfPreviewActions'
import PdfBusyOverlay from '../components/PdfBusyOverlay'
import { getReportPdfPreviewUrl, jstDateOnly, todayJST } from '../lib/reports'
import { plateKey } from '../lib/parkingTenants'
import { createPrintablePdf } from '../lib/printablePdf'

// テナント別の違反車両 履歴表のPDF出力（2026-12-09）。違反車両一覧のテナント別ランキングの
// 行をタップすると呼ばれる。作りは残留塩素の useChlorinePdfExport と同じで、画面外に組んだ
// A4縦のシートを html2canvas で撮り、アプリ内でプレビュー表示する。
// Safari の印刷ずれ対策のため createPrintablePdf（lib/printablePdf.js）を使う。
//
// download(tenant, rows): rows はそのテナントの記録（呼び出し側でランキングと同じ紐付け＝
// 同じナンバーの車で一度でもそのテナントと記録された分を選んで渡す）。
// 記録を新しい順に並べ、年ごとの見出し行を挟んでページに分ける（2026-12-09 依頼: 日付の降順・年ごとのグループ）。
// ページが年の途中から始まるときは、その年の見出しを「（続き）」として先頭に入れ直す。
// 戻り値: ページの配列。各ページは { type: 'year', year, count, cont } | { type: 'row', v, no } の配列
function paginateParkingHistory(rows) {
  const sorted = [...rows].sort((a, b) => new Date(b.checked_at) - new Date(a.checked_at))
  const yearOf = (v) => jstDateOnly(v.checked_at).slice(0, 4)
  const countByYear = new Map()
  for (const v of sorted) countByYear.set(yearOf(v), (countByYear.get(yearOf(v)) || 0) + 1)
  const pages = []
  let page = []
  let curYear = null
  sorted.forEach((v, i) => {
    const y = yearOf(v)
    const newYear = y !== curYear
    // 見出しだけがページ末に残らないよう、見出し＋1行が入らなければ改ページする
    const need = newYear ? 2 : 1
    if (page.length + need > PARKING_HISTORY_ROWS) {
      pages.push(page)
      page = []
      if (!newYear) page.push({ type: 'year', year: y, count: countByYear.get(y), cont: true })
    }
    if (newYear) page.push({ type: 'year', year: y, count: countByYear.get(y), cont: false })
    page.push({ type: 'row', v, no: i + 1 })
    curYear = y
  })
  if (page.length) pages.push(page)
  return pages
}

export default function useParkingHistoryPdfExport() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [pages, setPages] = useState(null)
  const [meta, setMeta] = useState(null)
  const sheetsRef = useRef(null)

  async function download(tenant, rows) {
    setBusy(true)
    setError('')
    try {
      if (rows.length === 0) {
        setError(`${tenant}の違反記録がありません。`)
        return
      }
      // 帳票は新しい順・年ごとのグループ（2026-12-09 依頼で古い順から変更）
      const sorted = [...rows].sort((a, b) => new Date(a.checked_at) - new Date(b.checked_at))
      const vehicles = new Set(sorted.map(plateKey).filter(Boolean)).size
      setMeta({
        tenant,
        total: sorted.length,
        vehicles,
        from: jstDateOnly(sorted[0].checked_at),
        to: jstDateOnly(sorted[sorted.length - 1].checked_at),
        createdOn: todayJST(),
      })
      const sliced = paginateParkingHistory(sorted)

      setPages(sliced)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (!sheetsRef.current) throw new Error('シートの準備に失敗しました')

      // 手書きCSS（hex色・mm指定）のみのシートなので html2canvas-pro ではなく本家を使う
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])

      document.body.classList.add('pdf-capture-mode')
      try {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

        const sheets = sheetsRef.current.querySelectorAll('.pvh-sheet')
        const pdf = createPrintablePdf(jsPDF, { unit: 'mm', format: 'a4', orientation: 'portrait' })
        pdf.setProperties({ title: `違反車両履歴表_${tenant}` })
        for (const [i, sheet] of [...sheets].entries()) {
          const canvas = await html2canvas(sheet, { scale: 3, backgroundColor: '#ffffff' })
          if (i > 0) pdf.addPage()
          // 圧縮指定（'FAST'）は必須（無圧縮だと数十MBになる）
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST')
        }

        // ファイル名に使えない文字は置き換える
        const safeTenant = tenant.replace(/[\\/:*?"<>|]/g, '_')
        const filename = `違反車両履歴表_${safeTenant}_${todayJST()}.pdf`
        const pdfBlob = pdf.output('blob')
        const previewUrl = await getReportPdfPreviewUrl(pdf.printBlob(), filename, 'parking-history')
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

  const sheetsPortal =
    pages && meta
      ? createPortal(
          <div ref={sheetsRef}>
            {pages.map((items, i) => (
              <ParkingHistorySheet key={i} meta={meta} items={items} pageIndex={i} pageCount={pages.length} />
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
