import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AboutModal from './AboutModal'
import SecureShareListModal from './SecureShareListModal'
import FeatureSearch from './FeatureSearch'
import { markSkipLaunchPortal } from '../lib/launch'
import {
  IconBox,
  IconBuildingWrench,
  IconCar,
  IconClipboard,
  IconDroplet,
  IconGauge,
  IconKanban,
  IconRecycle,
  IconScale,
} from './Icons'
import { getCurrentUser, logout, isLimitedRole } from '../lib/auth'
import { reloadApp } from '../pwa/reloadApp'
import { formatBuildTime } from '../lib/version'
import { formatDateTime } from '../lib/format'
import { runFetch } from '../lib/api'
import { isPushSupported, getPushStatus, enablePush, disablePush } from '../lib/push'
import useStickyHeightVar from '../lib/useStickyHeightVar'

// アプリヘッダ（画面構成の1層目）。全画面で共通。
//
//   左: アプリアイコン（ロゴ）＋ いま開いている機能名（タイトル）
//   右: ログインユーザー名（広い画面のみ）＋ ハンバーガーメニュー
//
// 2026-08-12 の画面構成見直しで「栄和　タスク管理システム」の文字表示をやめ、その幅を
// セクション切替（タスク／日報／備品）に回していたが、**同日さらに切替そのものを廃止し、
// 機能名を大きく表示するタイトルに置き換えた**。機能の選択はダッシュボード（/portal）に
// 一本化したため、ヘッダーに選択ボタンを常駐させる必要がなくなったのが理由。
// 機能間の移動はロゴ（＝ダッシュボードへ戻る）とメニュー先頭の「ダッシュボード」から行う。
//
// ロゴの役割（設計書 4-3）:
//   - 各機能画面 … タップでダッシュボード（ポータル）へ移動
//   - ダッシュボード … タップでアプリの更新・再表示（従来の最新化と同じ挙動）

// パス → 機能名。ダッシュボードのカード・リンクの名前と対応させる。
// 上から順に判定するので、より深いパスを先に置くこと。exact を付けたものだけ完全一致で見る
// （/equipment/items は「備品マスタ」だが、/equipment/items/:itemNo は個別備品の履歴なので
//  前方一致にすると誤って「備品マスタ」と表示されてしまうため）。
const FEATURE_TITLES = [
  { path: '/portal', title: 'ダッシュボード' },
  { path: '/logs', title: '処理ログ' },
  { path: '/archive', title: 'アーカイブ' },
  { path: '/usage', title: '従量課金事項' },
  { path: '/settings', title: '設定' },
  { path: '/reports/templates', title: '作業定型文' },
  { path: '/documents', title: '雛形ファイル' },
  { path: '/contacts', title: '連絡帳' },
  { path: '/manuals', title: '業務マニュアル' },
  { path: '/lost-items', title: '落とし物・忘れ物' },
  { path: '/tenant-mail', title: 'メール送付管理' },
  { path: '/meter/masters', title: '検針マスタ', exact: true },
  { path: '/meter', title: '検針' },
  { path: '/reminders', title: 'リマインダー' },
  { path: '/bilmen/masters', title: '作業マスタ', exact: true },
  { path: '/bilmen', title: 'ビルメンテナンス管理' },
  { path: '/reports/inspections', title: '自主検査表' },
  { path: '/reports/parking', title: '違反車両' },
  { path: '/reports/chlorine', title: '残留塩素等検査' },
  { path: '/waste', title: '廃棄物実測値管理' },
  { path: '/paper', title: '古紙回収' },
  { path: '/equipment/items', title: '備品マスタ', exact: true },
  { path: '/equipment/tenants', title: 'テナントマスタ', exact: true },
  { path: '/equipment', title: '備品' },
  { path: '/reports', title: '日報' },
  { path: '/', title: 'タスク' },
]

