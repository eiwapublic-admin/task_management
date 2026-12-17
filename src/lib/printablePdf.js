// アプリ内プレビューの「プリント」用 PDF（2026-12-02）。
// Safari（Mac）でプレビューの iframe に出した PDF を「プリント」すると、用紙 A4・100% でもページ全体が
// 上へ約 8mm ずれて印刷される（上端が切れる・上の余白が、ダウンロードした PDF をプレビュー.app で
// 印刷したときより狭い）。PDF の印刷位置はブラウザ任せで指定できないので、Safari のときだけ
// プレビュー用（＝プリントする）PDF を、ページの中身を 8mm 下げて別に作る。ダウンロード・共有する
// PDF はずらさない。
// - 出勤簿で依頼元が Safari で印刷して確認済み（PR #209）。
// - 対象は A4 縦の帳票だけ。どの帳票も下の余白が 8mm 以上あるので、下端が 8mm 切れても中身は欠けない
//   （新しい帳票に使うときは、下の余白が 8mm 以上あることを確かめる）。A4 横はずれ方を確かめていないので、ずらさない。
// - 失敗した方法: PDF をやめてページ画像を HTML で印刷する（隠した iframe／ページ自体、@page margin:0）。
//   Safari ではずれが 3〜16mm と一定せず悪化した（PR #206〜#208、取り消し済み）。
export const SAFARI_PRINT_OFFSET_MM = 8

export function isSafari() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /safari/i.test(ua) && !/chrome|chromium|crios|fxios|edg|android/i.test(ua)
}

// jsPDF の代わりに使う。addPage・addImage・setProperties・output は jsPDF と同じ引数で、
// ダウンロード用と（Safari のときだけ）プリント用の 2 つの PDF に同じページを積む。
// プレビューに渡すのは printBlob()、ダウンロード・共有に使うのは output('blob')。
export function createPrintablePdf(jsPDF, options) {
  const pdf = new jsPDF(options)
  const offset = options?.orientation === 'portrait' && isSafari() ? SAFARI_PRINT_OFFSET_MM : 0
  const printPdf = offset ? new jsPDF(options) : null
  return {
    addPage(...args) {
      pdf.addPage(...args)
      printPdf?.addPage(...args)
      return this
    },
    addImage(imageData, format, x, y, ...rest) {
      pdf.addImage(imageData, format, x, y, ...rest)
      printPdf?.addImage(imageData, format, x, y + offset, ...rest)
      return this
    },
    setProperties(props) {
      pdf.setProperties(props)
      printPdf?.setProperties(props)
      return this
    },
    output(...args) {
      return pdf.output(...args)
    },
    printBlob() {
      return (printPdf ?? pdf).output('blob')
    },
  }
}
