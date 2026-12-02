import './printImagePages.css'

// A4 縦の帳票を、PDF ではなく「ページごとの画像」で印刷する（2026-12-02）。
// プレビューの iframe に出した PDF を Safari で印刷すると、ページが上へ約 8mm ずれて印刷される
// （上端が切れる・上の余白が PDF を別アプリで印刷したときより狭い）。PDF の印刷位置はブラウザ任せで
// 指定できないため、PDF と同じ画像を余白 0 の A4 に 1 枚ずつ置いて印刷する。
// 経緯: 最初は隠した iframe（幅・高さ 0）に画像を並べて iframe を印刷したが、Safari では印刷
//   プレビューの時点で画像が上へ 3〜14mm ずれ、ずれ方も一定しなかった（2026-12-02 報告）。
//   いまはアプリのページ自体を印刷し、印刷のときだけ画面を消して画像だけを出す。
// - @page はクラスで範囲を絞れないので、印刷する間だけ構築可能スタイルシートで足して、終わったら外す
//   （アプリの CSP は style-src 'self' でインラインの <style> 不可。構築可能スタイルシートは対象外）。
// - 高さを 297mm ちょうどにすると端数で白紙の 2 ページ目が出ることがあるので、枠は 296mm にして
//   はみ出しを隠す（画像の下端 1mm は帳票の余白なので消えても困らない）。
// - iOS/iPadOS のホーム画面アプリでは window.print() が効かない（AttachmentPreview はそこでプリントを隠す）。
let cleanup = null

export default function printImagePages(images) {
  if (cleanup) cleanup()

  const root = document.createElement('div')
  root.className = 'print-image-pages'
  const loads = images.map((src) => {
    const page = document.createElement('div')
    page.className = 'page'
    const img = document.createElement('img')
    img.alt = ''
    const loaded = new Promise((resolve) => {
      img.onload = resolve
      img.onerror = resolve
    })
    img.src = src
    page.appendChild(img)
    root.appendChild(page)
    return loaded
  })
  document.body.appendChild(root)

  const pageSheet = new CSSStyleSheet()
  pageSheet.replaceSync('@page { size: A4 portrait; margin: 0; }')
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, pageSheet]
  document.documentElement.classList.add('printing-image-pages')

  cleanup = () => {
    cleanup = null
    window.removeEventListener('afterprint', cleanup)
    document.documentElement.classList.remove('printing-image-pages')
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== pageSheet)
    root.remove()
  }

  return Promise.all(loads).then(() => {
    window.addEventListener('afterprint', cleanup)
    window.print()
  })
}
