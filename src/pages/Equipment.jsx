import { useCallback, useEffect, useMemo, useState } from 'react'
import AppHeader from '../components/AppHeader'
import useNavStateAction from '../lib/useNavStateAction'
import FeatureHeader from '../components/FeatureHeader'
import EquipmentInForm from '../components/EquipmentInForm'
import EquipmentOutForm from '../components/EquipmentOutForm'
import EquipmentChartGrid from '../components/EquipmentChartGrid'
import { IconDocument } from '../components/Icons'
import useEquipmentSlipPdfExport from '../hooks/useEquipmentSlipPdfExport'
import { getCurrentUser } from '../lib/auth'
import { todayJST, jstDateOnly } from '../lib/reports'
import {
  equipmentReasonLabel,
  deleteEquipmentTransaction,
  fetchEquipmentItems,
  fetchEquipmentTransactionsAll,
  formatEquipmentDate,
} from '../lib/equipment'
import './Dashboard.css'
import './Equipment.css'

const PERIODS = [
  { key: '3m', label: '3ヶ月' },
  { key: '1y', label: '1年' },
  { key: 'all', label: '全期間' },
]

// 並べ順「グラフ」の期間（2026-12-28。依頼元の指定で 1年・3年・5年）
const CHART_YEARS = [1, 3, 5]

// 年月順表示（2026-08-26）用のヘルパー。違反車両一覧（ParkingViolations.jsx）と
// 同じ考え方で、JSTの'YYYY-MM'をキーにする
function monthKeyOfTxn(t) {
  return jstDateOnly(t.occurred_at).slice(0, 7)
}
function monthLabelOfTxn(key) {
  const [y, m] = key.split('-')
  return `${y}年${Number(m)}月`
}

