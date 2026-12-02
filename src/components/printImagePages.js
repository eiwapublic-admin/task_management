// A4 縦の帳票を、PDF ではなく「ページごとの画像」を並べたページで印刷する（2026-12-02）。
// プレビューの iframe に出した PDF を Safari で印刷すると、ページが上へ約 8mm ずれて印刷される
// （上端が切れる・上の余白が PDF を別アプリで印刷したときより狭い）。PDF の印刷はブラウザ任せで
// 位置を指定できないため、PDF と同じ画像を @page で余白 0 の A4 に 1 枚ずつ置いて印刷する。
// - window.open() はホーム画面アプリでポップアップ扱いになりうるので、隠した iframe を使う。
// - iframe はアプリの CSP（style-src 'self'。インラインの <style> 不可）を受け継ぐので、
//   スタイルは構築可能スタイルシート（adoptedStyleSheets。CSP の対象外）で入れる。
//   画像は data: URL（img-src で許可済み）。
// - 高さを 297mm ちょうどにすると端数で白紙の 2 ページ目が出ることがあるので、枠は 296mm にして
//   はみ出しを隠す（画像の下端 1mm は帳票の余白なので消えても困らない）。
// - それでも Safari では PDF を別アプリで印刷したときより上の余白が約 3mm 狭かった（2026-12-02 報告）。
//   offsetTopMm で画像を下へずらす（下端が同じだけ切れるので、帳票の下の余白より小さくすること）。
const RULES = [
  '@page { size: A4 portrait; margin: 0; }',
  'html, body { margin: 0; padding: 0; background: #fff; }',
  '.page { width: 210mm; height: 296mm; overflow: hidden; break-after: page; page-break-after: always; }',
  '.page:last-child { break-after: auto; page-break-after: auto; }',
  '.page img { display: block; width: 210mm; height: 297mm; }',
]

export default function printImagePages(images, title = '', { offsetTopMm = 0 } = {}) {
  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0', visibility: 'hidden' })
  document.body.appendChild(frame)

  const doc = frame.contentDocument
  doc.title = title
  const sheet = new frame.contentWindow.CSSStyleSheet()
  sheet.replaceSync(RULES.join('\n'))
  doc.adoptedStyleSheets = [sheet]
  // 構築可能スタイルシートは変数を入れにくいので、ずらす量だけ要素の style で入れる（CSSOM なので CSP の対象外）

  const loads = images.map((src) => {
    const page = doc.createElement('div')
    page.className = 'page'
    const img = doc.createElement('img')
    img.alt = ''
    if (offsetTopMm) img.style.marginTop = `${offsetTopMm}mm`
    const loaded = new Promise((resolve) => {
      img.onload = resolve
      img.onerror = resolve
    })
    img.src = src
    page.appendChild(img)
    doc.body.appendChild(page)
    return loaded
  })

  return Promise.all(loads).then(() => {
    const win = frame.contentWindow
    win.focus()
    win.print()
    // print() がダイアログを閉じるまで戻らないブラウザと、すぐ戻るブラウザがある。後者のため待ってから消す
    setTimeout(() => frame.remove(), 60000)
  })
}
