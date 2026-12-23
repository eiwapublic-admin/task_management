import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Portal from './pages/Portal'
import Dashboard from './pages/Dashboard'
import ReportList from './pages/ReportList'
import { isAuthenticated, getCurrentUser, isLimitedRole } from './lib/auth'
import { takeSkipLaunchPortal } from './lib/launch'
import { ReloadPrompt } from './pwa/ReloadPrompt'

// よく使う画面（ログイン・ダッシュボード・タスク・日報）以外は開いたときに読み込む（2026-12-09。表示の高速化。
// 起動時に読む JavaScript を減らす）。読み込みに失敗したら（新しい版の公開で古いファイルが消えたときなど）
// main.jsx の vite:preloadError で1回だけ再読み込みする
const Settings = lazy(() => import('./pages/Settings'))
const Logs = lazy(() => import('./pages/Logs'))
const Archive = lazy(() => import('./pages/Archive'))
const Usage = lazy(() => import('./pages/Usage'))
const ReportTemplates = lazy(() => import('./pages/ReportTemplates'))
const Inspections = lazy(() => import('./pages/Inspections'))
const ParkingViolations = lazy(() => import('./pages/ParkingViolations'))
const Chlorine = lazy(() => import('./pages/Chlorine'))
const Equipment = lazy(() => import('./pages/Equipment'))
const EquipmentItemHistory = lazy(() => import('./pages/EquipmentItemHistory'))
const EquipmentItems = lazy(() => import('./pages/EquipmentItems'))
const EquipmentTenants = lazy(() => import('./pages/EquipmentTenants'))
const Bilmen = lazy(() => import('./pages/Bilmen'))
const BilmenMasters = lazy(() => import('./pages/BilmenMasters'))
const TenantMail = lazy(() => import('./pages/TenantMail'))
const DocumentTemplates = lazy(() => import('./pages/DocumentTemplates'))
const Contacts = lazy(() => import('./pages/Contacts'))
const Manuals = lazy(() => import('./pages/Manuals'))
const MeterMasters = lazy(() => import('./pages/MeterMasters'))
const MeterMonth = lazy(() => import('./pages/MeterMonth'))
const MeterPhotos = lazy(() => import('./pages/MeterPhotos'))
const MeterAircon = lazy(() => import('./pages/MeterAircon'))
const MeterReport = lazy(() => import('./pages/MeterReport'))
const MeterGas = lazy(() => import('./pages/MeterGas'))
const Reminders = lazy(() => import('./pages/Reminders'))
const LostItems = lazy(() => import('./pages/LostItems'))
const Waste = lazy(() => import('./pages/Waste'))
const Paper = lazy(() => import('./pages/Paper'))

