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
export default function FeatureSearch({ isLimited }) {
  const [open, setOpen] = useState(false)

  // Ctrl+K / ⌘K で開閉
  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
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
      {open && (
        <Suspense fallback={null}>
          <FeatureSearchDialog isLimited={isLimited} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
