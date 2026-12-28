import { useState } from 'react'
import useBodyScrollLock from '../lib/useBodyScrollLock'
import {
  NOTICE_LAYOUTS,
  loadNoticeLayout,
  saveNoticeLayout,
  SCHEDULE_LAYOUTS,
  loadScheduleLayout,
  saveScheduleLayout,
} from '../lib/bilmen'

// kind ごとの見出し・選択肢・保存先。日程表の型選び（2026-12-28〜）も同じモーダルを使う
const KINDS = {
  notice: {
    title: '連絡票の版を選ぶ',
    noun: '版',
    layouts: NOTICE_LAYOUTS,
    load: loadNoticeLayout,
    save: saveNoticeLayout,
  },
  schedule: {
    title: '日程表の型を選ぶ',
    noun: '型',
    layouts: SCHEDULE_LAYOUTS,
    load: loadScheduleLayout,
    save: saveScheduleLayout,
  },
}

// 連絡票PDFの版を選ぶモーダル（2026-09-14〜）。従来版とカード版は載せる情報が
// 同じで見た目だけが違うため、月の件数・留意事項の長さに応じて選べるようにした。
// 選んだ版は次回の既定として localStorage に覚えさせる（lib/bilmen.js）。
// kind="schedule" で日程表の型（表型・カレンダー型）を選ぶ画面にもなる（2026-12-28〜）
export default function BilmenNoticeLayoutModal({ kind = 'notice', month, count, onClose, onSelect }) {
  useBodyScrollLock()

  const conf = KINDS[kind] || KINDS.notice
  const [layout, setLayout] = useState(conf.load)

  function handleSubmit() {
    conf.save(layout)
    onSelect(layout)
  }

  return (
    <div className="ui-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ui-modal is-sm" onClick={(e) => e.stopPropagation()}>
        <div className="ui-modal-head">
          <h3 className="ui-modal-title">{conf.title}</h3>
          <button type="button" className="icon-btn-close" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        </div>

        <div className="ui-modal-body">
          <p className="ui-note">
            {month.replace('-', '年')}月度・報知対象 {count} 件。どちらの{conf.noun}も載せる内容は同じです。
            選んだ{conf.noun}は次回の既定になります。
          </p>

          <div className="bilmen-layout-choices">
            {Object.entries(conf.layouts).map(([key, item]) => (
              <label key={key} className={`bilmen-layout-choice${layout === key ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name={`bilmen-${kind}-layout`}
                  value={key}
                  checked={layout === key}
                  onChange={() => setLayout(key)}
                />
                <span className="bilmen-layout-text">
                  <span className="bilmen-layout-label">{item.label}</span>
                  <span className="bilmen-layout-desc">{item.description}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="ui-modal-foot">
          <div className="ui-modal-foot-end">
            <button type="button" className="btn-plain" onClick={onClose}>
              キャンセル
            </button>
            <button type="button" className="btn-primary" onClick={handleSubmit}>
              {`この${conf.noun}で作成`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
