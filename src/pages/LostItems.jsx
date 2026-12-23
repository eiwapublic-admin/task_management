import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import useNavStateAction from '../lib/useNavStateAction'
import FeatureHeader from '../components/FeatureHeader'
import LostItemForm from '../components/LostItemForm'
import useBodyScrollLock from '../lib/useBodyScrollLock'
import useLostItemNoticePdfExport from '../hooks/useLostItemNoticePdfExport'
import { NOTICE_MAX_ROWS } from '../components/LostItemNoticeSheet'
import { fetchLostItems, saveLostItemNoticeFooter, statusLabel, isRecentlyFound } from '../lib/lostItems'
import { formatDateWithWeekday } from '../lib/format'
import './Dashboard.css'
import './LostItems.css'

// 落とし物・忘れ物（拾得物）の管理画面（2026-12-23〜）。従来の Excel「落とし物・拾得物一覧」の置き換え。
// 一覧（保管中／すべて・検索）、登録・修正・返却の記録、掲示用 PDF（一覧・A4縦1枚）。
// 2026-12-23〜 1件ごとの貼り紙 PDF とテナントへのメール（メール送付管理の雛型に差し込み）も登録の流れで作れる。

const FILTERS = [
  { key: 'kept', label: '保管中' },
  { key: 'all', label: 'すべて' },
]

// 掲示PDF（一覧）の作成モーダル。下部の連絡先は settings に保存して次回も使う。
// 2026-12-23 依頼: 返却済も含めて新しい順に、1ページ（NOTICE_MAX_ROWS 件）に収まる分だけ載せる
function NoticeModal({ footer: initialFooter, total, onClose, onCreate, onFooterSaved }) {
  useBodyScrollLock()
  const [footer, setFooter] = useState(initialFooter || '')
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)
  const shown = Math.min(total, NOTICE_MAX_ROWS)

  async function handleCreate() {
    setError('')
    setWorking(true)
    try {
      let saved = initialFooter
      if (footer.trim() !== (initialFooter || '').trim()) {
        saved = await saveLostItemNoticeFooter(footer)
        onFooterSaved(saved)
      }
      onCreate({ footer: saved })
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
            返却済も含めて拾得日付の新しい順に {shown} 件を載せます（A4縦1枚）。
            {total > shown && `古い ${total - shown} 件は載りません。`}
            拾得から1週間以内のものは行の先頭に「NEW」が付きます。
          </p>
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
  const [justCreated, setJustCreated] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const navigate = useNavigate()
  // 機能検索（lib/featureIndex.js）の「落とし物を登録」から来たら新規登録を開く
  useNavStateAction('openNew', () => setEditing('new'))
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

  function handleCreatePdf({ footer: f }) {
    setNoticeOpen(false)
    const rows = items
      .slice()
      .sort((a, b) => (a.found_on > b.found_on ? -1 : a.found_on < b.found_on ? 1 : (b.created_at || '').localeCompare(a.created_at || '')))
      .slice(0, NOTICE_MAX_ROWS)
    pdf.downloadList({ rows, footer: f })
  }

  // 新規登録の直後は閉じずに、その項目の画面（貼り紙・メールのボタン付き）へ切り替える
  function handleSaved(saved, { created } = {}) {
    if (created && saved) {
      setEditing(saved)
      setJustCreated(true)
    } else {
      closeEditing()
    }
    load()
  }

  function closeEditing() {
    setEditing(null)
    setJustCreated(false)
  }

  // テナントへのメール: メール送付管理の作成画面へ、この落とし物の内容を持って移る（雛型の本文に差し込む）
  function handleMail(item) {
    navigate('/tenant-mail', { state: { lostItem: item } })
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
                    <td className="lost-date-cell">
                      {isRecentlyFound(i) && <span className="lost-new">NEW</span>}
                      {formatDateWithWeekday(i.found_on)}
                      {i.found_time && <span className="lost-time">{i.found_time.slice(0, 5)}</span>}
                    </td>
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
          justCreated={justCreated}
          onClose={closeEditing}
          onSaved={handleSaved}
          onDeleted={() => handleSaved(null)}
          onPoster={(item) => pdf.downloadPoster(item)}
          onMail={handleMail}
          posterBusy={pdf.busy}
        />
      )}
      {noticeOpen && (
        <NoticeModal
          footer={footer}
          total={items.length}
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
