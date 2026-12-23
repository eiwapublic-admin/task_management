// フラットデザインのラインアイコン（2026-08-05）。
// 絵文字は使わず、線画のSVGに統一する（「タスク管理標準」）。
// このアプリは外部アイコンライブラリを使わない方針のため、必要な分だけ自前で用意する。

function Icon({ size = 20, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function IconHome(props) {
  return (
    <Icon {...props}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </Icon>
  )
}

export function IconChevronLeft(props) {
  return (
    <Icon {...props}>
      <polyline points="15 6 9 12 15 18" />
    </Icon>
  )
}

export function IconChevronRight(props) {
  return (
    <Icon {...props}>
      <polyline points="9 6 15 12 9 18" />
    </Icon>
  )
}

export function IconTrash(props) {
  return (
    <Icon {...props}>
      <polyline points="4 7 6 7 20 7" />
      <path d="M18 7l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
    </Icon>
  )
}

export function IconClipboard(props) {
  return (
    <Icon {...props}>
      <rect x="8" y="3" width="8" height="4" rx="1" />
      <path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
    </Icon>
  )
}

export function IconGear(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </Icon>
  )
}

export function IconCar(props) {
  return (
    <Icon {...props}>
      <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" />
      <rect x="3" y="11" width="18" height="6" rx="2" />
      <circle cx="7.5" cy="18.5" r="1.5" />
      <circle cx="16.5" cy="18.5" r="1.5" />
    </Icon>
  )
}

export function IconClip(props) {
  return (
    <Icon {...props}>
      <path d="M21.44 11.05 12.25 20.24a6 6 0 0 1-8.49-8.49l8.49-8.48a4 4 0 0 1 5.66 5.66l-8.49 8.48a2 2 0 0 1-2.83-2.83l7.78-7.78" />
    </Icon>
  )
}

export function IconCheckCircle(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.5 2.5L16 8.5" />
    </Icon>
  )
}

export function IconDownload(props) {
  return (
    <Icon {...props}>
      <path d="M12 3v12" />
      <polyline points="7 10 12 15 17 10" />
      <path d="M4 19h16" />
    </Icon>
  )
}

// IconDownload を上下反転した形（共有・アップロード用。2026-09-09）
export function IconShare(props) {
  return (
    <Icon {...props}>
      <path d="M12 15V3" />
      <polyline points="7 8 12 3 17 8" />
      <path d="M4 19h16" />
    </Icon>
  )
}

// 日報一覧の表示切替（リスト型／カレンダー型。2026-08-07）
export function IconList(props) {
  return (
    <Icon {...props}>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </Icon>
  )
}

export function IconCalendar(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18" />
      <path d="M8 3v4M16 3v4" />
    </Icon>
  )
}

// 残留塩素等検査（2026-08-10）
export function IconDroplet(props) {
  return (
    <Icon {...props}>
      <path d="M12 3s6 6.4 6 10.5a6 6 0 0 1-12 0C6 9.4 12 3 12 3z" />
    </Icon>
  )
}

// --- ダッシュボード（ポータル）の機能アイコン（2026-08-12）--------------------

// タスク（カンバン）。3列のボードを模した形
export function IconKanban(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="4" width="5" height="16" rx="1" />
      <rect x="9.5" y="4" width="5" height="10" rx="1" />
      <rect x="16" y="4" width="5" height="13" rx="1" />
    </Icon>
  )
}

// 備品（在庫）。箱を模した形
export function IconBox(props) {
  return (
    <Icon {...props}>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M3 7.5 12 12l9-4.5" />
      <path d="M12 12v9" />
    </Icon>
  )
}

// アーカイブ（完了・スパムの保管）
export function IconArchive(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8" />
      <path d="M10 12h4" />
    </Icon>
  )
}

// 従量課金事項（利用料金）
export function IconYen(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 7.5 12 12l3.5-4.5" />
      <path d="M12 12v4.5" />
      <path d="M9 13h6M9 15.5h6" />
    </Icon>
  )
}

// 日報一覧の作業記録検索（2026-08-08）
export function IconSearch(props) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </Icon>
  )
}

// 残留塩素等検査：撮影ボタン（2026-08-18。Phone幅の測定写真アイコン化）
export function IconCamera(props) {
  return (
    <Icon {...props}>
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.5" />
    </Icon>
  )
}

// 残留塩素等検査：ファイルから選ぶボタン（2026-08-18。Phone幅の測定写真アイコン化）
export function IconFolder(props) {
  return (
    <Icon {...props}>
      <path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z" />
    </Icon>
  )
}

// 処理ログ：一覧の再読み込みボタン（2026-08-27）
export function IconRefresh(props) {
  return (
    <Icon {...props}>
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </Icon>
  )
}

