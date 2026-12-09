import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  updateParkingViolation,
  fetchParkingViolations,
  fetchPhotos,
  uploadPhoto,
  deletePhoto,
  fetchPhotoObjectUrl,
  recognizeParkingPhoto,
  sanitizePlateNumber,
  VIOLATION_LABELS,
  UNKNOWN_OWNER,
  jstDateOnly,
  jstTimeOnly,
  formatReportDate,
} from '../lib/reports'
import { ParkingPhotoPreview } from './ReportParkingViolations'
import { prepareImage, formatMB } from '../lib/imageResize'
import { formatDateTime } from '../lib/format'
import ConfirmDeleteButton from './ConfirmDeleteButton'
import Combobox from './Combobox'
import TimeInput from './TimeInput'
import { IconCamera, IconFolder } from './Icons'
import useBodyScrollLock from '../lib/useBodyScrollLock'
import { readPhotoDate } from '../lib/photoDate'
import { findLatestOwnerByPlate, canAutofillOwner } from '../lib/parkingTenants'

function uniqueSorted(list) {
  return [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ja'))
}

// モバイル判定の分岐点。ReportParkingViolations.jsx と揃える
const MOBILE_QUERY = '(max-width: 640px)'
// 1件につき写真は2枚まで（ReportParkingViolations.jsx と同じ上限）
const MAX_PHOTOS = 2

// 違反車両一覧（/reports/parking）の明細クリックで開く詳細モーダル（2026-08-11）。
// 日報詳細の登録フォーム（ReportParkingViolations/ParkingCard）と同じ項目・写真読み取りを、
// 単票の閲覧・編集用にまとめたもの。フィールドは自動保存せず、ChlorineForm と同じ
// 「保存」ボタンで確定する方式にしている（複数写真＋複数項目を一括で扱うため）。
export default function ParkingViolationDetail({ violation, readOnly, onClose, onSaved, onDelete }) {
  // 開いている間は裏の一覧を固定する（共通フック）
  useBodyScrollLock()

  // タイトルにあった日付をここへ移し、訂正できるようにする（2026-08-19）。時刻も
  // 日付とは独立してテンキー（TimeInput）で訂正できるようにした
  const [checkedDate, setCheckedDate] = useState(jstDateOnly(violation.checked_at))
  const [checkedTime, setCheckedTime] = useState(jstTimeOnly(violation.checked_at))
  const [plateRegion, setPlateRegion] = useState(violation.plate_region || '')
  const [plateNumber, setPlateNumber] = useState(violation.plate_number || '')
  const [maker, setMaker] = useState(violation.maker || '')
  const [model, setModel] = useState(violation.model || '')
  const [ownerCompany, setOwnerCompany] = useState(violation.owner_company || '')
  const [violationTypes, setViolationTypes] = useState(violation.violations || [])
  const [note, setNote] = useState(violation.note || '')

  const [photos, setPhotos] = useState([])
  const [urls, setUrls] = useState({})
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  // 地域・メーカー・車種・所有会社をリスト選択できるよう、全期間の履歴を一度だけ取得する
  // （ReportParkingViolations.jsx と同じ方式。2026-08-19）
  const [historical, setHistorical] = useState([])
  // ナンバーから自動入力した所有会社・訪問先（2026-12-09）。{ value, prev, checkedAt } | null。
  // 入力欄（ReportParkingViolations.jsx）と同じ考え方
  const [autofill, setAutofill] = useState(null)
  const cameraRef = useRef(null)
  const fileRef = useRef(null)
  const createdUrls = useRef(new Set())

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY)
    const onChange = () => setIsMobile(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    fetchParkingViolations()
      .then(setHistorical)
      .catch(() => setHistorical([]))
  }, [])

  const options = useMemo(
    () => ({
      region: uniqueSorted(historical.map((v) => v.plate_region)),
      maker: uniqueSorted(historical.map((v) => v.maker)),
      model: uniqueSorted(historical.map((v) => v.model)),
      owner: uniqueSorted(historical.map((v) => v.owner_company)),
    }),
    [historical]
  )

  // 違反車両の写真は日報単位で保存されているため、当該日報の parking カテゴリ全体を
  // 取得してこのレコードの分だけ絞り込む（ReportParkingViolations.jsx と同じ方式）
  const load = useCallback(async () => {
    try {
      const list = await fetchPhotos(violation.report_id, 'parking')
      setPhotos(list.filter((p) => p.parking_id === violation.id))
    } catch (err) {
      setError(err.message)
    }
  }, [violation.report_id, violation.id])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    let cancelled = false
    for (const p of photos) {
      if (urls[p.id]) continue
      fetchPhotoObjectUrl(p.id, { thumb: Boolean(p.thumb_key) })
        .then((url) => {
          if (cancelled) {
            URL.revokeObjectURL(url)
            return
          }
          createdUrls.current.add(url)
          setUrls((prev) => ({ ...prev, [p.id]: url }))
        })
        .catch(() => {})
    }
    return () => {
      cancelled = true
    }
  }, [photos, urls])

  useEffect(() => {
    const set = createdUrls.current
    return () => {
      for (const url of set) URL.revokeObjectURL(url)
      set.clear()
    }
  }, [])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleAddPhoto(fileList) {
    const files = Array.from(fileList || [])
    if (files.length === 0) return
    setError('')
    setUploading(true)
    try {
      const file = files[0]
      const prepared = await prepareImage(file, 'parking')
      const photo = await uploadPhoto({
        reportId: violation.report_id,
        category: 'parking',
        parkingId: violation.id,
        file: prepared.file,
        thumb: prepared.thumb,
        filename: file.name,
        width: prepared.width,
        height: prepared.height,
        // 撮影日時は縮小前の元ファイルの EXIF（DateTimeOriginal）から読む。無ければファイルの日時（2026-11-04〜）
        takenAt: (await readPhotoDate(file))?.iso || null,
      })
      setPhotos((prev) => [...prev, photo])
      // 撮影・選択した写真をそのまま拡大表示に開く（2026-09-01）。続けて「写真から読み取る」
      // （ナンバー・車種のAI読み取り）へ操作を流せるようにするため
      setPreview(photo)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  async function handleDeletePhoto(photoId) {
    setPhotos((prev) => prev.filter((p) => p.id !== photoId))
    const url = urls[photoId]
    if (url) {
      URL.revokeObjectURL(url)
      createdUrls.current.delete(url)
      setUrls((prev) => {
        const next = { ...prev }
        delete next[photoId]
        return next
      })
    }
    try {
      await deletePhoto(photoId)
    } catch (err) {
      setError(err.message)
      load()
    }
  }

  // ナンバー（地域・番号）が変わったら、過去の最新記録から所有会社・訪問先を入れる
  // （2026-12-09 依頼）。空欄・「（不明）」・前回自動入力した値のままのときだけ
  function applyOwnerAutofill(region, number) {
    if (!canAutofillOwner(ownerCompany, autofill?.value)) return
    const hit = findLatestOwnerByPlate(historical, { region, number, excludeId: violation.id })
    if (hit) {
      if (hit.owner === ownerCompany.trim()) return
      setAutofill({ value: hit.owner, prev: autofill ? autofill.prev : ownerCompany, checkedAt: hit.checkedAt })
      setOwnerCompany(hit.owner)
    } else if (autofill && ownerCompany.trim() === autofill.value) {
      setOwnerCompany(autofill.prev)
      setAutofill(null)
    }
  }

  function changePlateRegion(text) {
    setPlateRegion(text)
    applyOwnerAutofill(text, plateNumber)
  }

  function changePlateNumber(text) {
    setPlateNumber(text)
    applyOwnerAutofill(plateRegion, text)
  }

  // 写真からナンバー・車種を読み取り、空欄の項目だけに反映する（既存の入力は上書きしない）
  async function handleRecognize(photoId) {
    const result = await recognizeParkingPhoto(photoId)
    const nextRegion = !plateRegion && result.plate_region ? result.plate_region : plateRegion
    const nextNumber = !plateNumber && result.plate_number ? sanitizePlateNumber(result.plate_number) : plateNumber
    if (nextRegion !== plateRegion) setPlateRegion(nextRegion)
    if (nextNumber !== plateNumber) setPlateNumber(nextNumber)
    if (nextRegion !== plateRegion || nextNumber !== plateNumber) applyOwnerAutofill(nextRegion, nextNumber)
    if (!maker && result.maker) setMaker(result.maker)
    if (!model && result.model) setModel(result.model)
    return result
  }

  function toggleType(type) {
    if (readOnly) return
    setViolationTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
    // 無断駐車＝テナントが特定できていない記録がほとんどなので、
    // 空欄のときだけ「（不明）」を先に入れておく（2026-09-28。依頼）。
    // **既に入っている値は上書きしない**——テナントの車が無断駐車するケースが実際にあり
    // （実データでも同一テナント名で無断駐車の記録が複数ある）、消してしまうと情報が失われるため。
    // 外したときも空には戻さない（戻す判断は人に委ねる）
    if (type === 'unrecorded' && !violationTypes.includes(type) && !ownerCompany.trim()) {
      setOwnerCompany(UNKNOWN_OWNER)
    }
  }

  async function handleSave() {
    if (!checkedDate) {
      setError('日付を入力してください')
      return
    }
    // 所有会社・訪問先は必須。不明な場合は「（不明）」と入力する運用のため、
    // 空欄のままでは保存させない（2026-08-19）
    if (!ownerCompany.trim()) {
      setError('所有会社・訪問先を入力してください（不明な場合は「（不明）」と入力）')
      return
    }
    setSaving(true)
    setError('')
    try {
      const updated = await updateParkingViolation(violation.id, {
        checked_at: `${checkedDate}T${checkedTime || '00:00'}:00+09:00`,
        plate_region: plateRegion,
        plate_number: plateNumber,
        maker,
        model,
        owner_company: ownerCompany,
        violations: violationTypes,
        note,
      })
      onSaved(updated)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <>
      {/* 写真の拡大表示（ParkingPhotoPreview）はこのモーダルの外側の兄弟として描画する。
          内側に置くと、拡大表示の背景クリック（閉じる操作）がこのオーバーレイの onClose まで
          伝播し、写真だけ閉じたいのに詳細モーダルごと閉じてしまう */}
      <div className="ui-overlay is-nested" role="dialog" aria-modal="true" onClick={onClose}>
        <div className="ui-modal is-sm" onClick={(e) => e.stopPropagation()}>
        <div className="ui-modal-head">
          {/* 日付は本文の編集可能な入力欄へ移した（下記）ため、タイトルは項目名だけにする
              （2026-08-19。すぐ下に黄色枠の「違反車両」見出しがあるため省略しても分かる） */}
          <h3 className="ui-modal-title">違反車両</h3>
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

          {/* 日付・時刻は「日時」ラベルごと1行に収める（2026-09-28）。下の違反の種類を
              iPhoneで押しやすい大きさに広げた分、その上の縦幅を詰める必要があったため、
              ラベルを入力欄の上ではなく日付の左へ移す構成に変更した（以前は
              「日付」「時刻」をそれぞれラベル付きで2列に並べていた） */}
          <div className="parking-datetime-row">
            <span className="parking-datetime-label">日時</span>
            <input
              type="date"
              className="parking-datetime-date"
              value={checkedDate}
              disabled={readOnly}
              onChange={(e) => setCheckedDate(e.target.value)}
              aria-label="日付"
            />
            <TimeInput
              className="parking-datetime-time"
              value={checkedTime}
              disabled={readOnly}
              onChange={setCheckedTime}
              aria-label="時刻"
            />
          </div>

          <div className="parking-card-photos">
            {photos.map((photo) => (
              <div className="parking-card-photo-wrap" key={photo.id}>
                <button
                  type="button"
                  className="parking-card-photo"
                  onClick={() => setPreview(photo)}
                  aria-label="写真を拡大"
                >
                  {urls[photo.id] ? (
                    <img src={urls[photo.id]} alt="違反車両の写真" />
                  ) : (
                    <span className="photo-loading">読み込み中…</span>
                  )}
                </button>
                {(photo.size > 0 || photo.taken_at) && (
                  <div className="photo-meta">
                    {photo.size > 0 && <span>{formatMB(photo.size)}</span>}
                    {photo.taken_at && <span>{formatDateTime(photo.taken_at)}</span>}
                  </div>
                )}
              </div>
            ))}
            {!readOnly && photos.length < MAX_PHOTOS && (
              <div className="parking-card-photo-wrap">
                <div className="parking-card-photo parking-card-photo-add">
                  <input
                    ref={cameraRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    hidden
                    onChange={(e) => {
                      handleAddPhoto(e.target.files)
                      e.target.value = ''
                    }}
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      handleAddPhoto(e.target.files)
                      e.target.value = ''
                    }}
                  />
                  {isMobile ? (
                    // モバイルは撮影・ライブラリ選択の両方を出す（2026-09-02）。
                    // 一覧側の登録フォーム（ReportParkingViolations.jsx）・残留塩素の
                    // 測定写真ボタンと同じアイコンに揃える
                    <div className="parking-card-photo-add-icons">
                      <button
                        type="button"
                        className="icon-btn-camera"
                        onClick={() => cameraRef.current?.click()}
                        disabled={uploading}
                        aria-label={uploading ? '追加中…' : '撮影して追加'}
                        title={uploading ? '追加中…' : '撮影して追加'}
                      >
                        <IconCamera size={18} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn-folder"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                        aria-label="ライブラリから選ぶ"
                        title="ライブラリから選ぶ"
                      >
                        <IconFolder size={18} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="parking-card-photo-add-btn"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                      aria-label="写真を追加"
                      title="写真を追加"
                    >
                      {uploading ? '…' : '＋'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 見出しは省略し、未入力時はプレースホルダーで示す（2026-08-19） */}
          <div className="report-fields is-halves">
            <div className="report-field">
              <Combobox
                value={plateRegion}
                onChange={changePlateRegion}
                options={options.region}
                placeholder="地域"
                disabled={readOnly}
              />
            </div>
            <label className="report-field">
              <input
                type="text"
                inputMode="numeric"
                value={plateNumber}
                disabled={readOnly}
                onChange={(e) => changePlateNumber(sanitizePlateNumber(e.target.value))}
                placeholder="ナンバー"
                aria-label="ナンバー"
              />
            </label>
          </div>

          <div className="report-fields is-halves">
            <div className="report-field">
              <Combobox
                value={maker}
                onChange={setMaker}
                options={options.maker}
                placeholder="メーカー"
                disabled={readOnly}
              />
            </div>
            <div className="report-field">
              <Combobox
                value={model}
                onChange={setModel}
                options={options.model}
                placeholder="車種"
                disabled={readOnly}
              />
            </div>
          </div>

          <div className="report-field">
            <Combobox
              value={ownerCompany}
              onChange={setOwnerCompany}
              options={options.owner}
              placeholder="所有会社・訪問先"
              disabled={readOnly}
              className={ownerCompany ? '' : 'is-required-empty'}
            />
            {autofill && ownerCompany === autofill.value && (
              <p className="parking-owner-autofill-hint">
                {formatReportDate(jstDateOnly(autofill.checkedAt))}の記録から入力しました（書き換えできます）
              </p>
            )}
          </div>

          <div className="parking-card-violations">
            {Object.entries(VIOLATION_LABELS).map(([key, label]) => (
              <label key={key} className="parking-violation-chip">
                <input
                  type="checkbox"
                  checked={violationTypes.includes(key)}
                  disabled={readOnly}
                  onChange={() => toggleType(key)}
                />
                {label}
              </label>
            ))}
          </div>

          <label className="report-field chlorine-note-field">
            <span>補足</span>
            <textarea
              value={note}
              rows={1}
              disabled={readOnly}
              onChange={(e) => setNote(e.target.value)}
              placeholder="補足"
            />
          </label>
        </div>

        <div className="ui-modal-foot">
          <div className="ui-modal-foot-start">
            {!readOnly && (
              <ConfirmDeleteButton onConfirm={() => onDelete(violation.id)} label="この記録を削除" size={22} />
            )}
          </div>
          <div className="ui-modal-foot-end">
            <button type="button" className="btn-plain" onClick={onClose}>
              {readOnly ? '閉じる' : 'キャンセル'}
            </button>
            {!readOnly && (
              <button type="button" className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? '保存中…' : '保存する'}
              </button>
            )}
          </div>
        </div>
      </div>
      </div>

      {preview && (
        <ParkingPhotoPreview
          photo={preview}
          violation={{ id: violation.id, plate_region: plateRegion, plate_number: plateNumber, maker, model }}
          readOnly={readOnly}
          onClose={() => setPreview(null)}
          onDelete={
            readOnly
              ? undefined
              : async () => {
                  await handleDeletePhoto(preview.id)
                  setPreview(null)
                }
          }
          onRecognize={readOnly ? undefined : () => handleRecognize(preview.id)}
        />
      )}
    </>
  )
}