// PC幅だけ表示するショートカットメニュー（2026-08-24）。タイトルの中央あたりに置き、
// 各機能へ直接ジャンプできるようにする（モバイルはハンバーガーメニューのみのまま）。
// タスク（カンバン）は owner（小泉産業様）・備品出庫限定ロールには見せない
// （RequireStaffガードで結局 /reports へ送り返されるだけのため。App.jsx参照）
// 2026-10-27: 検針・廃棄物・古紙回収を残留塩素の右に追加（依頼。項目数は10に）。検針は社員のみ
// （RequireStaff）、廃棄物・古紙回収は owner も閲覧できるので staffOnly にしない。
// 2026-09-02: ビルメン（ビルメンテナンス管理）を日報の右隣に追加し、代わりに連絡帳を
// この並びから外してハンバーガーの共通メニュー（第3領域）へ移した（項目数は7のまま。
// docs/bilmen-plan.md 5-0・13-11）。ビルメンは owner も閲覧できるので staffOnly にしない
// 2026-10-27: デザインを「アイコン＋文字」（6案から案C）に変更。アイコンはダッシュボードのタイルと同じもの
// 2026-12-23: 雛形ファイルをこの並びから外し（依頼。入口はダッシュボードの「その他機能」と機能検索）、
// 最後（古紙回収の右）に機能検索（FeatureSearch）を置いた
const NAV_ITEMS = [
  { path: '/', label: 'タスク', Icon: IconKanban, exact: true, staffOnly: true },
  { path: '/reports', label: '日報', Icon: IconClipboard, exact: true },
  { path: '/bilmen', label: 'ビルメン', Icon: IconBuildingWrench },
  { path: '/equipment', label: '備品', Icon: IconBox },
  { path: '/reports/parking', label: '違反車両', Icon: IconCar },
  { path: '/reports/chlorine', label: '残留塩素', Icon: IconDroplet },
  { path: '/meter', label: '検針', Icon: IconGauge, staffOnly: true },
  { path: '/waste', label: '廃棄物', Icon: IconScale },
  { path: '/paper', label: '古紙回収', Icon: IconRecycle },
]