function RequireAuth({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />
}

// タスク管理セクション用のガード（2026-08-04）。
// owner（小泉産業様）・備品出庫限定ロール（2026-08-25追加）は日報・備品等の閲覧＋
// 備品出庫の登録・修正までしかできないので、タスク管理の各画面へ来たら日報へ送る。
// ※これは画面上の誘導であり、権限の正はサーバー側（Worker の verifyRequestAuth）にある。
function RequireStaff({ children }) {
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  if (isLimitedRole(getCurrentUser())) return <Navigate to="/reports" replace />
  return children
}

// アプリ起動時の既定表示はダッシュボード（ポータル）にする（2026-10-27 依頼。それまではモバイル幅だけ
// ポータル、PC・iPad幅はカンバンだった。2026-09-02〜）。
// 起動直後の最初の「/」だけをポータルへ振り替えたい（ヘッダー・ハンバーガーの「タスク」
// リンクで明示的に「/」へ来たときはカンバンをそのまま見せる必要がある）ため、
// 読み込んだ時点の URL で一度だけ決め、振り替えたら下ろす（描画中に書き換えると StrictMode の
// 二重描画で2回目がカンバンになるので、下ろすのは effect の中で行う）。
// 「今すぐ取得」のあとの再読み込み（AppHeader の handleRunFetch）はカンバンへ戻すのが目的なので、
// その印（lib/launch.js）があるときは振り替えない。未ログインならログイン後に /portal へ行く（Login.jsx）
let launchToPortal = window.location.pathname === '/' && isAuthenticated() && !takeSkipLaunchPortal()

function LaunchToPortal() {
  const navigate = useNavigate()
  useEffect(() => {
    launchToPortal = false
    navigate('/portal', { replace: true })
  }, [navigate])
  return null
}

// owner（小泉産業様）・備品出庫限定ロールもダッシュボードは見られるので、RequireStaff より先に振り替える
function DefaultRoute() {
  if (launchToPortal) return <LaunchToPortal />
  return (
    <RequireStaff>
      <Dashboard />
    </RequireStaff>
  )
}

function App() {
  return (
    <>
      {/* 新バージョン検知バナー。開発中(vite dev)は SW を登録せず出さない */}
      {import.meta.env.PROD && <ReloadPrompt accentColor="#33604d" position="top" />}
      <BrowserRouter>
      <Suspense fallback={<p className="dashboard-loading">読み込み中…</p>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        {/* ダッシュボード 兼 ポータル（2026-08-12）。各機能への入口。
            2026-10-27 からアプリ起動時の既定表示（DefaultRoute 参照）。ヘッダーのロゴからも入れる。
            owner（小泉産業様）も自分が見られる機能のカードだけを見られる */}
        <Route
          path="/portal"
          element={
            <RequireAuth>
              <Portal />
            </RequireAuth>
          }
        />
        {/* 起動時はダッシュボード（ポータル）へ振り替える（2026-10-27〜全幅。DefaultRoute参照）。
            ヘッダー等から明示的に「/」（タスク）を選んだ場合はカンバンをそのまま見せる */}
        <Route path="/" element={<DefaultRoute />} />
        <Route
          path="/logs"
          element={
            <RequireStaff>
              <Logs />
            </RequireStaff>
          }
        />
        <Route
          path="/archive"
          element={
            <RequireStaff>
              <Archive />
            </RequireStaff>
          }
        />
        <Route
          path="/usage"
          element={
            <RequireStaff>
              <Usage />
            </RequireStaff>
          }
        />
        <Route
          path="/settings"
          element={
            <RequireStaff>
              <Settings />
            </RequireStaff>
          }
        />
        {/* 日報（2026-08-04〜）。owner も閲覧できるため RequireAuth のまま */}
        <Route
          path="/reports"
          element={
            <RequireAuth>
              <ReportList />
            </RequireAuth>
          }
        />
        <Route
          path="/reports/templates"
          element={
            <RequireStaff>
              <ReportTemplates />
            </RequireStaff>
          }
        />
        <Route
          path="/reports/inspections"
          element={
            <RequireAuth>
              <Inspections />
            </RequireAuth>
          }
        />
        <Route
          path="/reports/parking"
          element={
            <RequireAuth>
              <ParkingViolations />
            </RequireAuth>
          }
        />
        {/* 残留塩素等検査（2026-08-10）。オーナー（小泉産業様）は提出物の元データを
            閲覧・PDF出力できるようにするため RequireAuth（書き込みはサーバー側で拒否） */}
        <Route
          path="/reports/chlorine"
          element={
            <RequireAuth>
              <Chlorine />
            </RequireAuth>
          }
        />
        {/* 備品管理（Phase 1。2026-08-12〜）。owner も閲覧できるため RequireAuth
            （書き込みはサーバー側で拒否。docs/equipment-plan.md 9章） */}
        <Route
          path="/equipment"
          element={
            <RequireAuth>
              <Equipment />
            </RequireAuth>
          }
        />
        <Route
          path="/equipment/items"
          element={
            <RequireAuth>
              <EquipmentItems />
            </RequireAuth>
          }
        />
        <Route
          path="/equipment/items/:itemNo"
          element={
            <RequireAuth>
              <EquipmentItemHistory />
            </RequireAuth>
          }
        />
        {/* テナントマスタ（2026-08-26〜。2026-10-20 から社員は追加・修正もできる。owner は参照だけ） */}
        <Route
          path="/equipment/tenants"
          element={
            <RequireAuth>
              <EquipmentTenants />
            </RequireAuth>
          }
        />
        {/* 廃棄物実測値管理（BKBビル・一般廃棄物。2026-09-03〜）。owner・備品出庫限定
            ロールも閲覧できるため RequireAuth（書き込みはサーバー側で拒否。docs/waste-plan.md 7章） */}
        <Route
          path="/waste"
          element={
            <RequireAuth>
              <Waste />
            </RequireAuth>
          }
        />
        {/* 古紙回収量の記録（備後町コイズミビル。2026-09-08〜）。廃棄物と同じ位置づけの
            機能のため、権限も同じく RequireAuth（書き込みはサーバー側で拒否）。設計書 4-18 */}
        <Route
          path="/paper"
          element={
            <RequireAuth>
              <Paper />
            </RequireAuth>
          }
        />
        {/* ビルメンテナンス管理（Phase 1・2026-09-02〜。掲示PDF・報知は2026-09-03〜）。
            owner（小泉産業様）は閲覧のみのため RequireAuth（書き込み・カレンダー反映・
            メール送信はサーバー側で拒否。docs/bilmen-plan.md 10章） */}
        <Route
          path="/bilmen"
          element={
            <RequireAuth>
              <Bilmen />
            </RequireAuth>
          }
        />
        <Route
          path="/bilmen/masters"
          element={
            <RequireAuth>
              <BilmenMasters />
            </RequireAuth>
          }
        />
        {/* テナントへのメール（雛型からの一斉メール。2026-10-29〜）。旧 /bilmen/mail（メール設定）は
            この画面の「宛先・返信先」タブに合流した。外部に出る操作の一部のため owner・備品出庫限定ロールには
            画面ごと見せない（10章・13-14。API側も worker/lib/bilmen.js の requireMailAccess で同じ判定を持つ） */}
        <Route
          path="/tenant-mail"
          element={
            <RequireStaff>
              <TenantMail />
            </RequireStaff>
          }
        />
        <Route path="/bilmen/mail" element={<Navigate to="/tenant-mail?tab=recipients" replace />} />
        {/* 雛形ファイル（業務で使う資料テンプレート。2026-08-30〜）。owner・備品出庫限定
            ロールも閲覧・ダウンロードはできるため RequireAuth（書き込みはサーバー側で拒否） */}
        <Route
          path="/documents"
          element={
            <RequireAuth>
              <DocumentTemplates />
            </RequireAuth>
          }
        />
        {/* 連絡帳（顧客の連絡先台帳。2026-08-31〜）。タスク・メールの取得実績（顧客の
            メールアドレス等）から自動作成するため、owner（小泉産業様）・備品出庫限定
            ロールには見せない（日報等の閲覧専用画面とは異なり中身が他社の顧客情報のため） */}
        <Route
          path="/contacts"
          element={
            <RequireStaff>
              <Contacts />
            </RequireStaff>
          }
        />
        {/* 落とし物・忘れ物（拾得物）の管理（2026-12-23〜。旧 Excel「落とし物・拾得物一覧」の置き換え）。社員のみ */}
        <Route
          path="/lost-items"
          element={
            <RequireStaff>
              <LostItems />
            </RequireStaff>
          }
        />
        {/* 業務マニュアル（日常業務の手引書。2026-10-13〜）。連絡帳と同じく owner・備品出庫限定
            ロールには見せない（鍵の場所・暗証番号など社内の手順を含むため。依頼元に確認済み） */}
        <Route
          path="/manuals"
          element={
            <RequireStaff>
              <Manuals />
            </RequireStaff>
          }
        />
        {/* 検針マスタ（FileMaker「検針記録」の移植。2026-10-20〜。docs/meter-plan.md） */}
        <Route
          path="/meter/masters"
          element={
            <RequireStaff>
              <MeterMasters />
            </RequireStaff>
          }
        />
        {/* 検針の月度の作業（Phase 2）。一覧と値の入力は同じ部品（メータを移ってもデータを読み直さない） */}
        {['/meter', '/meter/:month', '/meter/:month/:meterNo'].map((path) => (
          <Route
            key={path}
            path={path}
            element={
              <RequireStaff>
                <MeterMonth />
              </RequireStaff>
            }
          />
        ))}
        <Route
          path="/meter/:month/photos"
          element={
            <RequireStaff>
              <MeterPhotos />
            </RequireStaff>
          }
        />
        {/* 空調と出力（Phase 3。2026-11-10〜）。空調データの取込と、検針データ・修理データの xlsx・提出メールの下書き */}
        <Route
          path="/meter/:month/aircon"
          element={
            <RequireStaff>
              <MeterAircon />
            </RequireStaff>
          }
        />
        <Route
          path="/meter/:month/report"
          element={
            <RequireStaff>
              <MeterReport />
            </RequireStaff>
          }
        />
        {/* ガス・水道（Phase 4。2026-11-10〜）。お渡し票の PDF とガス検針票メールの下書き */}
        <Route
          path="/meter/:month/gas"
          element={
            <RequireStaff>
              <MeterGas />
            </RequireStaff>
          }
        />
        {/* リマインダー（システム運用上の期限管理。2026-09-07〜）。owner・備品出庫限定
            ロールには関係の無い運用管理機能のため RequireStaff。/reminders/:id は
            通知のジャンプ先（該当行を開いた状態で表示。/reports/:date と同じ考え方） */}
        <Route
          path="/reminders"
          element={
            <RequireStaff>
              <Reminders />
            </RequireStaff>
          }
        />
        <Route
          path="/reminders/:id"
          element={
            <RequireStaff>
              <Reminders />
            </RequireStaff>
          }
        />
        {/* 日報詳細は一覧の上のモーダルとして出す（2026-08-07）。URL（/reports/:date）は
            そのまま残すことで、他画面（違反車両一覧・タスク側の「本日の日報」など）からの
            リンクとブラウザの戻るボタンが従来どおり使える。描画するのは一覧側で、
            :date が付いていればその日のモーダルを重ねる（ReportList.jsx） */}
        <Route
          path="/reports/:date"
          element={
            <RequireAuth>
              <ReportList />
            </RequireAuth>
          }
        />
      </Routes>
      </Suspense>
      </BrowserRouter>
    </>
  )
}

export default App
