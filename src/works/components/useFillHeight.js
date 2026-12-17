// 一覧表の箱（.works-scroll）の高さを、画面の下端いっぱいまで広げる（2026-12-03 依頼元の要望）。
// 表の上にある操作の行の高さは画面ごと・幅ごとに違うので、CSS の固定値ではなく実際の位置から計る。
// 画面の下端 = スクロールする箱 .works-main の下端（スマホでは下部メニューの上）。
import { useCallback, useRef } from 'react'

const MIN = 240

export function useFillHeight() {
  const cleanup = useRef(null)
  return useCallback((el) => {
    cleanup.current?.()
    cleanup.current = null
    if (!el) return
    const main = el.closest('.works-main')
    if (!main) return
    const fit = () => {
      // .works-main がスクロールしていても同じ値になるよう、スクロール量を足して上端を求める
      const top = el.getBoundingClientRect().top + main.scrollTop - main.getBoundingClientRect().top
      // 表の下の余白 = .works-content の下の余白（これより大きいと画面全体が少しスクロールしてしまう）
      const content = el.closest('.works-content')
      const gap = content ? parseFloat(getComputedStyle(content).paddingBottom) || 0 : 16
      const h = Math.max(MIN, Math.floor(main.clientHeight - top - gap))
      if (el.style.maxHeight !== `${h}px`) el.style.maxHeight = `${h}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(main)
    if (main.firstElementChild) ro.observe(main.firstElementChild)
    window.addEventListener('resize', fit)
    cleanup.current = () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])
}
