import { useState } from 'react'
import useBodyScrollLock from '../lib/useBodyScrollLock'
import ConfirmDeleteButton from './ConfirmDeleteButton'
import { LOST_ITEM_STATUSES, createLostItem, updateLostItem, deleteLostItem, todayJst } from '../lib/lostItems'

// 落とし物・忘れ物の登録・修正モーダル（2026-12-23〜）。ReminderForm と同じ ui-overlay/ui-modal の骨格。
// 返却・処分は状態と日付で記録する（Excel の「返却済」列の日付に当たる）。
export default function LostItemForm({ existing, onClose, onSaved, onDeleted }) {
  useBodyScrollLock()

  const [foundOn, setFoundOn] = useState(existing?.found_on || todayJst())
  const [item, setItem] = useState(existing?.item || '')
  const [place, setPlace] = useState(existing?.place || '')
  const [note, setNote] = useState(existing?.note || '')
  const [status, setStatus] = useState(existing?.status || 'kept')
  const [closedOn, setClosedOn] = useState(existing?.closed_on || '')
  const [closedNote, setClosedNote] = useState(existing?.closed_note || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleStatusChange(next) {
    setStatus(next)
    // 返却・処分にしたとき日付が空なら今日を入れる（あとから変えられる）
    if (next !== 'kept' && !closedOn) setClosedOn(todayJst())
  }

  async function handleSave() {
    setError('')
    if (!foundOn) return setError('拾得日付を入れてください')
    if (!item.trim()) return setError('拾得物を入れてください')
    if (status !== 'kept' && !closedOn) return setError('返却日・処分日を入れてください')

    setSaving(true)
    try {
      const payload = {
        found_on: foundOn,
        item: item.trim(),
        place: place.trim() || null,
        note: note.trim() || null,
        status,
        closed_on: status === 'kept' ? null : closedOn,
        closed_note: closedNote.trim() || null,
      }
      const saved = existing ? await updateLostItem(existing.id, payload) : await createLostItem(payload)
      onSaved(saved)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  async function handleDelete() {
    try {
      await deleteLostItem(existing.id)
      onDeleted(existing.id)
    } catch (err) {
      setError(err.message)
    }
  }

  const closedLabel = status === 'disposed' ? '処分・引渡し日' : '返却日'

  return (
    <div className="ui-overlay is-nested" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ui-modal is-sm" onClick={(e) => e.stopPropagation()}>
        <div className="ui-modal-head">
          <h3 className="ui-modal-title">{existing ? existing.item : '落とし物を登録'}</h3>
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

          <label className="ui-field">
            <span>拾得日付</span>
            <input type="date" className="ui-input" value={foundOn} onChange={(e) => setFoundOn(e.target.value)} />
          </label>

          <label className="ui-field">
            <span>拾得物</span>
            <input
              type="text"
              className="ui-input"
              placeholder="例: 傘（黒・長傘）"
              value={item}
              onChange={(e) => setItem(e.target.value)}
            />
          </label>

          <label className="ui-field">
            <span>拾得した場所</span>
            <input
              type="text"
              className="ui-input"
              placeholder="例: 玄関ロビー"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
            />
          </label>

          <label className="ui-field">
            <span>特記事項（掲示にも出ます）</span>
            <textarea className="ui-textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          <div className="ui-field">
            <span>状態</span>
            <div className="ui-segmented" role="group" aria-label="状態">
              {LOST_ITEM_STATUSES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  className={`ui-segmented-btn${status === s.value ? ' is-active' : ''}`}
                  onClick={() => handleStatusChange(s.value)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {status !== 'kept' && (
            <label className="ui-field">
              <span>{closedLabel}</span>
              <input type="date" className="ui-input" value={closedOn} onChange={(e) => setClosedOn(e.target.value)} />
            </label>
          )}

          <label className="ui-field">
            <span>返却先・処分の内容など（社内用。掲示には出ません）</span>
            <textarea
              className="ui-textarea"
              rows={2}
              placeholder="例: ○階 ○○様にお渡し／○月○日 警察へ届出"
              value={closedNote}
              onChange={(e) => setClosedNote(e.target.value)}
            />
          </label>

          {existing && (
            <p className="ui-note">
              登録: {existing.created_by || '—'}　最終変更: {existing.updated_by || '—'}
            </p>
          )}
        </div>

        <div className="ui-modal-foot">
          <div className="ui-modal-foot-start">
            {existing && <ConfirmDeleteButton onConfirm={handleDelete} label="この落とし物を削除" size={22} />}
          </div>
          <div className="ui-modal-foot-end">
            <button type="button" className="btn-plain" onClick={onClose}>
              キャンセル
            </button>
            <button type="button" className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? '保存中…' : '保存する'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