// 在庫一覧（備品セクションのホーム画面）。
// 各備品の入出庫明細は行をタップしなくてもその場に展開表示する（2026-08-12〜）。
// 表示期間（3ヶ月/1年/全期間）はこの画面の上部でまとめて切り替える
// （docs/equipment-plan.md 5-1・5-2 を統合。旧・備品履歴画面は EquipmentItemHistory.jsx に残るが、
// この画面からのリンクは廃止した）。
export default function Equipment() {
  const user = getCurrentUser()
  const readOnly = user?.role === 'owner'
  // 備品出庫限定ロール（2026-08-25追加。備品交換を主に行うスタッフ向け）。
  // 「出庫」の新規登録と、当日入力分の「出庫」の修正だけを許可する（過去データの誤修正を
  // 避けるため、入庫・当日以外の出庫の修正・削除は不可）。正はサーバー側（equipment.js）
  const isEquipmentOutStaff = user?.role === 'equipment_out_staff'
  // 「出庫」ボタンを出してよいか（owner以外は誰でも）
  const canRegisterOut = !readOnly
  // 「入庫」ボタン・当日以外／入庫レコードの修正など、フル権限（staff/admin）だけに許すか
  const canFullWrite = !readOnly && !isEquipmentOutStaff

  // このレコードを今の自分が修正してよいか（行のクリック可否・編集モーダル表示の両方で使う）
  function canEditTxn(t) {
    if (canFullWrite) return true
    if (isEquipmentOutStaff) return t.kind === 'out' && jstDateOnly(t.occurred_at) === todayJST()
    return false
  }

  const [period, setPeriod] = useState('3m')
  const [items, setItems] = useState([])
  const [transactionsByItem, setTransactionsByItem] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // 無効品込みは既定でオフ（2026-10-01に一度オンにしたが、2026-11-13の依頼で再びオフへ）
  const [showDisabled, setShowDisabled] = useState(false)
  const [mode, setMode] = useState(null) // null | 'in' | 'out'
  // 並べ順（2026-08-26）。'item'＝備品順（既定・従来どおりカテゴリ→備品ごとの明細表）、
  // 'month'＝年月順（全備品の明細を年月でグルーピングし、直近から日付順に混在表示）
  // 'chart'＝入出庫・在庫グラフ（2026-12-28。EquipmentChartGrid）
  const [listView, setListView] = useState('item')
  const [chartYears, setChartYears] = useState(1)
  // 機能検索の「備品の入出庫・在庫グラフ」から来たらグラフ表示にする（値は 'chart'）。
  // 履歴画面の「＜戻る」からは { view: 'chart', years } で来るので、期間も戻す
  useNavStateAction('equipmentView', (v) => {
    if (v && typeof v === 'object') {
      setListView(v.view || 'chart')
      if ([1, 3, 5].includes(v.years)) setChartYears(v.years)
    } else {
      setListView(v)
    }
  })
  const slipExport = useEquipmentSlipPdfExport()
  // 出庫/入庫フォームをどの備品を選んだ状態で開くか。在庫一覧の行の「出」「入」ボタンから
  // 開いた場合はその備品のid、ヘッダの「出庫」「入庫」ボタンから開いた場合は空欄（2026-08-18）
  const [presetItemId, setPresetItemId] = useState('')
  const [editing, setEditing] = useState(null) // 編集対象の入出庫レコード
  // 機能検索（lib/featureIndex.js）の「備品を出庫」「備品を入庫」から来たらフォームを開く（備品の読み込み後）
  useNavStateAction(
    'equipmentMode',
    (kind) => {
      if ((kind === 'out' && canRegisterOut) || (kind === 'in' && canFullWrite)) openTransactionForm(kind)
    },
    !loading,
  )

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [itemsData, txnData] = await Promise.all([
        fetchEquipmentItems({ includeDisabled: showDisabled }),
        fetchEquipmentTransactionsAll({ period }),
      ])
      setItems(itemsData)
      setTransactionsByItem(txnData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [showDisabled, period])

  useEffect(() => {
    load()
  }, [load])

  const groups = useMemo(() => {
    const map = new Map()
    for (const item of items) {
      const key = item.category_code || ''
      if (!map.has(key)) map.set(key, { name: item.category_name || '（カテゴリ未設定）', rows: [] })
      map.get(key).rows.push(item)
    }
    return [...map.values()]
  }, [items])

  // 年月順表示（2026-08-26）。表示中の備品（無効品込みトグルに従う）に限定し、
  // 全備品の明細を1本のリストへ展開してから年月でグルーピングする
  const itemsById = useMemo(() => new Map(items.map((it) => [it.id, it])), [items])

  const flatTransactions = useMemo(() => {
    const list = []
    for (const [itemId, txns] of Object.entries(transactionsByItem)) {
      const item = itemsById.get(itemId)
      if (!item) continue // 無効品込みがオフのときは非表示の備品と揃える
      for (const t of txns) list.push({ ...t, item })
    }
    return list
  }, [transactionsByItem, itemsById])

  const monthGroups = useMemo(() => {
    const map = new Map()
    for (const t of flatTransactions) {
      const k = monthKeyOfTxn(t)
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(t)
    }
    const entries = [...map.entries()]
    entries.sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0)) // 新しい年月が先
    for (const [, rows] of entries) {
      rows.sort((a, b) => {
        const diff = new Date(b.occurred_at) - new Date(a.occurred_at)
        if (diff !== 0) return diff
        return (b.txn_no || 0) - (a.txn_no || 0) // 同日は登録が新しい順
      })
    }
    return entries
  }, [flatTransactions])

  // 修理伝票PDF出力（2026-08-26）。年月グループのバナーから、その月のテナント設置分
  // （reason==='tenant'）だけを抽出して渡す
  function handleSlipOutput(monthKey, rows) {
    const tenantRows = rows.filter((t) => t.reason === 'tenant')
    if (tenantRows.length === 0) return
    const records = tenantRows.map((t) => ({
      id: t.id,
      occurredAt: t.occurred_at,
      floor: t.floor,
      tenantName: t.tenant_name,
      productCode: t.item.product_code || t.item.short_name || t.item.name,
      quantity: t.quantity,
      staffName: t.staff_name,
      hasSignature: Boolean(t.signature_key),
      freeExchange: Boolean(t.free_exchange),
    }))
    slipExport.download(records, monthLabelOfTxn(monthKey))
  }

  // ヘッダの「出庫」「入庫」ボタン（備品は空欄）と、在庫一覧の行の「出」「入」ボタン
  // （備品はその行のものをあらかじめ選択）の両方から使う（2026-08-18）
  function openTransactionForm(kind, itemId = '') {
    setPresetItemId(itemId)
    setMode(kind)
  }

  function closeTransactionForm() {
    setMode(null)
    setPresetItemId('')
  }

  function handleModalSaved() {
    closeTransactionForm()
    setEditing(null)
    load()
  }

  async function handleDelete(id) {
    setEditing(null)
    try {
      await deleteEquipmentTransaction(id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="ui-page">
      <AppHeader />
      <div className="ui-container is-narrow app-scroll">
        {/* 機能ヘッダ。機能名「備品」はアプリヘッダのタイトルが示すのでここには置かない。
            表示期間・絞り込み・入出庫の操作を全て filters 側にまとめ、モバイルでも
            1行に収まるようにする（2026-08-13。actions 側は狭幅で2行目に分かれる仕様の
            ため使わない）。表示期間はセグメント切替からドロップダウンに変更して幅を節約 */}
        <FeatureHeader
          filters={
            <>
              {/* 並べ順（2026-08-26）。備品順＝従来の「カテゴリ→備品ごとの明細表」、
                  年月順＝全備品の明細を年月でグルーピングし直近から日付順に混在表示 */}
              {/* 並べ順ボタンの真下に修理伝票の注釈を置くため縦に積む（2026-11-13の依頼） */}
              <div className="equipment-view-group">
              <div className="ui-segmented" role="group" aria-label="並べ順">
                <button
                  type="button"
                  className={`ui-segmented-btn${listView === 'item' ? ' is-active' : ''}`}
                  aria-pressed={listView === 'item'}
                  onClick={() => setListView('item')}
                >
                  備品順
                </button>
                <button
                  type="button"
                  className={`ui-segmented-btn${listView === 'month' ? ' is-active' : ''}`}
                  aria-pressed={listView === 'month'}
                  onClick={() => setListView('month')}
                >
                  年月順
                </button>
                <button
                  type="button"
                  className={`ui-segmented-btn${listView === 'chart' ? ' is-active' : ''}`}
                  aria-pressed={listView === 'chart'}
                  onClick={() => setListView('chart')}
                >
                  グラフ
                </button>
              </div>
              {/* 修理伝票（テナント設置分）は年月順表示からしか出力できないため、
                  備品順を見ている人にも気付けるよう注釈を添える（2026-09-02。
                  PC幅限定。モバイル・タブレット幅はヘッダ行を1行に収める都合で省く。
                  2026-11-13: 「無効品込み」の右から並べ順ボタンの下へ移動） */}
              <span className="equipment-slip-hint">
                修理伝票を出力する場合は「年月順」表示にして下さい
              </span>
              </div>
              {/* グラフ表示のときは明細の期間の代わりにグラフの期間（1年・3年・5年）を出す */}
              {listView === 'chart' ? (
                <select
                  className="equipment-period-select"
                  value={chartYears}
                  onChange={(e) => setChartYears(Number(e.target.value))}
                  aria-label="グラフの期間"
                >
                  {CHART_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  className="equipment-period-select"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  aria-label="明細の表示期間"
                >
                  {PERIODS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>
              )}
              {/* 絞り込みは機能ヘッダの左側にまとめる（2026-08-12。以前は一覧の下端にあり、
                  スクロールしないと見つからなかった）。文言は2026-08-13に「無効品込み」へ短縮 */}
              <label className="equipment-toggle-disabled">
                <input
                  type="checkbox"
                  checked={showDisabled}
                  onChange={(e) => setShowDisabled(e.target.checked)}
                />
                無効品込み
              </label>
              {/* 出庫・入庫はどちらも同格の主要操作（docs/ui-standard.md 3章の例外）。
                  表示期間・絞り込みと同じ行に収めるため、左右パディングを詰めた
                  専用クラスにしている（2026-08-13。標準の .btn-primary のままだと
                  iPhone幅で「入庫」だけ2行目に折り返していた）。
                  備品出庫限定ロール（2026-08-25追加）は「出庫」だけを見せる。
                  2026-09-02: 他の絞り込みと視覚的に混ざらないよう、行の右端へ寄せる */}
              <div className="equipment-header-actions">
                {canRegisterOut && (
                  <button
                    type="button"
                    className="btn-primary equipment-header-btn"
                    onClick={() => openTransactionForm('out')}
                  >
                    出庫
                  </button>
                )}
                {canFullWrite && (
                  <button
                    type="button"
                    className="btn-primary equipment-header-btn"
                    onClick={() => openTransactionForm('in')}
                  >
                    入庫
                  </button>
                )}
              </div>
            </>
          }
        />

        {error && (
          <p className="dashboard-error dashboard-banner" role="alert">
            {error}
          </p>
        )}

        {slipExport.error && (
          <p className="dashboard-error dashboard-banner" role="alert">
            {slipExport.error}
          </p>
        )}

        {loading ? (
          <p className="dashboard-loading">読み込み中…</p>
        ) : listView === 'chart' ? (
          <EquipmentChartGrid items={items} years={chartYears} />
        ) : listView === 'month' ? (
          monthGroups.length === 0 ? (
            <p className="ui-empty">この期間の入出庫記録はありません。</p>
          ) : (
            <div className="equipment-month-groups">
              {monthGroups.map(([mk, rows]) => {
                const tenantCount = rows.filter((t) => t.reason === 'tenant').length
                return (
                  <section className="equipment-month-group" key={mk}>
                    <h3 className="equipment-month-head">
                      {monthLabelOfTxn(mk)}
                      <span className="equipment-month-head-count">{rows.length}件</span>
                      {/* テナント設置分（reason==='tenant'）が無い月は押しても意味が
                          無いため無効化する（2026-08-26） */}
                      <button
                        type="button"
                        className="btn-plain equipment-slip-btn"
                        onClick={() => handleSlipOutput(mk, rows)}
                        disabled={tenantCount === 0 || slipExport.busy}
                        title={tenantCount === 0 ? 'この月にテナント設置分の記録がありません' : '修理伝票PDFを作成'}
                      >
                        <IconDocument size={16} />
                        伝票出力
                      </button>
                    </h3>
                    <div className="ui-table-wrap">
                      <table className="ui-table equipment-txn-table">
                        <thead>
                          <tr>
                            <th>日付</th>
                            <th>備品</th>
                            <th>階</th>
                            <th className="equipment-txn-loc">設置先</th>
                            <th className="is-numeric">出庫</th>
                            <th className="is-numeric">入庫</th>
                            <th>理由</th>
                            <th>担当</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((t) => {
                            const editable = canEditTxn(t)
                            return (
                              <tr
                                key={t.id}
                                className={editable ? 'equipment-history-row' : ''}
                                onClick={editable ? () => setEditing(t) : undefined}
                              >
                                <td>{formatEquipmentDate(t.occurred_at)}</td>
                                <td>{t.item.short_name || t.item.name}</td>
                                <td>{t.floor ? `${t.floor}F` : ''}</td>
                                <td className="equipment-txn-loc" title={t.tenant_short_name || t.location || ''}>
                                  {t.tenant_short_name || t.location || ''}
                                </td>
                                <td className="is-numeric equipment-history-out">
                                  {t.kind === 'out' ? t.quantity : ''}
                                </td>
                                <td className="is-numeric equipment-history-in">
                                  {t.kind === 'in' ? t.quantity : ''}
                                </td>
                                <td>{equipmentReasonLabel(t)}</td>
                                <td>{t.staff_name || ''}</td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )
              })}
            </div>
          )
        ) : groups.length === 0 ? (
          <p className="ui-empty">備品が登録されていません。</p>
        ) : (
          <div className="equipment-stock-list">
            {groups.map((g) => (
              <section className="equipment-stock-group" key={g.name}>
                <h3 className="equipment-stock-group-head">{g.name}</h3>
                <ul className="equipment-stock-rows">
                  {g.rows.map((item) => {
                    const warn =
                      item.track_stock &&
                      item.warn_qty != null &&
                      item.stock_qty != null &&
                      item.stock_qty <= item.warn_qty
                    const txns = transactionsByItem[item.id] || []
                    return (
                      <li key={item.id} className="equipment-stock-item">
                        <div className="equipment-stock-row is-static">
                          <span className="equipment-stock-name">
                            {item.short_name || item.name}
                            {item.disabled && <span className="ui-badge">無効</span>}
                          </span>
                          {/* 在庫数の左の「出庫」「入庫」。この備品をあらかじめ選んだ状態で
                              出庫・入庫フォームを開く（2026-08-18。ヘッダのボタンは備品が空欄のまま。
                              当初「出」「入」の1文字に省略していたが、iPhoneでも幅に余裕があり
                              押しやすさを優先してフル表記に戻した） */}
                          {(canRegisterOut || canFullWrite) && (
                            <span className="equipment-stock-row-actions">
                              {canRegisterOut && (
                                <button
                                  type="button"
                                  className="equipment-stock-action-btn"
                                  onClick={() => openTransactionForm('out', item.id)}
                                  aria-label={`${item.short_name || item.name}を出庫`}
                                >
                                  出庫
                                </button>
                              )}
                              {canFullWrite && (
                                <button
                                  type="button"
                                  className="equipment-stock-action-btn"
                                  onClick={() => openTransactionForm('in', item.id)}
                                  aria-label={`${item.short_name || item.name}を入庫`}
                                >
                                  入庫
                                </button>
                              )}
                            </span>
                          )}
                          {item.track_stock ? (
                            <span className={`equipment-stock-qty${warn ? ' is-danger' : ''}`}>
                              残 {item.stock_qty}
                            </span>
                          ) : (
                            <span className="equipment-stock-qty is-muted">—</span>
                          )}
                          {warn && <span className="ui-badge is-danger">発注依頼してください</span>}
                        </div>
                        <div className="equipment-stock-detail">
                          {txns.length === 0 ? (
                            <p className="ui-empty">この期間の入出庫記録はありません。</p>
                          ) : (
                            <div className="ui-table-wrap">
                              <table className="ui-table equipment-txn-table">
                                <thead>
                                  <tr>
                                    <th>日付</th>
                                    <th>階</th>
                                    <th className="equipment-txn-loc">設置先</th>
                                    <th className="is-numeric">出庫</th>
                                    <th className="is-numeric">入庫</th>
                                    <th className="is-numeric">残</th>
                                    <th>理由</th>
                                    <th>担当</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {txns.map((t) => {
                                    const editable = canEditTxn(t)
                                    return (
                                    <tr
                                      key={t.id}
                                      className={editable ? 'equipment-history-row' : ''}
                                      onClick={editable ? () => setEditing(t) : undefined}
                                    >
                                      <td>{formatEquipmentDate(t.occurred_at)}</td>
                                      <td>{t.floor ? `${t.floor}F` : ''}</td>
                                      <td className="equipment-txn-loc" title={t.tenant_short_name || t.location || ''}>
                                        {t.tenant_short_name || t.location || ''}
                                      </td>
                                      <td className="is-numeric equipment-history-out">
                                        {t.kind === 'out' ? t.quantity : ''}
                                      </td>
                                      <td className="is-numeric equipment-history-in">
                                        {t.kind === 'in' ? t.quantity : ''}
                                      </td>
                                      <td className="is-numeric">{t.balance}</td>
                                      <td>{equipmentReasonLabel(t)}</td>
                                      <td>{t.staff_name || ''}</td>
                                    </tr>
                                    )
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}

      </div>

      {mode === 'in' && (
        <EquipmentInForm
          items={items}
          defaultItemId={presetItemId}
          onClose={closeTransactionForm}
          onSaved={handleModalSaved}
        />
      )}
      {mode === 'out' && (
        <EquipmentOutForm
          items={items}
          defaultItemId={presetItemId}
          dateLocked={isEquipmentOutStaff}
          onClose={closeTransactionForm}
          onSaved={handleModalSaved}
        />
      )}

      {editing &&
        canEditTxn(editing) &&
        (editing.kind === 'in' ? (
          <EquipmentInForm
            items={items}
            existing={editing}
            onClose={() => setEditing(null)}
            onSaved={handleModalSaved}
            onDelete={handleDelete}
          />
        ) : (
          <EquipmentOutForm
            items={items}
            existing={editing}
            dateLocked={isEquipmentOutStaff}
            canDelete={!isEquipmentOutStaff}
            canEditSigned={isEquipmentOutStaff}
            onClose={() => setEditing(null)}
            onSaved={handleModalSaved}
            onDelete={handleDelete}
          />
        ))}

      {/* 修理伝票PDF（2026-08-26）。sheetsPortal は画面外の紙様式シート（PDF作成中だけ描画）、
          previewModal はアプリ内プレビュー、busyOverlay は作成中の全画面ブロック */}
      {slipExport.sheetsPortal}
      {slipExport.previewModal}
      {slipExport.busyOverlay}
    </div>
  )
}
