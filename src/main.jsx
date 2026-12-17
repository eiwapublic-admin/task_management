import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/ui.css'
import App from './App.jsx'
import { installHalfWidthInput } from './lib/halfWidthInput'

// 数値・時刻の入力欄で全角を半角に直す（アプリ全体。2026-11-02）
installHalfWidthInput()

// 画面ごとに分けた JavaScript（App.jsx の lazy）の読み込みに失敗したら、ページを読み直して
// 新しい版を取り直す（2026-12-09）。新しい版の公開後に古い版を開いたままだと、古いファイルが
// もう無いため。読み直しても失敗が続くときに繰り返さないよう、1分に1回まで
window.addEventListener('vite:preloadError', (event) => {
  const KEY = 'chunk_reload_at'
  const last = Number(sessionStorage.getItem(KEY) || 0)
  if (Date.now() - last < 60 * 1000) return
  sessionStorage.setItem(KEY, String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