function isNavItemActive(item, pathname) {
  return item.exact ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`)
}

function featureTitleFor(pathname) {
  const hit = FEATURE_TITLES.find(({ path, exact }) =>
    exact ? pathname === path : pathname === path || pathname.startsWith(`${path}/`),
  )
  // 未知のパス（今後ルートを足してここへの追記を忘れた場合）はタイトル無しで描画する。
  // 誤った機能名を出すより空のほうが安全なので、ここでは既定値を当てない
  return hit?.title ?? ''
}

// lastFetchAt: メール取得パイプラインの最終取得日時（'今すぐ取得'の結果）。
// タスク画面（Dashboard.jsx＝カンバン）だけがこの値を持つため、渡さない画面では
// 何も表示しない（2026-08-13。以前はカンバンの機能ヘッダ右側に置いていたが、
// 「今すぐ取得」ボタンと同じくハンバーガーメニューの近くにまとめてほしいとの依頼で移設）
//
// onContactSync/contactSyncBusy・onInspectionDownload/inspectionDownloadBusy（2026-09-01）:
// それぞれ連絡帳（Contacts.jsx）・日報一覧（ReportList.jsx）だけが持つ操作を、モバイル幅で
// ハンバーガーメニューの業務メニューへ出すために渡す（.app-menu-mobile-only。狭幅でヘッダ行を
// 1行に収めるため、該当のヘッダーボタン自体はモバイル幅では非表示にしている）。
// 渡さない画面ではボタン自体を出さない
export default function AppHeader({
  lastFetchAt,
  onContactSync,
  contactSyncBusy,
  onInspectionDownload,
  inspectionDownloadBusy,
} = {}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [shareListOpen, setShareListOpen] = useState(false)
  const [fetching, setFetching] = useState(false)
  // 'unsupported' | 'denied' | 'subscribed' | 'unsubscribed' | 'loading'
  const [pushStatus, setPushStatus] = useState('loading')
  const menuRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const user = getCurrentUser()
  // 各画面で2段目・3段目のヘッダーを重ねてスタック固定できるよう、実際の高さを
  // CSS変数 --app-header-h として反映する（詳しくは useStickyHeightVar.js）
  const headerRef = useStickyHeightVar('--app-header-h')

  useEffect(() => {
    if (!isPushSupported()) {
      setPushStatus('unsupported')
      return
    }
    getPushStatus().then(setPushStatus)
  }, [])

  // 通知のオン/オフを切り替える（新しいタスクが自動登録された際のWeb Push通知）。
  async function handleTogglePush() {
    if (pushStatus === 'subscribed') {
      try {
        await disablePush()
        setPushStatus('unsubscribed')
      } catch (err) {
        window.alert(`通知の解除に失敗しました: ${err.message}`)
      }
      return
    }
    try {
      await enablePush()
      setPushStatus('subscribed')
    } catch (err) {
      setPushStatus(await getPushStatus())
      window.alert(`通知を有効にできませんでした: ${err.message}`)
    }
  }

  // メニューを開いている間は、外側クリック / Escape で閉じる
  useEffect(() => {
    if (!menuOpen) return
    function onPointerDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  function goTo(path) {
    setMenuOpen(false)
    navigate(path)
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  // メニューの「今すぐ取得」。どの画面からでも実行できるようにするため、
  // 完了後は画面を再読み込みしてカンバンへ戻り、最新の取得結果を反映する
  // （個別画面のstateに依存しないよう、あえてフルリロードにしている）。
  async function handleRunFetch() {
    if (fetching) return
    setFetching(true)
    try {
      await runFetch()
    } catch (err) {
      window.alert(`メール取得に失敗しました: ${err.message}`)
    } finally {
      setMenuOpen(false)
      // 起動時のダッシュボードへの振り替え（App.jsx の DefaultRoute）をこの再読み込みでは行わない
      markSkipLaunchPortal()
      window.location.assign('/')
    }
  }

  // 現在どのセクションを見ているか。'portal' | 'documents' | 'contacts' | 'tasks' | 'reports' | 'equipment'
  // （2026-08-04。日報機能の追加に伴う切替。2026-08-12、備品管理とダッシュボードが増えた。
  // 2026-08-30、雛形ファイルを独立したセクションとして切り出し。2026-08-31、連絡帳も同様に
  // 切り出し。それまでは他のどのプレフィックスにも当たらず'tasks'扱いになっていたため、
  // ハンバーガーメニューの「業務別メニュー」がタスク向けの内容になってしまっていた）。
  // 各セクションのパスは /reports・/equipment 配下にまとめている。window.location ではなく
  // useLocation を使い、クライアント側遷移でも確実に再評価されるようにする。
  const section = location.pathname.startsWith('/portal')
    ? 'portal'
    : location.pathname.startsWith('/documents')
      ? 'documents'
      : location.pathname.startsWith('/contacts')
        ? 'contacts'
        : location.pathname.startsWith('/bilmen')
          ? 'bilmen'
          : location.pathname.startsWith('/equipment')
            ? 'equipment'
            : location.pathname.startsWith('/reports')
              ? 'reports'
              : 'tasks'
  const inPortal = section === 'portal'
  // owner（小泉産業様）・備品出庫限定ロール（2026-08-25追加）は日報・備品等の閲覧のみ
  // （備品出庫限定ロールは備品の出庫だけ書き込み可）。どちらもタスク管理のメニューは出さない
  const isOwner = isLimitedRole(user)
  // ヘッダーに大きく出す機能名（2026-08-12。従来のセクション切替の置き換え）
  const featureTitle = featureTitleFor(location.pathname)
  // ハンバーガーメニュー「トップ」領域（下記）で使う、権限で絞り込んだ業務一覧
  const visibleNavItems = NAV_ITEMS.filter((item) => !item.staffOnly || !isOwner)

  // ハンバーガーメニュー「業務別メニュー」（2026-08-30に領域を整理）。表示中の業務に
  // 応じて内容が変わり、ダッシュボード・雛形ファイル画面ではそもそも出さない
  // （トップ領域の業務ナビ・共通メニューだけで用が足りるため）。
  // 連絡帳・日報は2026-09-01に追加。どちらもモバイル幅でヘッダ行を1行に収めるため、
  // 該当画面のヘッダーボタンをハンバーガーへ移した分だけをここに出す
  // （.app-menu-mobile-only。PC幅では元のヘッダーボタン側に残っているのでここでは隠す）
  let businessMenuItems = null
  if (section === 'tasks') {
    businessMenuItems = (
      <>
        <button onClick={handleRunFetch} disabled={fetching}>
          {fetching ? '取得中…' : '今すぐ取得'}
        </button>
        <button onClick={() => goTo('/archive')}>アーカイブタスク</button>
        <button className="btn-settings" onClick={() => goTo('/settings')}>
          タスク設定
        </button>
        <button
          onClick={() => {
            setMenuOpen(false)
            setAboutOpen(true)
          }}
        >
          「タスク」の仕組み
        </button>
      </>
    )
  } else if (section === 'reports' && !isOwner) {
    businessMenuItems = (
      <>
        {/* 自主検査表のPDF出力（2026-09-01、日報一覧のヘッダから移設。モバイル幅限定） */}
        {onInspectionDownload && (
          <button
            className="app-menu-mobile-only"
            onClick={() => {
              setMenuOpen(false)
              onInspectionDownload()
            }}
            disabled={inspectionDownloadBusy}
          >
            {inspectionDownloadBusy ? '作成中…' : '自主検査表を出力'}
          </button>
        )}
        {/* 定型文の設定（旧・日報一覧ツールバーの歯車ボタン。2026-08-10に移設） */}
        <button onClick={() => goTo('/reports/templates')}>作業定型文の設定</button>
      </>
    )
  } else if (section === 'contacts') {
    // 連絡帳を自動作成（2026-09-01、連絡帳のヘッダから移設。モバイル幅限定。
    // PC幅では引き続きヘッダーのボタンから実行できる）
    businessMenuItems = onContactSync ? (
      <button
        className="app-menu-mobile-only"
        onClick={() => {
          setMenuOpen(false)
          onContactSync()
        }}
        disabled={contactSyncBusy}
      >
        {contactSyncBusy ? '作成中…' : '連絡帳を自動作成'}
      </button>
    ) : null
  } else if (section === 'bilmen') {
    // ビルメンセクション（2026-09-02〜）。owner には閲覧できるものだけを出す
    // （メール設定は「外部に出る操作」の一部のため社員のみ。docs/bilmen-plan.md 5-0・10章・13-14）
    businessMenuItems = (
      <>
        <button onClick={() => goTo('/bilmen')}>メンテナンス予定</button>
        <button onClick={() => goTo('/bilmen/masters')}>作業マスタ</button>
        {/* メール設定は2026-10-29に「テナントへのメール」（/tenant-mail）へ合流 */}
        {!isOwner && <button onClick={() => goTo('/tenant-mail')}>メール送付管理</button>}
      </>
    )
  } else if (section === 'equipment') {
    // 備品セクション（2026-08-12〜）。owner には閲覧できるものだけを出す
    // （マスタ編集は出さない。docs/equipment-plan.md 5-0）
    businessMenuItems = (
      <>
        <button onClick={() => goTo('/equipment')}>在庫一覧</button>
        {!isOwner && <button onClick={() => goTo('/equipment/items')}>備品マスタ</button>}
        {!isOwner && <button onClick={() => goTo('/equipment/tenants')}>テナントマスタ</button>}
      </>
    )
  }

  // 共有リンクの一覧（安全なリンクで共有の状態・記録。2026-10-29 にテナントマスタ・検針マスタの機能ボタンから移した）。
  // 共有する PDF はテナントの基本情報を含むので、社員だけ・その2画面だけに出す
  const showShareList = !isOwner && ['/equipment/tenants', '/meter/masters'].includes(location.pathname)

  // ロゴは「ダッシュボードへ戻る」ボタン。ダッシュボードにいるときだけ最新化を担う
  function handleLogoClick() {
    if (inPortal) {
      reloadApp({ to: '/portal' })
      return
    }
    navigate('/portal')
  }

  return (
    <>
      <header className="app-header" ref={headerRef}>
        <div className="app-header-left">
          <button
            type="button"
            className="app-logo-button"
            onClick={handleLogoClick}
            aria-label={inPortal ? '最新の状態に更新' : 'ダッシュボードへ移動'}
            title={inPortal ? 'タップで最新の状態に更新' : 'ダッシュボードへ移動'}
            style={{ touchAction: 'manipulation' }}
          >
            <img className="app-logo" src="/logo.svg" alt="栄和ロゴ" />
          </button>
          {featureTitle && <h1 className="app-header-title">{featureTitle}</h1>}
        </div>
        <nav className="app-header-nav" aria-label="機能メニュー">
          {visibleNavItems.map((item) => (
            <button
              key={item.path}
              type="button"
              className={`app-header-nav-btn${isNavItemActive(item, location.pathname) ? ' is-active' : ''}`}
              aria-current={isNavItemActive(item, location.pathname) ? 'page' : undefined}
              onClick={() => navigate(item.path)}
            >
              <item.Icon size={22} className="app-header-nav-icon" />
              <span>{item.label}</span>
            </button>
          ))}
          {/* 機能検索（2026-12-23）。業務メニューの最後、古紙回収の右（依頼） */}
          <FeatureSearch isLimited={isOwner} variant="nav" />
        </nav>
        <div className="app-header-right">
          {/* 最終取得はユーザー名の左側に置く（2026-08-13。以前はユーザー名とメニューの
              間だったが「ユーザー名の左側に」との依頼で並び順を変更）。モバイルでも常に
              見えるようにする（ユーザー名は狭幅で隠れるが、こちらは隠さない） */}
          {lastFetchAt && (
            <span className="app-header-lastfetch">{formatDateTime(lastFetchAt)} 取得</span>
          )}
          {user?.display_name && <span className="app-header-user">{user.display_name} さん</span>}
          {/* 機能検索（2026-12-23）: 業務メニューを隠す幅（1099px 以下）だけ、ハンバーガーのすぐ左に虫眼鏡を出す
              （PC 幅は業務メニューの最後の「検索」。Ctrl+K はこちらが受け持つ） */}
          <FeatureSearch isLimited={isOwner} variant="icon" shortcut />
          <div className="app-menu" ref={menuRef}>
            <button
              type="button"
              className="app-menu-toggle"
              aria-label="メニュー"
              aria-haspopup="true"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className="app-menu-icon" aria-hidden="true"></span>
            </button>
            <div className={`app-menu-panel${menuOpen ? ' is-open' : ''}`}>
              {/* 領域1: トップ（2026-08-30整理・2026-09-02にユーザー名/ダッシュボードを削除。
                  iPhone等の狭幅でのみ表示）。PC幅は常時見えるヘッダー中央の業務メニュー
                  （NAV_ITEMS）とユーザー名表示が既にあるためここには出さない
                  （.app-menu-top のCSSで幅により出し分ける）。
                  各業務（タスク／日報／…／雛形ファイル／連絡帳）への直接ジャンプをまとめる。
                  ダッシュボード（Portal）画面自体はこの一覧と同じ内容をタイルで既に
                  見せているため、そこにいる間は丸ごと出さない */}
              {!inPortal && visibleNavItems.length > 0 && (
                <>
                  <div className="app-menu-top">
                    {visibleNavItems.map((item) => (
                      <button key={item.path} onClick={() => goTo(item.path)}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <div className="app-menu-divider app-menu-top-divider" role="separator" />
                </>
              )}

              {/* 領域2: 業務別メニュー（表示中の業務に応じて内容が変わる。上でsectionごとに
                  組み立てたbusinessMenuItemsをそのまま出す。ダッシュボード・雛形ファイル
                  画面では出す内容が無いため区切り線ごと省く） */}
              {showShareList && (
                <>
                  <button
                    onClick={() => {
                      setMenuOpen(false)
                      setShareListOpen(true)
                    }}
                  >
                    共有リンクの一覧
                  </button>
                  <div className="app-menu-divider" role="separator" />
                </>
              )}
              {businessMenuItems && (
                <>
                  {businessMenuItems}
                  <div className="app-menu-divider" role="separator" />
                </>
              )}

              {/* 領域3: 共通メニュー（全画面で共通。2026-08-30にここへ集約） */}
              {/* 連絡帳はヘッダーの業務メニュー（NAV_ITEMS）からここへ移した（2026-09-02。
                  ビルメンを業務メニューに入れる代わり。全画面から1タップで開けるよう、
                  業務別メニューではなく共通領域に置く。docs/bilmen-plan.md 5-0） */}
              {!isOwner && <button onClick={() => goTo('/contacts')}>連絡帳</button>}
              {/* 業務マニュアル（2026-10-13）: 日常業務の手引書。いつでも参照できるよう連絡帳と並べて共通領域に置く */}
              {!isOwner && <button onClick={() => goTo('/manuals')}>業務マニュアル</button>}
              {/* 落とし物・忘れ物（2026-12-23）: ダッシュボードの「その他機能」と同じく業務マニュアルの下に置く */}
              {!isOwner && <button onClick={() => goTo('/lost-items')}>落とし物・忘れ物</button>}
              {/* 検針は2026-10-27に業務メニュー（NAV_ITEMS）へ移した（依頼）。ここから削除 */}
              {/* リマインダー（2026-09-07）: 従量課金事項・処理ログと同じくシステム運用上の
                  管理機能のため、全画面から1タップで開ける共通領域に置く */}
              {!isOwner && <button onClick={() => goTo('/reminders')}>リマインダー</button>}
              {/* 廃棄物実測値管理は2026-09-04にこの共通メニューから削除した（依頼）。
                  入口はダッシュボードの廃棄物カード。画面・ルート自体は残置している */}
              {!isOwner && <button onClick={() => goTo('/usage')}>従量課金事項</button>}
              {!isOwner && <button onClick={() => goTo('/logs')}>処理ログ</button>}
              {pushStatus !== 'unsupported' && (
                <button
                  onClick={handleTogglePush}
                  disabled={pushStatus === 'loading' || pushStatus === 'denied'}
                  title={
                    pushStatus === 'denied'
                      ? 'ブラウザの設定で通知がブロックされています'
                      : undefined
                  }
                >
                  {pushStatus === 'subscribed' && '🔔 通知をオフに'}
                  {pushStatus === 'unsubscribed' && '通知をオンにする'}
                  {pushStatus === 'denied' && '通知がブロックされています'}
                  {pushStatus === 'loading' && '通知'}
                </button>
              )}
              <button className="btn-logout" onClick={handleLogout}>ログアウト</button>
              {/* ビルド時刻。ヘッダーからここへ移した（2026-08-12）。端末が最新の
                  デプロイを取得できているかの確認用で、常時見えている必要はない */}
              <p className="app-menu-version">ver.{formatBuildTime()}</p>
            </div>
          </div>
        </div>
      </header>
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      {shareListOpen && <SecureShareListModal onClose={() => setShareListOpen(false)} />}
    </>
  )
}
