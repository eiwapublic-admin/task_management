import { lazy, Suspense, useEffect, useState } from 'react'
import { IconSearch } from './Icons'
import './FeatureSearch.css'

// 検索ダイアログと機能の一覧は開いたときに読み込む（起動時の JS を増やさないため）
const FeatureSearchDialog = lazy(() => import('./FeatureSearchDialog'))

// アプリ内の機能検索（2026-12-23。依頼「ポータルやトップのメニュー領域に虫眼鏡アイコンを置いて、
// 探したい機能名を入れていくと機能名が絞り込まれる感じで」）。
//
// ヘッダー右側（ユーザー名の左）の虫眼鏡で開く。PC では Ctrl+K（Mac は ⌘K）でも開く。
// 文字を打つたびに一覧が絞り込まれ、クリック・タップか ↑↓＋Enter でその機能の画面へ移る。
// 検索対象の一覧は lib/featureIndex.js（画面の中のボタン・タブも載せ、場所を添えて出す）。
// variant: 'nav' … PC 幅のヘッダーの業務メニューの最後（古紙回収の右）に、ほかの項目と同じ「アイコン＋文字」で置く
//          'icon' … 業務メニューを隠す幅（1099px 以下）だけ、ハンバーガーの左に虫眼鏡だけで置く
// shortcut: Ctrl+K／⌘K を受け持つか（2つ置くので片方だけ true にする。二重に開閉しないように）
export default function FeatureSearch({ isLimited, variant = 'icon', shortcut = false }) {
  const [open, setOpen] = useState(false)

  // Ctrl+K / ⌘K で開閉
  useEffect(() => {
    if (!shortcut) return undefined
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [shortcut])

  return (
    <>
      {variant === 'nav' ? (
        <button
          type="button"
          className="app-header-nav-btn"
          onClick={() => setOpen(true)}
          title="機能を検索（Ctrl+K）"
        >
          <IconSearch size={22} className="app-header-nav-icon" />
          <span>検索</span>
        </button>
      ) : (
        <button
          type="button"
          className="app-search-toggle"
          onClick={() => setOpen(true)}
          aria-label="機能を検索"
          title="機能を検索（Ctrl+K）"
          style={{ touchAction: 'manipulation' }}
        >
          <IconSearch size={22} />
        </button>
      )}
      {open && (
        <Suspense fallback={null}>
          <FeatureSearchDialog isLimited={isLimited} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
