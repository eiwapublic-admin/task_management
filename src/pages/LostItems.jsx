import { useCallback, useEffect, useMemo, useState } from 'react'
import AppHeader from '../components/AppHeader'
import FeatureHeader from '../components/FeatureHeader'
import LostItemForm from '../components/LostItemForm'
import useBodyScrollLock from '../lib/useBodyScrollLock'
import useLostItemNoticePdfExport from '../hooks/useLostItemNoticePdfExport'
import { fetchLostItems, saveLostItemNoticeFooter, statusLabel } from '../lib/lostItems'
import { formatDateWithWeekday } from '../lib/format'
import './Dashboard.css'
import './LostItems.css'

// 落とし物・忘れ物（拾得物）の管理画面（2026-12-23〜）。従来の Excel「落とし物・拾得物一覧」の置き換え。
// 一覧（保管中／すべて・検索）、登録・修正・返却の記録、掲示用 PDF（A4縦。保管中のものを載せる）。

const FILTERS = [
  { key: 'kept', label: '保管中' },
  { key: 'all', label: 'すべて' },
]

// 掲示PDFの作成モーダル。下部の連絡先は settings に保存して次回も使う
function NoticeModal({ footer: initialFooter, keptCount, closedCount, onClose, onCreate, onFooterSaved }) {
  useBodyScrollLock()
  const [footer, setFooter] = useState(initialFooter || '')
  const [showReturned, setShowReturned] = useState(false)
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)

  async function handleCreate() {
    setError('')
    setWorking(true)
    try {
      let saved = initialFooter
      if (footer.trim() !== (initialFooter || '').trim()) {
        saved = await saveLostItemNoticeFooter(footer)
        onFooterSaved(saved)
      }
      onCreate({ footer: saved, showReturned })
    } catch (err) {
      setError(err.message)
      setWorking(false)
    }
  }

  return (
    <div className="ui-overlay is-nested" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ui-modal is-sm" onClick={(e) => e.stopPropagation()}>
        <div className="ui-modal-head">
          <h3 className="ui-modal-title">掲示用のPDFを作る</h3>
          <button type="button" className="icon-btn-close" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        </div>
        <div className="ui-modal-body is-stacked">
          {error && (
            <p className="dashboard-error dashboard-banner" role="alert">
              {error}
            </p>
          )}
          <p className="ui-note">
            保管中の {keptCount} 件を拾得日付の古い順に載せます（A4縦、14件で1ページ）。
          </p>
          <label className="lost-check-field">
            <input type="checkbox" checked={showReturned} onChange={(e) => setShowReturned(e.target.checked)} />
            返却済・処分済の {closedCount} 件も載せる（「返却済」の列に日付を出す）
          </label>
          <label className="ui-field">
            <span>右下の連絡先（担当者・電話など。次回も使います）</span>
            <textarea className="ui-textarea" rows={4} value={footer} onChange={(e) => setFooter(e.target.value)} />
          </label>
        </div>
        <div className="ui-modal-foot">
          <div className="ui-modal-foot-start" />
          <div className="ui-modal-foot-end">
            <button type="button" className="btn-plain" onClick={onClose}>
              キャンセル
            </button>
            <button type="button" className="btn-primary" onClick={handleCreate} disabled={working}>
              PDFを作る
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LostItems() {
  const [items, setItems] = useState([])
  const [footer, setFooter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('kept')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [noticeOpen, setNoticeOpen] = useState(false)
  const pdf = useLostItemNoticePdfExport()

  const load = useCallback(async () => {
    setError('')
    try {
      const data = await fetchLostItems()
      setItems(data.items || [])
      setFooter(data.notice_footer || '')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const keptCount = items.filter((i) => i.status === 'kept').length

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((i) => {
      if (filter === 'kept' && i.status !== 'kept') return false
      if (!q) return true
      return [i.item, i.place, i.note, i.closed_note].some((v) => (v || '').toLowerCase().includes(q))
    })
  }, [items, filter, query])

  function handleCreatePdf({ footer: f, showReturned }) {
    setNoticeOpen(false)
    const rows = items
      .filter((i) => showReturned || i.status === 'kept')
      .slice()
      .sort((a, b) => (a.found_on < b.found_on ? -1 : a.found_on > b.found_on ? 1 : 0))
    pdf.download({ rows, footer: f, showReturned })
  }

  function handleSaved() {
    setEditing(null)
    load()
  }

  return (
    <div className="ui-page">
      <AppHeader />
      <div className="ui-container app-scroll">
        <FeatureHeader
          filters={
            <>
              <div className="ui-segmented" role="group" aria-label="表示">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`ui-segmented-btn${filter === f.key ? ' is-active' : ''}`}
                    onClick={() => setFilter(f.key)}
                  >
                    {f.label}
                    {f.key === 'kept' ? `（${keptCount}）` : `（${items.length}）`}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="ui-input lost-search"
                placeholder="拾得物・場所で検索"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </>
          }
          actions={
            <>
              <button type="button" className="btn-plain" onClick={() => setNoticeOpen(true)} disabled={pdf.busy}>
                {pdf.busy ? '作成中…' : '掲示用PDF'}
              </button>
              <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
                落とし物を登録
              </button>
            </>
          }
        />

        {(error || pdf.error) && (
          <p className="dashboard-error dashboard-banner" role="alert">
            {error || pdf.error}
          </p>
        )}

        {loading ? (
          <p className="dashboard-loading">読み込み中…</p>
        ) : visible.length === 0 ? (
          <p className="ui-empty">
            {items.length === 0
              ? '落とし物はまだ登録されていません。「落とし物を登録」から追加できます。'
              : filter === 'kept' && !query
                ? '保管中の落とし物はありません。'
                : '条件に合う落とし物はありません。'}
          </p>
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table lost-table">
              <thead>
                <tr>
                  <th>拾得日付</th>
                  <th>拾得物</th>
                  <th>拾得した場所・特記事項</th>
                  <th>状態</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((i) => (
                  <tr
                    key={i.id}
                    className={`lost-row${i.status === 'kept' ? '' : ' is-closed'}`}
                    onClick={() => setEditing(i)}
                  >
                    <td className="lost-date-cell">{formatDateWithWeekday(i.found_on)}</td>
                    <td className="lost-item-cell">{i.item}</td>
                    <td className="lost-place-cell">
                      {i.place}
                      {i.note && <span className="lost-note">{i.note}</span>}
                    </td>
                    <td className="lost-status-cell">
                      <span className={`lost-status is-${i.status}`}>{statusLabel(i.status)}</span>
                      {i.closed_on && <span className="lost-closed-on">{formatDateWithWeekday(i.closed_on)}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <LostItemForm
          key={editing === 'new' ? 'new' : editing.id}
          existing={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onDeleted={handleSaved}
        />
      )}
      {noticeOpen && (
        <NoticeModal
          footer={footer}
          keptCount={keptCount}
          closedCount={items.length - keptCount}
          onClose={() => setNoticeOpen(false)}
          onCreate={handleCreatePdf}
          onFooterSaved={setFooter}
        />
      )}
      {pdf.sheetsPortal}
      {pdf.previewModal}
      {pdf.busyOverlay}
    </div>
  )
}