// --- 連絡帳（2026-08-31）--------------------------------------------------

// 連絡帳（ダッシュボードのカード・一覧アイコン）。開いた住所録を模した形
export function IconAddressBook(props) {
  return (
    <Icon {...props}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M8 17c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5" />
      <path d="M4 8h1M4 13h1" />
    </Icon>
  )
}

// 電話発信（モバイルの tel: リンク用）
export function IconPhone(props) {
  return (
    <Icon {...props}>
      <path d="M5 4h3l1.5 4.5-2 1.5a11 11 0 0 0 5 5l1.5-2L18 14.5v3a1.5 1.5 0 0 1-1.6 1.5A15 15 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />
    </Icon>
  )
}

// メール新規作成（mailto: リンク用）
// 携帯電話（2026-09-16）。連絡帳では会社電話（IconPhone＝受話器）とすぐ隣に並ぶため、
// ひと目で見分けが付くようスマートフォンの筐体の形にしている
export function IconMobile(props) {
  return (
    <Icon {...props}>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M10.5 18.5h3" />
    </Icon>
  )
}

export function IconMail(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M4 6.5 12 13l8-6.5" />
    </Icon>
  )
}

// プレビュー表示（PDF等の帳票を開くボタン共通。2026-09-01）。
// 折れた角を持つ書類の形。ダウンロード（↓）とは区別し、「開いて見る」操作であることを示す
export function IconDocument(props) {
  return (
    <Icon {...props}>
      <path d="M7 3h7l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v4h4" />
      <path d="M9 13h6M9 16.5h6" />
    </Icon>
  )
}

// ホームページアドレス
export function IconGlobe(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.5 3.8 5.7 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.7-3.8-9S9.5 5.5 12 3Z" />
    </Icon>
  )
}

// --- ビルメンテナンス管理（2026-09-02）------------------------------------

// ビルメン（ダッシュボードのカード・ヘッダーの業務メニュー）。
// 建物とメンテナンスを表すレンチを組み合わせた形
export function IconBuildingWrench(props) {
  return (
    <Icon {...props}>
      <path d="M4 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17" />
      <path d="M7 7h1M11 7h1M7 11h1M11 11h1M7 15h1M11 15h1" />
      <path d="M21 12.5a2.8 2.8 0 0 1-3.7 2.65L16 16.5V21h4v-4.2" />
    </Icon>
  )
}

// 廃棄物実測値管理（重量計測）の天秤アイコン。既存の IconTrash（削除ボタン専用）とは
// 意味が違うため、ゴミ箱の絵は流用せず別の見た目にする（2026-09-03）
export function IconScale(props) {
  return (
    <Icon {...props}>
      <path d="M12 3v18" />
      <path d="M5 8h14" />
      <path d="M9 21h6" />
      <path d="M5 8 2 15a3 3 0 0 0 6 0z" />
      <path d="M19 8l-3 7a3 3 0 0 0 6 0z" />
    </Icon>
  )
}

// リマインダー機能（2026-09-07）のベルアイコン
export function IconBell(props) {
  return (
    <Icon {...props}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </Icon>
  )
}

// 古紙回収（2026-09-08）のリサイクルアイコン。廃棄物（IconScale＝はかり）と
// 対になる位置づけのため、同じ線幅・サイズ感の3方向の矢印で表す
export function IconRecycle(props) {
  return (
    <Icon {...props}>
      <path d="M12 3.5 14.5 8H9.5z" />
      <path d="M14.5 8l3 5.2" />
      <path d="M19.4 16.5 17 20.5h-5" />
      <path d="M12 20.5l2.6-3" />
      <path d="M4.6 16.5 7 20.5" />
      <path d="M6.5 8 3.6 13.2" />
    </Icon>
  )
}

// 業務マニュアル（2026-10-13〜）。開いた本の形
export function IconBook(props) {
  return (
    <Icon {...props}>
      <path d="M12 6.5C10.2 5 7.6 4.5 4 4.5v13c3.6 0 6.2.5 8 2 1.8-1.5 4.4-2 8-2v-13c-3.6 0-6.2.5-8 2Z" />
      <path d="M12 6.5v13" />
    </Icon>
  )
}

// 検針（2026-10-20〜）。メーターの丸い文字盤と針
export function IconGauge(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 13l4-4" />
      <path d="M8 17h8" />
    </Icon>
  )
}

// 鉛筆（書く・直す。2026-10-21 検針マスタの変更理由）
export function IconPencil(props) {
  return (
    <Icon {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Icon>
  )
}

// 落とし物・忘れ物（2026-12-23）。荷札（タグ）の形
export function IconTag(props) {
  return (
    <Icon {...props}>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </Icon>
  )
}
