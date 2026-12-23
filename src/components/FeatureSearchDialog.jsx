import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconSearch } from './Icons'
import useBodyScrollLock from '../lib/useBodyScrollLock'
import { featurePath, searchFeatures, visibleFeatures } from '../lib/featureIndex'

// 機能検索のダイアログ（FeatureSearch.jsx から開く。見た目は FeatureSearch.css）
export default function FeatureSearchDialog({ isLimited, onClose }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  useBodyScrollLock(true)

  const features = useMemo(() => visibleFeatures(isLimited), [isLimited])
  const results = useMemo(() => searchFeatures(features, query), [features, query])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // 絞り込みが変わったら先頭を選び直す
  useEffect(() => setActive(0), [query])

  // 選択中の行が見えるようにスクロール
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function go(feature) {
    onClose()
    navigate(featurePath(feature), feature.state ? { state: feature.state } : undefined)
  }

  function onKeyDown(e) {
    // 日本語入力の変換中の Enter・矢印は変換の操作なので触らない
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[active]) go(results[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div className="ui-overlay is-top" onClick={onClose}>
      <div
        className="ui-modal is-sm feature-search"
        role="dialog"
        aria-modal="true"
        aria-label="機能を検索"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="feature-search-head">
          <IconSearch size={20} className="feature-search-icon" />
          <input
            ref={inputRef}
            type="search"
            className="feature-search-input"
            placeholder="機能名を入力（例: 掲示、ガス）"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            enterKeyHint="go"
            autoComplete="off"
            aria-label="機能名"
            aria-controls="feature-search-list"
            aria-activedescendant={results[active] ? `feature-search-item-${active}` : undefined}
          />
          <button type="button" className="icon-btn-close" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        </div>
        <div className="feature-search-count">
          {query.trim() ? `${results.length} 件` : `すべての機能（${results.length} 件）`}
        </div>
        <ul className="feature-search-list" id="feature-search-list" role="listbox" ref={listRef}>
          {results.map((f, i) => (
            <li key={`${f.group}-${f.title}`} role="presentation">
              <button
                type="button"
                id={`feature-search-item-${i}`}
                data-index={i}
                role="option"
                aria-selected={i === active}
                className={`feature-search-item${i === active ? ' is-active' : ''}`}
                onMouseMove={() => setActive(i)}
                onClick={() => go(f)}
              >
                <span className="feature-search-item-main">
                  <span className="feature-search-item-title">{f.title}</span>
                  <span className="feature-search-item-group">{f.group}</span>
                </span>
                {f.where && <span className="feature-search-item-where">{f.where}</span>}
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="feature-search-empty">
              見つかりませんでした。別の言い方（例:「ごみ」「PDF」「メール」）でもお試しください。
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}
