# 引き継ぎ書（Cloudflare 版・本番稼働中）

最終更新: 2026-12-28（**ビルメン画面: 毎月15日以降は翌月を初期表示**（依頼「ビルメンの画面の年月は、毎月15日以降は翌月をデフォルト表示」）。`lib/bilmen.js` に `defaultBilmenMonth()`（JST の日が15以上なら翌月、しきい値は `BILMEN_NEXT_MONTH_FROM_DAY`）を足し、`pages/Bilmen.jsx` の初期の年月に使う。◀▶で前月・今月にも移れる。ダッシュボードのビルメンのタイル（今月の件数）は変更なし。DB変更なし。418番）。
最終更新: 2026-12-28（**A4縦のPDF帳票の下の余白を16mm以上に**（416番の続きの依頼「他のPDFでも発生し得るものがあれば対策」）。Safari のプリントは中身を 8mm 下げた PDF（`lib/printablePdf.js`）を印刷するため、下の余白が少ないと下端が欠ける。全帳票を最大件数で html2canvas に描かせて最下端を測り、下の余白が16mm未満だった5つを直した: 廃棄物の手書き用紙 10.3→16.4mm（下の余白16mm・行高の計算も）、違反車両の履歴表 10.8→18.0mm（行 6.4→6.2mm）、残留塩素の記録表 11.9→19.6mm（行 6.2→6.0mm）、検針写真一覧 9.5→17.5mm（枠 66→64mm・写真 62→60mm）、修理伝票 14.3→16.4mm（下の余白 8→10mm）。自主検査表 31.5mm・日程表（表型）16.7mm・カレンダー型 18.8mm・落とし物（下の余白25〜28mm）・ガス検針お渡し票（約40mm）・出勤簿（依頼元が印刷確認済み）は変更なし。A4横（会議室予約表・テナント一覧表・QR）はずらしていないので対象外。新しいA4縦の帳票も中身の下端を281mm以内に。DB変更なし。417番）。
最終更新: 2026-12-28（**ビルメン日程表（カレンダー型）: 印刷で下端が欠ける件**（依頼元の実機印刷で「作業の詳細」の最終行の下と注記が欠けた）。Safari のプリントは中身を 8mm 下げた PDF（`lib/printablePdf.js`）を印刷するため、下の余白 10mm ではプリンタの縁と合わせて欠けた。`BilmenScheduleCalendarSheet.css` の下の余白を 18mm に（表型の中身の下端と同程度）。DB変更なし。416番）。
最終更新: 2026-12-28（**ビルメン日程表: カレンダー型を追加し、出力時に表型と選べるように**（依頼「カレンダー型のバージョンを追加して出力時に選択できるように。A4縦」。イメージ2案から案B＝マスには時刻・作業名・入室の印、担当会社・注意事項は下の「作業の詳細」表 を選択）。「日程表」ボタンで型を選ぶモーダル（連絡票の版選び `BilmenNoticeLayoutModal` に `kind="schedule"` を追加して共用、前回の型を localStorage `bilmen-schedule-layout` に記憶、既定は表型）。用紙は `src/components/BilmenScheduleCalendarSheet.jsx/.css`（日曜始まり、日曜・祝日・休館日ピンク/土曜水色/前後の月グレー、予定の多い週だけ段が高くなる）、`useBilmenSchedulePdfExport` の `download(..., layout)`。ファイル名は `日程表_カレンダー_YYYY-MM.pdf`。13件・6週の月でもA4 1枚に収まることを html2canvas で確認（実績の最多は月8件）。DB変更なし。415番）。
最終更新: 2026-12-28（**会議室予約表PDF: 罫線の太さを揃えた**（依頼「罫線の太さがまちまちになっているので綺麗に揃えて」）。html2canvas が `border-collapse: collapse` の表で隣り合うセルの線を両方描き、所々で二重（太線）になっていた。`src/components/MeetingRoomSheet.css` を `separate`＋隙間0・各セルの右と下だけに線（検針お渡し票・落とし物の掲示と同じ作り方）に変更、00と30の間の点線は「00」の列の右線に。外枠（黒地の padding）はそのまま。DB変更なし。414番）。
最終更新: 2026-12-28（**備品: グラフ一覧から開いた履歴画面の左上を「＜戻る」に**（412番の確認時の依頼「グラフをクリックして詳細画面に移動したとき、左上のホームボタンを『＜戻る』に変更して、押すと直前のグラフ一覧に戻る。選択していた期間も再現」）。`EquipmentChartGrid.jsx` のカードは `navigate(…, { state: { fromChartYears } })`、`EquipmentItemHistory.jsx` はその state があるときだけ左上を `.equipment-back-btn`（IconChevronLeft＋「戻る」）にし、`/equipment` へ `state.equipmentView = { view: 'chart', years }` で戻す（`Equipment.jsx` の useNavStateAction が文字列 'chart' とこの形の両方を受ける）。履歴画面のグラフの期間も一覧の期間で始まる。備品順・年月順の行から開いたとき・再読み込み後は従来どおりホーム。DB変更なし。413番）。
最終更新: 2026-12-28（**備品: 入出庫・在庫グラフ**（依頼「現在有効な備品に関して入庫・出庫・在庫数のグラフを。入庫は+出庫は-の棒グラフ、在庫数は折れ線」。案A＋Bをイメージで確認のうえ、並びは「最近動きのあった順」、期間は「1年・3年・5年」との指定）。新部品 `src/components/EquipmentStockChart.jsx`（SVG。月ごとに入庫＝上向きの青い棒・出庫＝下向きのオレンジの棒・月末在庫＝黒の折れ線・警告数量＝点線。単位が同じなので目盛りは左1本。マウスを乗せる／タップでその月の数字）。備品画面の並べ順に「グラフ」を追加（`src/components/EquipmentChartGrid.jsx`。表示中の備品＝「無効品込み」オフなら有効品を、最後の入出庫日が新しい順に1品1枚で並べ、押すと履歴画面へ。グラフ表示中は期間のドロップダウンが 1年/3年/5年 に替わる）。備品の履歴画面 `/equipment/items/:itemNo` の明細の上に大きなグラフ（期間は明細とは別に 1年/3年/5年）。API `GET /api/equipment/monthly?years=1|3|5`（`worker/lib/equipment.js` の `handleEquipmentMonthly`。全履歴を積み上げて月末在庫を出す、今月は現時点）。あわせて入出庫の全件読み（在庫一覧の明細）を1000行ずつの分割読み `fetchAllTransactionRows` に（2026-12 時点で約850件、1000件を超えると古い明細・残高が切れるところだった）。機能検索に「備品の入出庫・在庫グラフ」。DB変更なし。412番）。
最終更新: 2026-12-28（**業務マニュアル: 「項目を追加」を「＋」にして表の右上へ・添付ファイルをドラッグ＆ドロップで**（依頼「項目を追加ボタンを『＋』に変更して、表の右上に移動」「新規追加画面でファイルをドラッグ&ドロップでも投入できるように」）。`src/pages/Manuals.jsx` で検索窓の右にあった「項目を追加」（PC は文字・スマホは＋）をやめ、種類タブの行の右端に `.icon-btn-add` の「＋」1つ（`.manuals-tabs-row` を flex に、タブは `.manuals-tabs-scroll` で横スクロール）。`src/components/ManualForm.jsx` の添付ファイル欄に破線のドロップ枠 `.manuals-form-dropzone`（中に「＋ ファイルを追加」）。修正画面も同じ。枠の外に落としてもブラウザがファイルを開かないよう overlay で既定動作を止める。機能検索に「業務マニュアルに項目を追加」。DB変更なし。411番）。
最終更新: 2026-12-25（**eWorks: カレンダー画面の「実績を予定通りに」ボタンを藤紫に**（依頼「実績を予定通りにボタンも紫色に」）。`src/works/pages/Calendar.jsx` で `btn-plain`→`btn-primary works-btn-accent`（印刷ボタンと同じ）。DB変更なし。410番）。
最終更新: 2026-12-25（**eWorks: 日の詳細の「予定通り」を見出しから「現場」の行の右へ**（406番の確認時の依頼「予定通りボタンをこのあたりに移動」）。`DayBody` の planButton〔勤務が複数の日は最初のカード〕、`.works-day-asplan`。409番）。
最終更新: 2026-12-25（**eWorks: 日の詳細のゴミ箱を大きく**（406番の確認時の依頼「ゴミ箱をもう少し大きく」）。`.works-day-del` で 48px 角・枠つき・アイコン 28px。408番）。
最終更新: 2026-12-25（**アプリ全体の文字を見やすく**（依頼「注釈表示・未入力フィールド内の説明表記を除いて、グレーの文字は黒に」「メニューの文字を大きく」「見出しで小さな文字は使用しない」「削除ボタンはゴミ箱アイコンに」。eWorks を含む全画面）。①色: `src/index.css` の `--text-base` を #374151→#111827（黒）。各 CSS で `color: var(--text-muted／--text-faint)` を使っていた規則のうち、注釈・説明（〜hint・〜note の説明・`.ui-note`）、空・読み込み中、disabled・完了済み・退去済みなどの状態、プレースホルダー以外（138か所。ラベル・表の列見出し・バッジ・アイコンボタン・データの備考など）を `--text-strong` に。eWorks の `.works-muted`（補足表示）は注釈扱いで灰色のまま。印刷用の *Sheet.css は対象外。②メニュー: 新トークン `--fs-menu`（17px）をハンバーガーメニュー（高さ 40px）・eWorks の左メニュー・iPhone の「その他」シートに、ヘッダーの業務メニューは 12px→14px・太字・半透明をやめて白、eWorks の下部タブは 11px→13px。③見出し: `.ui-table th` を fs-xs→fs-base、表のグループ見出し・各画面の小さい見出し（ビルメンの枠見出し、自主検査の群見出し、ログインのラベル、業務マニュアルのラベル、検針の dt、eWorks の表見出し・左メニューの群見出しなど）を 14〜15px に。④削除: 文字の「削除」ボタンをゴミ箱アイコンに（eWorks の勤務体系・業務マニュアルの添付・廃棄物の「この月を削除」）。出勤の詳細画面（`src/works/pages/Calendar.jsx`）の削除は別作業で配置ごと変えるので触っていない。運用ルールは docs/ui-standard.md「文字の色と見出しの大きさ」。DB変更なし。407番）。
最終更新: 2026-12-25（**eWorks: 出勤の詳細画面（日の詳細）の配置を変更**（依頼「予定・実績・現場という見出しの右に入力欄を左揃えで、そのまま入力・変更できるように。保存は一番下で共通、削除はゴミ箱アイコンで同じ行」）。`Calendar.jsx` の `DayModal` を作り直し、入力欄は新しい `DayBody`。予定〔開始〜終了〕・実績〔出勤〜退勤〕・現場〔選択〕・メモを見出しの右に並べ、「変更」ボタン・「実績（出勤・退勤の時刻）」の説明・出勤/退勤の欄見出し・打刻の記録の表〔PunchLog〕を廃止。実績の右に「打刻：hh:mm 〜 hh:mm」〔手入力 manual・correction を除く最初の出勤〜最後の退勤。`/api/works/punches` が shift_id も返す〕。フッタの「保存」1つで、変わったものだけ PATCH /api/works/shifts・POST /api/works/actuals〔時刻〕・同〔残業・休日〕・PUT /api/works/days〔交通費〕の順に送る。「残業・休日を保存」「交通費を保存」・ActualEditor の個別の保存は日の詳細から無くなった〔ホームの ActualEditor はそのまま〕。削除はフッタ左のゴミ箱〔勤務が2件以上の日だけ各カードの右上〕。字は黒・見出しは15px太字〔`.works-day-*`〕。406番）。
最終更新: 2026-12-25（**eWorks: テレワークは現場だけで判定・青い太字を廃止**（404番の続き。依頼「チグハグをなくすため青く太字にする処理も削除。チェックを参照している箇所は他にないか」）。`works_shifts.telework` の列を読み書きする箇所を全廃（予定の自動作成・追加・変更、`loadMonthShifts`、`punches.js`、`actuals.js`、`alerts.js`）し、判定は `shiftIsTelework(現場名)` だけに。カレンダーの青い太字（`.works-tw-text`）・予定詳細とホームのバッジ（`.works-tw-badge`）を削除し、現場名を普通に表示。交通費画面も現場名。出勤簿の備考「テレワーク」とホームの自己申告の案内は現場から判定して残す。過去の取込データで印だけ付いていた日（約630件）はテレワーク扱いでなくなった。405番）。
最終更新: 2026-12-25（**eWorks: テレワークの判定を読む側も現場で**（403番の続き。依頼元「テレワークは現場のみで表現」）。印 `works_shifts.telework` が無くても、現場の名称に「テレワーク」を含めばテレワークとして扱う（`plans.js` の `shiftIsTelework`）。対象はホームの QR なし自己申告（`punches.js` の `dayShifts`）、日報から時刻を写さない判定（`actuals.js`）、カレンダー・出勤簿・交通費の表示（`loadMonthShifts`）。印だけ付いた過去分・既存分も従来どおりテレワーク。404番）。
最終更新: 2026-12-25（**eWorks: 予定の「テレワーク」チェック欄を廃止し、現場の選択肢で指定**（依頼「現場の選択肢で指定するようになったので、テレワークのフラグは不要」）。カレンダーの予定の修正画面と出退勤パターンの画面からチェック欄・列を削除。`worker/lib/works/plans.js` で、名称に「テレワーク」を含む現場（990001 テレワーク）の予定は `works_shifts.telework` を自動で true、それ以外は false にする（自動作成・手での追加・変更）。この列はホームの自己申告の出退勤（QR なし）・日報から時刻を写さない判定・出勤簿の備考が使うので残す（過去の取込データ約630件の印も兼ねる）。既存の予定の印と現場のずれ（2026-12 以降 17件）は、依頼元の判断で「テレワークは現場のみで表す」ためそろえない。DB の列の変更なし。403番）。
最終更新: 2026-12-24（**スマホ幅で日報の eWorks ボタンと検針の「要確認だけ」の括弧書きを省く**（401番の確認時の依頼）。480px 以下で `.reports-eworks-btn` を非表示（Dashboard.css）、`MeterMonth.jsx` の括弧書きを `<span class="meter-check-detail">` にして Meter.css で非表示。768px では従来どおり。ヘッドレス Chrome で 390/768px の表示を確認。402番）
最終更新: 2026-12-24（**日報の右上ボタン（自主検査・会議室予約表・eWorksを開く）の文字を15px・太字に**（依頼「日報の右上の2つのボタンのキャプションがまだ小さい」）。401番の統一指定は効いていたが、自主検査・会議室予約表は文字を内側の span（`.icon-btn-download-*-label`）が 13px で持っていたため小さいままだった。`ui.css` で機能ヘッダ内の span を `font-size: inherit`・700 に、eWorksを開く も 700 に（検針画面のボタンと同じ 15px/700）。ヘッドレス Chrome で計算値と PC/スマホ幅を確認。402番）
最終更新: 2026-12-24（**各画面の上部ボタンの文字サイズを検針画面に統一**（依頼「各画面の上部にあるボタンのキャプションのフォントサイズを、検針画面にあるボタンと同じサイズに」）。`src/styles/ui.css` に `.ui-feature-head :is(.btn-plain, .btn-primary, .btn-danger, .ui-segmented-btn, .icon-btn-download, .reports-eworks-btn) { font-size: var(--fs-md) }`（15px）。13〜14px だった表示切替タブ（日報・古紙・廃棄物・検針マスタ・メール送付管理・落とし物・備品）、「本日」、eWorksを開く、自主検査・会議室予約表、アーカイブの検索、写真の取込・空調データ取込の label.btn-primary.meter-file-btn が対象。高さ・太さは変えない。選択欄・チェックボックス・処理ログの絞り込みチップ（元から15px）は対象外。iPhone幅で検針マスタの6タブがはみ出す（以前から末尾が切れていた）ので `.ui-feature-head .ui-segmented { flex-wrap: wrap; max-width: 100% }` で2段に折り返す。ヘッドレス Chrome で 390/768/1024/1280px の前後比較。401番）
最終更新: 2026-12-23（**日報に「eWorksを開く」ボタン**（依頼「日報のページに[eWorksを開く]ボタンを。色はeWorksのテーマカラーで」）。`ReportList.jsx` の機能ヘッダ右側（自主検査・会議室予約表の左）に `<a class="reports-eworks-btn">` を追加し、`https://eworks.eiwa-public.workers.dev` を新しいタブで開く。色は `src/works/works.css` の `--works-accent #6b4fb3`（ホバー `#553d94`）を値で直書き（Dashboard.css）。検索中も表示、768px 以下は文字を「eWorks」に縮める（狭幅では機能ヘッダの右側が2行目に回る既存の配置どおり）。機能検索 `featureIndex.js` に1行と読み（勤怠・打刻・出勤）を追加。build・oxlint 確認、ヘッドレス Chrome で PC/スマホ幅の見た目を確認。400番）
最終更新: 2026-12-23（**ヘッダーの業務メニュー: 雛形ファイルを外し、最後に「検索」**（398番の続き。依頼）。`AppHeader.jsx` の NAV_ITEMS から雛形ファイルを削除（PC のヘッダーと狭幅のハンバーガーのトップ領域の両方から消える。入口はダッシュボードの「その他機能」と機能検索）。機能検索は PC 幅（1100px 以上）では業務メニューの最後（古紙回収の右）に「アイコン＋検索」で置き（`FeatureSearch` の variant='nav'）、業務メニューを隠す 1099px 以下だけハンバーガーの左に虫眼鏡（variant='icon'、Ctrl+K はこちらが受け持つ）。DB 変更なし。399番）。
最終更新: 2026-12-23（**アプリ内の機能検索**（依頼「細かい機能がかなり増えたので、アプリ内機能の検索ができるように。ポータルやトップのメニュー領域に虫眼鏡アイコンを置いて、機能名を入れていくと絞り込まれる」）。ヘッダー右側（ユーザー名とハンバーガーの間）に虫眼鏡 `components/FeatureSearch.jsx`（全画面・全幅。PC は Ctrl+K／⌘K でも開く）。ダイアログ `FeatureSearchDialog.jsx`（開いたときに読み込む React.lazy）で、打つたびに一覧を絞り込み、クリック・タップか ↑↓＋Enter でその画面へ移る。検索対象は `src/lib/featureIndex.js` の `FEATURES`（約80項目。画面だけでなく「掲示用PDF」「年度集計」などのボタン・タブも載せ、場所を `where` で添える。社員専用は `staffOnly` で owner・備品出庫限定ロールに出さない）。比較は NFKC・大小文字・カタカナ／ひらがなを同一視し、`READINGS`（機能名の漢字の言葉の読み）で日本語入力の変換前のひらがなでも当たる。移動先でタブを切り替える・入力を開く指示は location.state で渡し、新部品 `src/lib/useNavStateAction.js` で1回だけ受け取る（`featureTab`＝廃棄物・古紙回収・検針マスタのタブ、`equipmentMode`＝備品の出庫・入庫、`openNew`＝落とし物の登録。違反車両・残留塩素の `openNew` は既存）。**新しい画面・ボタンを足したら FEATURES にも1行足す**。DB 変更なし。398番）。
最終更新: 2026-12-23（**落とし物の掲示PDF: 字を小さく・右下の連絡先が印刷で切れる件**（依頼。Mac で返却済の日付が列からはみ出し、拾得日付も余裕が無く、右下の電話番号が印刷で切れた）。`LostItemNoticeSheet.css`: 表の字 4.3→3.6mm、案内文 5.2→4.4mm、表題 8→7mm、連絡先 4.4→3.8mm、日付・返却済の列 37mm（文字幅は列の約75%＝Mac の広いフォントでも収まる余裕）、行の高さ 10.5mm、下の余白 16→28mm・右 18mm（Safari 用のプリント PDF は中身を 8mm 下げるため、下端の連絡先がプリンターの印刷できない余白に入っていた）。DB 変更なし。397番）。
最終更新: 2026-12-23（**落とし物・忘れ物: 掲示の見直し・1件ごとの貼り紙・テナントへのメール**（依頼）。一覧の掲示PDFは返却済も常に載せ（「返却済」列に日付）、拾得日付の新しい順に1ページ（16件、`NOTICE_MAX_ROWS`）に収まる分だけ・古いものは載せない、拾得から7日以内の行の先頭に赤い「NEW」、表題を 11→8mm に。新規 `LostItemPosterSheet.jsx/.css`＝見本（事務文書風・明朝）に寄せた A4 縦の貼り紙「忘れ物のお知らせ」（日付・テナント各位・記・日時／拾得物／拾得場所・以上・管理事務所）。登録・修正のモーダルに「貼り紙のPDF」「テナントへメール」（入力中の内容で作る）。新規登録の直後は閉じずにその項目に切り替えて案内を出す。メールはメール送付管理（/tenant-mail）へ `state.lostItem` を持って移り、名前に「落とし物」「忘れ物」「拾得物」を含む一般の雛型を選んで、変数 %拾得日時% %拾得物% %拾得場所% と、値が空の「日時：」「拾得物：」「拾得場所：」の行に差し込む（`src/lib/lostItems.js` の `fillLostItemMail`）。拾得した時刻 `lost_items.found_time`（text 'HH:MM'）を追加＝DDL `/mnt/project-files/lost-items/add_found_time.sql` をユーザーが実行してからマージ。396番）。
最終更新: 2026-12-23（**落とし物・忘れ物（拾得物）の管理**（依頼「Excel で行っている落とし物・忘れ物の管理シートを機能として組み込み、その他メニューに」）。新ルート `/lost-items`（社員のみ・RequireStaff）、入口はダッシュボードの「その他機能」の最下段とハンバーガーの共通メニュー（業務マニュアルの下）。一覧（保管中／すべて・検索）、登録・修正・削除、状態 kept=保管中／returned=返却済／disposed=処分・引渡し済＋返却日・処分日・社内メモ。「掲示用PDF」は Excel の掲示と同じ様式（A4縦・14件で1ページ・保管中を拾得日付の古い順、任意で返却済も「返却済」列に日付付きで載せる）を `createPrintablePdf` で作りアプリ内プレビュー（kind `lost-items`）。右下の連絡先は settings `lost_items_notice_footer`（PDF作成のモーダルで編集・保存）。新テーブル `lost_items`（DDL＋Excel の11件の取り込みは `/mnt/project-files/lost-items/add_lost_items.sql` をユーザーが SQL Editor で実行）。API `worker/lib/lostItems.js`: GET/POST/PATCH/DELETE /api/lost-items、PUT /api/lost-items/notice。395番）。
最終更新: 2026-12-23（**eWorks: 日報からの連動でも交通費を自動設定**（依頼）。これまで曜日別の交通費は「予定通り」で実績を入れたときだけ入り、日報の保存から時刻が写った日は空欄だった。`worker/lib/works/actuals.js` の `syncFromReport` で、時刻が新しく入った・変わったときに `fillScheduledFares` も呼ぶ（未入力の日だけ。手で入れた金額は変えない）。DB 変更なし）。
最終更新: 2026-12-21（**ビルメン連絡票に「休館日のお知らせ」**（依頼）。前月1日〜当月末に臨時の休館日（日曜・祝日以外の休館日）があると、連絡票（従来版・カード版とも）の最終ページ下部、管理事務所名の上に赤字・赤枠で「休館日のお知らせ／下記の日程が休館日となりますのでご了承ください。／12/29（火）〜1/4（月）」を出す。日曜・祝日を含めて連続する休館日は From〜To にまとめる（翌月の休館日も取り、月末から続く連休の終わりまで出す）。臨時の休館日を含まない期間（ふだんの日曜・祝日だけ）は出さない。休館日は /api/report/closed-days（前月・当月・翌月の3回）。ページ割りは箱の実測の高さを最終ページから差し引き、入らなければ最終ページ分を組み直す。新規 `src/lib/bilmenClosedNotice.js`・`src/components/BilmenClosedNotice.jsx/.css`、`useBilmenNoticePdfExport.jsx`・`BilmenNoticeSheet.jsx`・`BilmenNoticeCardSheet.jsx`。DB変更なし。394番）。
最終更新: 2026-12-21（**ビルメン日程表: 土日祝以外の休館日も行をピンクに**（依頼「土日祝以外の休館日も背景をピンク色に」）。日程表PDFの作成時に `/api/report/closed-days?month=`（日報・自主検査表と同じ休館日）を取り、日曜・祝日以外の休館日の行に `is-closed`（背景 #fbeaf0＝日曜・祝日と同色）を付ける。日付の文字色は曜日のまま（土曜の休館日は青字＋ピンク地）。休館日が取れなくても日程表は出す。`src/hooks/useBilmenSchedulePdfExport.jsx`・`src/components/BilmenScheduleSheet.jsx/.css`。DB変更なし。393番）。
最終更新: 2026-12-17（**メール分類で「Claude の応答をJSONとして解釈できませんでした」が出る不具合の修正**（依頼。12/15 15:45 の E）。原因: 分類の出力上限 `max_tokens` が400で、項目が長いと JSON が途中で切れていた（平常時の出力は約300）。該当メール（15:38着）は取得窓の重ね15分に入っていたため 16:20 の巡回で T-679 として登録済み（取りこぼし無し）。修正: ①`worker/lib/ai/anthropic.js` の上限を 添付なし1000／添付あり2000 に（料金は実出力分だけなので平常時の費用は不変）。上限で切れたときは専用の文面に。②失敗した呼び出しの利用量を `err.usage` で返し、`pipeline.js` で利用量に計上（以前は記録されず利用量画面が実額より少なかった）。③処理に失敗したメールがあれば `last_fetch_at` をその受信時刻より先へ進めない（以前は15分より前に届いたメールが失敗すると永久に取りこぼす恐れがあった）。DB 変更なし。
最終更新: 2026-12-15（**検針: 写真の取込で写真アプリ・Finder からのドラッグ＆ドロップを受け付ける**（依頼「写真を選ぶとき、写真アプリからのDrag&Dropでも受け入れられるように」）。`src/pages/MeterPhotos.jsx`: 画面全体をドロップ先にし（ドラッグ中は `.meter-drop-active` の点線枠。dragenter/leave は回数で数える）、「写真を選ぶ」と同じ `importFiles` で取り込む。`dataTransfer.files` が空なら `items` の getAsFile から拾う。写真以外は件数を出して除外、取込中のドロップは断る。ブラウザがデコードできない写真（Chrome・Edge の HEIC）は原本を送らず「Safari で開くか JPEG に書き出して」と出す（以前は原本のまま送られ、表示も縮小もできなかった）。DB 変更なし。392番）。
最終更新: 2026-12-09（**タスク・日報: アプリを開き直した直後も前回の内容をすぐ表示**（390番の続き。依頼元「2回目からは速くなった」）。本番ログでは起動直後の1回目の問い合わせが 0.3〜0.9 秒（接続の立ち上がり）、2回目以降 0.02〜0.1 秒。新部品 `src/lib/persistCache.js`（`loadPersisted`・`savePersisted`・`clearPersisted`）で、タスク（`Dashboard.jsx` の `boardCache`、キー `view_cache_v1:board`）と日報一覧（`ReportList.jsx` の `listCache`。日報＋直近6か月分の休館日・自主点検、`view_cache_v1:reports`）を localStorage に控え、起動直後に出してから取り直す。利用者 id が違う・7日より古い控えは使わない。`auth.js` の `logout`（401 時も）で消す。DB 変更なし。391番）。
最終更新: 2026-12-09（**タスク・日報画面の表示を速く**（依頼「タスク、日報画面の表示に少し待ちがある」）。計測: Supabase の API ログでは1往復 0.05〜0.5 秒（#229 で Worker をシドニーへ寄せた後も users の照合は平均 0.14 秒）、各 API は「利用者の照合→データ取得」の順番待ち、日報一覧は 日報→明細→写真・違反車両・残留塩素 と往復を重ね、月を変える・日報を閉じるたびに「読み込み中…」にして全期間（400件）を取り直していた。起動時の JS は 899KB（gzip 248KB）。DB 側の実行時間は 20ms 前後でインデックスは足りている（DDL 不要）。修正: (1) `worker/lib/http.js` の `verifyRequestAuth` が users の token_version・role を isolate 内に60秒覚える（`lookupAuthUser`。失効・権限変更の反映が最大60秒遅れる。取得済みの値だけ覚え、ほかの要求の Promise は共有しない）。(2) `/api/reports` と `/api/report` を PostgREST の埋め込み（`report_entries(...)`、`work_photos:report_photos(id)` ほか各1件まで）で1回の問い合わせに。(3) 祝日データを isolate 内に6時間覚える（`holidays.js`）。(4) `ReportList.jsx`: 日報（全期間）は月に依らず1回、休館日・自主点検は月ごとに取得して月をキーに保持（`listCache`。取得済みの月は即表示）、詳細を閉じたときなどは一覧を出したまま裏で取り直す。`Dashboard.jsx`: タスク・設定を `boardCache` に控え、画面に戻ったときは前回の内容をすぐ出して裏で更新。(5) `App.jsx`: ログイン・ポータル・タスク・日報以外の画面を `React.lazy` で分割（起動時の JS 345KB・gzip 105KB、CSS 183→105KB）。読み込み失敗（新しい版の公開後に古い版を開いたまま等）は `main.jsx` の `vite:preloadError` で1分に1回まで再読み込み。DB 変更なし。390番）。
最終更新: 2026-12-03（**設計書の追従**（依頼）。`docs/eworks-plan.md` に 14-4-2（11/25 の改修 #190〜#192）・14-5（12/2〜12/3 の交通費・印刷位置・画面の見直し #203〜#215）を追加し、冒頭の状態・7-1 会社の休日・9-2 `works_days`／`works_settings`・10-3 実装後の画面構成・12章 印刷位置・14-3-6 共通ルールを更新。この引き継ぎ書にも 381〜388番を追記。文書のみ。389番）。
最終更新: 2026-12-03（**eWorks 一覧表を画面の下端いっぱいまで**（依頼。PR #215）。新部品 `src/works/components/useFillHeight.js`: 表の箱 `.works-scroll` の max-height を、`.works-main` の下端（スマホは下部メニューの上）から実際の位置で計って決める（最小 240px、ResizeObserver で追従）。勤務一覧・スタッフ別・要確認・有給休暇の管理・スタッフ・出勤パターン・現場。DB 変更なし。388番）。
最終更新: 2026-12-03（**eWorks スタッフ一覧に「主な現場」、PC で横スクロールさせない**（依頼。PR #214）。主な現場は今日有効な勤務体系の `main_site_id`（今日より後に始まるものしか無い人はいちばん早いもの。`worker/lib/works/masters.js` の `attachMainSite`）。見出しを「出退勤」「休館日」に短縮・余白を詰め、主な現場と日報の担当名は折り返す（`.works-staff-table`）。同 PR で設定の「会社の休日」欄を削除（日報の休館日 `closedDaysInRange` に連動するので不要。DB 列は残置）。DB 変更なし。387番）。
最終更新: 2026-12-03（**eWorks 画面の共通配置と設定の即時保存**（依頼。PR #213）。各画面左上のタイトル（h1）を削除（メニューの反転で現在地がわかる）。新規追加（スタッフ・出勤パターン・現場・休暇申請）は画面右上の［＋］だけ（`components/AddButton.jsx`）。設定（`pages/Settings.jsx`）は保存ボタンを廃止し、選択・追加・削除はその場で、文字入力は入力が止まるか欄を離れたとき・画面移動時に保存（カードの見出しに保存の状態）。労務管理者は 1 人 1 行の選択＋ゴミ箱＋［＋］。DB 変更なし。386番）。
最終更新: 2026-12-03（**eWorks スタッフ別: サマリーをボタン行の右端へ**（依頼。PR #212）。予定○日・○時間・交通費計（`MonthSummary`）をボタンの最後の行の右端に移し、カレンダーを 1 行上げた。`Calendar.jsx`。385番）。
最終更新: 2026-12-02（**帳票共通: Safari のプレビュー「プリント」で上へ約 8mm ずれる件の補正**（依頼。PR #206〜#210）。Mac の Safari でアプリ内プレビュー（iframe の PDF）を「プリント」すると A4・100% でもページ全体が上へ約 8mm ずれる。新部品 `src/lib/printablePdf.js` の `createPrintablePdf(jsPDF, options)` を jsPDF の代わりに使い、A4 縦かつ Safari のときだけプリント用の PDF（`printBlob()`）の中身を 8mm 下げる。ダウンロード・共有の PDF（`output('blob')`）はずらさない。対象は A4 縦の帳票すべて（出勤簿・連絡票・ビルメン予定表・残留塩素・備品伝票・自主検査・検針写真・検針お渡し票・廃棄物）。A4 横はずらさない。新しい A4 縦の帳票も下の余白を 8mm 以上とってこれを使う。**失敗した方法**: PDF をやめてページ画像を HTML で印刷（#206〜#208）は Safari でずれが 3〜16mm と一定せず取り消し。スキル `print-and-pdf-download` の Gotcha 9（#211）。384番）。
最終更新: 2026-12-02（**eWorks 交通費・補足の欄で過去の入力を候補に**（依頼。PR #205）。`GET /api/works/days?staff_id=` が金額・補足それぞれよく使う順に最大 20 件を返し、`<datalist>` で出す（`components/FareDatalists.jsx`、`lib/fare.js` の `usePastFares`）。383番）。
最終更新: 2026-12-02（**eWorks 日別の交通費**（依頼「給与入力時に日別に交通費を入力できるように」。PR #204）。新テーブル `works_days`（staff_id × work_date で一意。`transport_fee` 円・`transport_note`。金額も補足も空なら行を消す。本番 migration `eworks_days_transport` 適用済み。テーブルが無いうちは空として読む）。入力は管理者のみ: スタッフ別の「交通費の入力」（`components/TransportMonth.jsx`。1 か月を 1 日 1 行、「勤務のある日に同じ金額を入れる」）と日の詳細の交通費欄。出勤簿の交通費欄・交通費計、勤務一覧の交通費計、スタッフ別のサマリーに表示。API は `worker/lib/works/days.js`。382番）。
最終更新: 2026-12-02（**eWorks 出勤簿: 直接プリントで見出しの上端が切れる**（依頼。PR #203）。画面のプレビューからブラウザで直接プリントするとプリンターの余白で上端約 8mm が切れ、有休付与日数の行や「出勤簿」の頭が欠けた。`AttendanceSheet.css` の見出しの字をすべて上端から 10mm 以上下へ。381番）。
最終更新: 2026-12-02（**検針: 月の半ばに検針したメータの請求対象期間**（依頼。380番）。検針データ xlsx の請求対象期間_自・至（`meterOutput.js` の新設 `billingPeriodMonth`）を、検針日が11日以降なら検針日と同じ月の1日〜末日に（10日までは従来どおり前月）。さくらテナントのガス・水道 01-A-G・01-A-W は月の半ばに検針して翌月度扱い。FileMaker は検針日を便宜上翌月1日にしていたが、アプリは実際の検針日のまま（突き合わせでは検針日付の1セルずつ違いが残る）。メータを限定せず日付で判定。DB変更なし）
最終更新: 2026-12-02（**検針: FileMaker との相違表で日付・時刻を日付・時刻の形で表示**（依頼。379番）。相違表（出力と報告・検針マスタの取込・照合の両方）で日付・時刻の列が Excel の通し番号（46327 など）で出ていたのを、`compareMeterOutput` が列の種類（出力セルの type）を `kind` で返し、共通の `formatCompareCell` で yyyy/mm/dd・hh:mm:ss に直す。DB変更なし）
最終更新: 2026-12-02（**検針: FileMaker の xlsx との突き合わせで検針時刻の相違を無視**（依頼。378番）。出力と報告（`MeterReport.jsx`）の検針データの突き合わせにチェック「検針時刻の相違を無視する」（既定オン）。写真ファイルの時刻の違いで FileMaker と揃わないことがあるため。オンの間は `compareMeterOutput` の `ignoreColumns` に `METER_TIME_COLUMN`（A20_検針記録データ::検針時刻）を渡して比べずセル数にも数えない。読み込んだ xlsx の行を保持し、切り替えると選び直さずに比べ直す。マスタ移行の確認（MeterImportPanel）は従来どおり全列。DB変更なし）
最終更新: 2026-12-02（**メール取得の処理ログが残らない回がある不具合の修正**（375番の確認中に発見）。返信検知などの自動ステータス変更があった回は、`pipeline.js` 末尾で処理ログを複数行まとめて insert する際、status_change 行に `level` が無く、PostgREST が欠けたキーを NULL で埋めるため NOT NULL 制約違反（400）で全行が弾かれ、取得サマリーの行も消えていた（12/2 8:00。取得位置の更新・通知は正常）。372番で level 列を追加して以降の不具合。insert 前に全行へ `level`（無ければ I）を入れるよう修正。DB 変更なし。377番）。
最終更新: 2026-12-02（**検針: 当月値を打つたびに1文字ずつ読み上げ**（依頼。377番）。検針の入力画面（`MeterMonth.jsx` の MeterEntry）で、当月値（外調機は2つめも）の欄に打った文字を `speech.js` の `speakTyped` で即読む（前の文字は止めずに続けて読む。数字・小数点・マイナスのみ）。新しく入った文字は `addedChars`（全角・半角は同じ文字とみなし、日本語入力の数字が半角に直されたときに二度読まない。消したときは読まない）。欄の下のチェック「打つたびに1文字ずつ読み上げる」で切り替え（localStorage `meter.speakEachKey`、既定オン）。離れたときの値全体の読み上げは従来どおり。DB変更なし）
最終更新: 2026-12-01（**検針: 当月値の未入力を黄色で警告・「。」で全角に戻る不具合**（依頼。376番）。検針一覧（`MeterMonth.jsx`）の当月値の欄が未入力なら黄色の枠と「未入力」（外調機は2つめが空なら「2つめ未入力」、`.meter-value-missing`）。数字の欄で日本語入力オンのまま小数点のつもりで「.」を打つと「。」になり、`src/lib/halfWidthInput.js` の数字・記号だけの判定（DIGIT_LIKE）から外れて変換中のまま残り、続く数字も全角になっていた。「。」「｡」「、」「､」も判定に含めて即座に確定させ、新設の `toHalfWidthInput` で「。」→「.」、「、」→「,」に直す（inputMode numeric/decimal/tel の全欄＝検針・廃棄物・古紙回収・設定など共通）。読み上げ（`speech.js`）と検針の保存時の数値化も同じ変換。DB変更なし）
最終更新: 2026-12-01（**メール取得の「最後まで完了していません」エラー（12/1 8:35 の E）の原因と修正**（依頼。373番の続き）。原因: 8:00 の巡回で新規タスクが4件でき、タスク1件ごとに送っていたプッシュ通知（購読一覧の取得1回＋端末3台への送信3回＝1件で4回、計16回）が外部リクエストの予算（budget）で数えられておらず、Cloudflare 無料プランの上限（1回50件）に到達。以降の返信検知・カレンダー・`last_fetch_at` 更新・処理ログの insert がすべて失敗し、8:00 の巡回はログ自体が残らなかった（Supabase の API ログで 23:00:29Z の通知送信を最後にリクエストが途絶えているのを確認）。8:35 の巡回で同じ5通を再取得したが、4件はタスク化済み・1件は業務外判定済みとしてスキップされ、二重タスク・再分類（Claude 課金）は無し。修正: 新規タスク（メール・カレンダー取り込み）の通知を巡回の最後（取得位置・処理ログを書いたあと）に1通へまとめて送る `notifyNewTasks`（push.js）に変更。件数によらず「1＋端末数」で済み、上限に当たっても失われるのは通知だけ。DB 変更なし。375番）。
最終更新: 2026-12-01（**廃棄物実測集計: 対象月の取り違え防止**（依頼。12/1 に11月分の集計表を12月の画面のまま取り込んだ）。入力タブの初期表示を毎月10日〔JST〕までは前月に。取込（Excel・手書き表の読み取り）の保存前に、シートの表題・ファイル名の年月／曜日欄／今日より後の日付を対象月と突き合わせ、怪しければ「○月として取り込む／このまま取り込む／やめる」の確認を出す〔`src/lib/wasteMonthCheck.js`・`WasteMonthWarning.jsx`、docs/waste-plan.md 10-12〕。誤って入った12月分102件〔11月分と全件同値・未確認の下書き〕は削除 SQL `/mnt/project-files/waste/delete_2026-12_misimport.sql` をユーザーが SQL Editor で実行。入力タブに「この月を削除」ボタン〔確認画面で件数・確認済み件数を出してから、確認済みも含めその月を全削除。DELETE /api/waste/records/month〕も追加。DB変更なし。374番）。

最終更新: 2026-11-25（**メール取得の「最後まで完了していません」エラーの原因と修正**（依頼。11/21 8:30・9:05 の E）。原因: その日最初の巡回（8:00）は夜間のメールで外部リクエストを多く使ううえ、1日1回の古い記録の掃除（delete 2回＋upsert）も同じ巡回の末尾に乗るため、関数の一番最後の `last_fetch_at` 更新だけが Cloudflare の上限（無料プラン1回50件）を越えて黙って失敗していた（エラーを見ていなかった）。ログは I で残るのに取得位置が前日夕方のまま→次の巡回で凍結検知の E。10/2〜11/21 に10回、いずれも 8:30〜9:05、次の巡回か次々回で自然に回復していた。同じメールの再分類・二重タスクは無し（タスク・業務外判定とも重複0件、処理済みはIDだけで本文前にスキップ）。修正: `last_fetch_at` の更新を操作ログの insert より前（手順6）へ移して失敗したらエラーとして記録、掃除は `cleanupOldRecords`（pipeline.js）として日本時間3時の `runDailyJobs` へ移した（`cleanup_done_on` は使わなくなった）。DB 変更なし。373番）。
最終更新: 2026-11-25（**処理ログにステータス（I:情報／W:警告／E:エラー）を追加し、警告・エラーを管理者へ通知**（依頼）。`activity_logs.level`（既定 I）と `notified_at` を追加、種目に `system`（システム）を追加し、旧「エラー」種目は ステータスE＋本来の種目へ移した（DDL は `/mnt/project-files/logs/add_activity_log_level.sql` をユーザーが SQL Editor で実行。切り替え中に古い Worker が `log_type='error'` で書いても E になるトリガー付き）。通知は `worker/lib/alerts.js` の `notifyPendingAlerts`: 5分ごとの巡回で `notified_at` が空の W/E を拾い、設定画面「管理者通知（警告・エラー）」で選んだ人（settings `admin_alert_user_ids`。空なら通知オンの全端末）へ Web Push を1回にまとめて送る。同じ内容（数字を除いて同じ文面）は6時間鳴らさない。在庫警告・AI利用の上限到達は書き込む側で通知済みなので `notified_at` 入りで W を記録。メール取得は失敗＝E、「次回へ繰り越し」「外部リクエストが上限に近い」だけなら W。自動バックアップ（backup.yml）は 成功＝I、トークン期限30日以内＝W（ログは毎日、通知は残り30/14/7/3/1/0日だけ）、失敗＝E（トークンが無効なら理由を添える）。接続文字列の組み立てを最初のステップへ移した＝11/25 のようにバックアップ先の取得で落ちても E が残る。デプロイ（deploy.yml）の失敗も REST で E を記録。日本時間17時台の最初の巡回で、成功したバックアップが36時間以上無ければ W。処理ログ画面（/logs）にステータス列・絞り込み・「確認済みにする」（settings `admin_alerts_seen_at`）、ダッシュボード（/portal）に通知先の人だけ未確認件数の帯。API: GET /api/admin-alerts（?users=1 で通知先候補）、POST /api/admin-alerts/seen・/api/admin-alerts/test。費用は無料〔Web Push。巡回の外部リクエストは平常時 1回増えるだけ〕。372番）。
最終更新: 2026-11-25（**eWorks 労務管理者と休暇申請の承認・通知**（依頼）。設定に「労務管理者」（スタッフから複数選択。`works_settings.labor_manager_ids uuid[]`、本番 migration `eworks_labor_managers` 適用済み）。休暇申請の承認・却下は労務管理者だけ（未設定なら管理者全員。自分の申請はほかの労務管理者、ほかにいなければほかの管理者。`leave.js` の `canDecide`、一覧の各申請に `can_decide`）。本人が申請したら労務管理者（いなければ管理者全員）へプッシュ、承認・却下・取り消しは本人へプッシュ（`notifyNewRequest`・`notifyDecision`）。`/api/works/alerts/count` に `leave_requests`（承認待ちの休暇申請）を加え、左メニュー・下部メニューの「有給休暇の管理」に件数。通知から `/leave?tab=requests` で申請タブを開く。371番）。
最終更新: 2026-11-25（**eWorks 有給休暇の管理の見た目の調整**（依頼。369番の続き）。一覧: 今の期間は「From〜」、列を 取得→（特別）→（今月）→残日数→期末で消滅→年5日義務 の順に（（今月）は有休の日数、特休があれば「（特n）」）。「＋紙の申請書を入力」→「＋申請書から転記」。詳細: 取得〜（付与）の縦罫線をキー列と同じ inset の細線に、右の表は見出し「取得日一覧」・上に「（取得計：n日）」で左の表と上端をそろえた。`Leave.jsx`・`LeaveRequestForm.jsx`・`works.css`、DB 変更なし。370番）。
最終更新: 2026-11-25（**eWorks: 勤務一覧・日の詳細・スタッフ一覧・要確認・有給休暇の詳細の改修**（依頼）。勤務一覧（`Monthly.jsx`）: 「休館日勤務」列→「出退勤の入力」（QR/本人/管理者）、実績入力の右に「予実差異」（実績 actual_minutes − 予定 minutes の合計。今日より前で実績がそろわない日は実績 0 として数える。月が終わって 0 でなければ赤の太字）、「手で変更」「予実差異」「要確認」の見出しに「?」の説明（新部品 `components/HelpTip.jsx`、body に fixed で出す）。行の「出勤簿」→プリンタのアイコンだけの目立つボタン、「作り直す」→青い文字の「予定再作成」（右へ）。スタッフ別も同じ。日の詳細（`Calendar.jsx` の DayModal）: 「変更」「削除」を予定の行の右端に、「休暇を申請する」（コーヒーカップ）を見出しの右（`Modal` に headExtra）、「＋この日に予定を追加」は廃止（予定が 1 件も無い日だけ「＋ 予定を追加」を残す）。実績の入力（`ActualEditor.jsx`）: 時刻は日報と同じ `TimeInput`（900→9:00）、「←予定通り」を時刻の右に、管理者がほかの人の分を入れるときは「代理入力理由」を常に表示（`/api/works/actuals` と `/actuals/plan` に note、打刻の記録の備考は「代理入力（理由）」）、保存は枠の右下。予定の変更の時刻も TimeInput。「＋ 出勤・退勤を代理で入力」（/api/works/punch/proxy、30 分丸め）の画面は廃止（API は残置）。スタッフ一覧にフリー検索、要確認の期間の既定を前月に。有給休暇の詳細（`Leave.jsx`）: 期間は「From〜」、取得・（繰越）・（付与）を縦罫線で囲みマイナス表示（取得だけ太字）、「期間末に消える」→「期末で消滅」（一覧も）、右に有給休暇取得履歴（全期間の取得日、特休は（特）、期間の区切りは太線）。DB 変更なし。369番）。
最終更新: 2026-11-25（**日報: 日曜・祝日を自動で休館日に**（依頼「土日祝はほぼ例外なく休館日」。本番データでは土曜は2024年以降ほぼ毎週日報があるため、自動の対象は日曜・祝日〔`worker/lib/closedDays.js` の `AUTO_CLOSED_WEEKDAYS`、土曜を足すなら `[0, 6]`〕）。休館日の一覧（GET /api/report/closed-days?month=）と eWorks の予定作成（plans.js の会社休日）が `closedDaysInRange` を通り、closed_days の行に加えて「日曜・祝日のうち、日報・自主検査表の記録が無く、解除もしていない日」を休館日として返す。自動の休館日は closed_days に行を作らない。日報一覧・自主検査表の「休館日を解除」で日曜・祝日を解除すると settings キー `report_open_days`（JSON `{dates:[...]}`）に残り、例外的に開館する日として自動に戻らない。「休館日」を押し直すとその記録は消える。祝日は従来どおり holidays-jp の静的JSON（無料）で、取れないときは日曜だけで判定。自主検査の入力ウインドウの「日曜・祝日なら休館日スイッチを既定でオン」は不要になったので外した。DB変更なし。368番）。

最終更新: 2026-11-24（**eWorks: 左のサイドバー（ロゴ）と右のボディ（画面タイトル）の上端の段差をなくす**（依頼）。上端の藤紫の帯（4px）がサイドバーだけに付いていて、右のボディとの間に 4px の段差があった。帯を `.works-shell` の border-top に移して画面の幅いっぱいに 1 本に（iPhone 幅〔640px 以下〕は従来どおり帯なし）。あわせてサイドバーの上の余白を 16→24px にし、ロゴ「eWorks」と画面タイトル（例「スタッフ別」）の上端・高さを揃えた（どちらも上から 28px・高さ 32px）。`src/works/works.css` のみ、DB 変更なし。367番）。

最終更新: 2026-11-24（**eWorks 出勤簿: 実績入力のある区間は「テレワーク」も濃い字に**（依頼）。`AttendanceSheet.jsx` の作業内容 2 列目に、現場名と同じく実績がそろった区間で `is-actual` を付けた。366番）。
最終更新: 2026-11-24（**eWorks: 出勤簿（入力用の印刷フォーム）を代理入力の人へ一括・個人で出力**（依頼。FileMaker「出勤簿（新2022）」の様式を再現）。勤務一覧（/monthly）に「出勤簿を一括印刷（代理入力 N名）」＝`works_staff.punch_method='proxy'` の在籍・休職の全員を 1 つの PDF（1 人 1 ページ）、各行と「スタッフ別」（/calendar でスタッフを選ぶ）に 1 人分の「出勤簿」ボタン。予定の時刻・時間・現場は薄い字（本人がこの上に手書き）、出勤・退勤がそろった区間は実績を濃い字で、見出しは実績 0 件なら「予定」・あれば「実績」。有休の内訳はその月の末日時点（`leaveSummary`）。部品 `src/works/components/AttendanceSheet.jsx`・`.css`・`useAttendanceSheetPdf.jsx`、API `GET /api/works/attendance-sheet?month=&staff_id=<id|proxy>`・`/api/works/pdf-preview`（`worker/lib/works/sheets.js`。タスク管理の inspection-pdf-preview と同じ方式、保存先 report-photos の `works-pdf-preview/`、10MB まで・JPEG で 1 人約 0.4MB）。プレビューはタスク管理の帳票と同じ `AttachmentPreview`（共有・ダウンロード・プリント）。そのため `.attachment-preview-*` の CSS を KanbanBoard.css → `src/components/AttachmentPreview.css`、`.pdf-busy-*` を Dashboard.css → `src/components/PdfBusyOverlay.css` に切り出し（中身は同じ）。予定の読み込みを `plans.js` の `loadMonthShifts` に共通化。残業・休日・交通費・手当・皆勤は空欄（月締め〔Phase 5〕で計算）。DB 変更なし。365番）。
最終更新: 2026-11-24（**廃棄物・古紙回収を「入力｜年度集計｜過去推移」のタブ構成に**（依頼）。廃棄物（/waste）: タブ名「月別」→「入力」、入力表の見出し行を固定（古紙回収と同じく画面を縦 flex にして `.waste-month-wrap` 自身を縦スクロール。sticky-header-overflow-trap の対策B）、年度集計の上の年度合計カードを削除（グラフと重複）。古紙回収（/paper）: 入力タブは入力表だけ、上にあったサマリ・グラフは年度集計タブへ。年度集計・過去推移の中身は両画面共通の `YearSummaryPanel`・`HistoryPanel`（`src/components/YearCompareCharts.jsx`）。過去推移＝記録のある最初の年度から今年度までの年度合計の縦棒（最新年度は推計を点線枠、12か月そろわない年度は薄い棒＋「nか月分」、前年度比はそろった年度とだけ比べる）。データは新 API `GET /api/waste/monthly-totals`・`GET /api/paper/monthly-totals`（全期間を1000行ずつ必要な列だけ読み、Worker で月合計にして返す。DB 変更なし）。364番）。
最終更新: 2026-11-24（**古紙回収・廃棄物に前年比較のグラフ**（依頼）。新部品 `src/components/YearCompareCharts.jsx`・`.css`（月別＝当年度と前年同月の横並びの棒／年間合計＝前年度と比べる横棒）と `src/lib/yearCompare.js`（年度が終わっていない最新年度は「締まった月＝今月より前で実績のある月」の月平均×12 を推計値とし、点線枠で表示、枠内の塗りは現時点の実績）。古紙回収（/paper）は画面上部のサマリの月別グラフを差し替え、年間合計の比較を追加（前年度の記録も読む）。廃棄物（/waste）は「年度集計」タブにグラフ2つと表の「前年同月」「前年比」列を追加。あわせて `GET /api/waste/records?fiscal_year=` が Supabase の1000行上限で切れていた（2025年度は1342行あり2〜3月が欠けていた）のを1000行ずつ分けて読むよう修正。363番）。
最終更新: 2026-11-24（**残留塩素: BKB塩素注入レベルを管理項目に追加し、推移グラフに棒で重ねる**（依頼）。BKBの水道水に塩素を注入する機器の設定値を「変更日・変更後の値」の履歴で持つ。保存先は新テーブルではなく `settings` のキー `chlorine_bkb_injection_levels`（JSON `{levels:[{date,level}], updated_at, updated_by, updated_by_name}`。SQL Editor 作業を不要にするため）。キーが無いうちは依頼時の初期値11件（2025-07-08→10 … 2026-11-10→12。`worker/lib/reports.js` の `CHLORINE_INJECTION_INITIAL`）を返し、最初の保存で書き込まれる。API は `GET/PUT /api/report/chlorine/injection-levels`（PUT は一覧の丸ごと置き換え・owner 等の閲覧専用ロールは 403）。画面は残留塩素画面のグラフ見出し右の「BKB塩素注入レベル」ボタン→`src/components/ChlorineInjectionModal.jsx`。グラフ（`src/components/ChlorineChart.jsx` の `bars`）は各月末時点（今月は今日時点）の値を薄い黄色の棒で右軸（5刻み）に描き、折れ線より背面。月内の変更はツールチップに並べる）
最終更新: 2026-11-24（**自動バックアップ（Daily backup）の失敗を修正**（依頼。2026-11-22 の実行が「Storageのファイル本体を取得」で exit code 1）。原因は `.github/workflows/backup.yml` の `encoded_name=$(echo "$row" | jq -rn ...)`: `jq -n` は標準入力を読まないため、jq が先に終わると echo が「write error: Broken pipe」で失敗し、`set -euo pipefail` でステップ全体が落ちる（タイミング次第で起きる競合。332件目までの途中で発生）。echo のパイプをやめて `--argjson` だけで渡すように、bucket_id・name の取り出しも `<<<` に。DB ダンプ自体はこの回も成功していたが、コミット前に止まったためバックアップ先には反映されていない。362番）。
最終更新: 2026-11-17（**数値の入力欄をすべて日本語入力オンでも半角で入るように**（依頼。古紙回収の重量欄で、かなモードのまま打つと入らなかった）。原因は `type="number"` の欄: 日本語入力オンで打った全角の数字はブラウザが捨てて空欄になり（Chromium で再現）、`src/lib/halfWidthInput.js`（検針で入れた全角→半角の仕組み。346・347番）の対象外だった。アプリ内の `type="number"` 22か所をすべて `type="text"`＋`inputMode="numeric"／"decimal"` に置き換え（min/max/step は外した。範囲や整数の確認は各画面の保存処理がもともとしている）: 古紙回収の重量（`Paper.jsx`）・廃棄物の重量（`Waste.jsx`）・備品の入庫/出庫の数量・備品マスタの備品ID/表示順/警告数量・備品カテゴリの表示順（入力中は文字のまま持ち保存時に数値化）・ビルメン作業マスタの作業マスタID/表示順/何年に1回/起点の年・業務マニュアルの No・安全なリンクで共有の有効期限/開ける回数・メール送付管理の雛型の表示順・設定の取得時間帯/頻度/アーカイブまでの日数・API利用上限・テナントマスタの収容人数。あわせてテナントマスタの代表電話番号・会社電話番号を `inputMode="tel"`（半角変換の対象）に。日付・時刻（`type="date"/"time"/"month"/"datetime-local"`）はブラウザの部品が数字しか受け付けないので変更なし。確認は Playwright（Chromium の IME 入力を CDP で模擬）で、text＋inputMode の欄は「１」「２」「３」→ 123、number の欄は空欄になることを確かめた。361番）。
最終更新: 2026-11-16（**メール送付管理: ガス検針票の送付メールを雛型に／表題を「メール送付管理」に改名**（依頼）。ホームのタイル・PCヘッダの見出し・ビルメンのメニュー・エラー文の「テナントへのメール」を「メール送付管理」に（URL は /tenant-mail のまま）。「雛型」タブにガス検針票の送付メール（バッジ「検針」）を出し、宛先（TO）・CC・件名・本文・返信先を登録・修正できる。**DB 変更なし**: 中身は従来どおり `settings` の `meter_mail_gas_*`（`GET/PUT /api/meter/mail-settings?kind=gas`）で、画面側で疑似雛型（id `meter-gas`）として扱う（`src/pages/TenantMail.jsx` の `GAS_TEMPLATE_ID`）。「メール作成」タブで選ぶと宛先・件名を表示し、作成は検針の「ガス・水道」画面から（スキャンを添付するため）と案内。検針の「ガス・水道」画面のカード（`src/components/MeterMailCard.jsx`）の「宛先・件名・本文を変える」は `/tenant-mail?tab=templates&edit=meter-gas` へのリンクに（提出メール〔kind=report〕は従来どおりカード内で編集）。360）
最終更新: 2026-11-13（**備品: 旧FileMakerで受け取った署名を画像ファイルから取り込む**（依頼。誤って旧システムで出庫〜署名を入力してしまった記録の移行のため）。出庫・設置記録のモーダル（テナント設置・未署名）に、**staff（閲覧専用・備品出庫限定以外）だけ**「画像ファイルから取り込む（旧システムの署名の移行用）」ボタン（`src/components/EquipmentOutForm.jsx`）。PNG・JPEG を選ぶと `signatureFileToPng`（`src/lib/equipment.js`。白背景・長辺600px以下の PNG に変換）でプレビューし、受領日時（旧システムの受領タイムスタンプ。空なら今）を入れて「記録する」。`POST /api/equipment/signature` は `signed_at` を任意で受け取る（staff 以外が送ると 403。当初 admin 限定にしたが admin の利用者がいなかったため同日 staff に変更）。移行の手順: 新システムで同じ内容の出庫を入力 → 署名画像を取り込む → 旧FileMaker側の記録は削除（請求の二重を避ける）。359）
最終更新: 2026-11-13（**備品画面の表示調整**（依頼）。`src/pages/Equipment.jsx` の「無効品込み」を既定オフに（2026-10-01 に既定オンにしたのを戻す）、ラベルの文字を明細行（`.ui-table` の `--fs-base`）と同じ大きさに（以前は `--fs-sm`）。「修理伝票を出力する場合は「年月順」表示にして下さい」の注釈を「無効品込み」の右から並べ順ボタン（備品順／年月順）の真下へ移動（`.equipment-view-group` で縦に積む。PC幅だけ表示は従来どおり）。358番）。
最終更新: 2026-11-11（**日報詳細の写真のコメント欄を自動伸縮に**（依頼）。`src/components/ReportPhotos.jsx` のコメント欄を作業記録と同じ `AutoGrowTextarea`（既定1行・改行や文章量に合わせて高さが伸びる、幅が変わっても測り直す）に。`.photo-comment` の固定高さ 44px と手動つまみ（resize: vertical）をやめ、resize: none・overflow: hidden。357番）。
最終更新: 2026-11-11（**廃棄物の手書き表: Claudeのチャットで読み取った結果の貼り付けを既定に**（依頼。APIクレジットの節約・読み直しのたびの費用を避けるため）。「手書き表の読み取り」のモーダルに読み取り方法の切替（既定「チャットで読み取る」＝依頼文をコピー→チャットに写真と送る→返ったCSVを貼り付け→同じ確認画面。「アプリで読み取る」はクレジット使用と明記して残した）。`src/lib/wasteChatImport.js`（`buildWasteChatPrompt`・`parseWasteChatText`。依頼文は API 用の `buildWastePhotoPrompt` と内容を揃える）。詳細は docs/waste-plan.md 10-11。356番）。
最終更新: 2026-11-11（**廃棄物: 手書きの集計表を撮影してAIで読み取る**（依頼。日々の記録が紙の手書きになったため）。廃棄物画面のヘッダに「手書き表の読み取り」ボタン（`src/components/WastePhotoImportModal.jsx`）。対象月を選び撮影（またはライブラリ）→ AI が日×1〜7階と手書きの「合計」欄を読む（`POST /api/waste/photo/recognize`。画像はJSONに包まず本文で送る。`worker/lib/waste.js` の `handleWastePhotoRecognize`）→ 同じ画面の表で確認・訂正（各階の和と合計欄が合わない日は赤、AIが自信のない欄は黄色）→「登録する」で Excel取込と同じ `/api/waste/records/import`（未確認の下書き。source は 'excel' のまま＝DDL不要）。写真は保存しない。**モデルはこの読み取りだけ Claude Opus 5.5**（`worker/lib/ai/anthropic.js` の `WASTE_PHOTO_MODEL`。9月の初版は Haiku 4.5 で失敗した）、長辺2576px（`imageResize` の `waste`）、構造化出力、effort medium、server-side fallback。1回約$0.05〜0.15（約8〜25円）で、既存の Anthropic 前払いクレジットから引かれ、1日の上限・従量課金事項（廃棄物の列）に計上。Excelアップロードは残した。詳細は docs/waste-plan.md 10-10。**未確認: 実際のAPIでの読み取り精度**（APIキーが無い環境のため、模擬APIの Playwright で画面と登録の流れのみ確認）。355番）。
最終更新: 2026-11-11（**検針の手直し**（依頼）。検針一覧の「検針マスタ」ボタンを濃いグレー地に（マスタ管理の入口と分かるように。`src/styles/ui.css` の `.btn-plain.is-master`）。お渡し票の表の内部罫線を細く（外枠 1.8px・内部 0.6px のグレー。html2canvas は border-collapse の細線を太く描くため separate＋右・下の線だけに。`public/print/meter-gas.css`）。354番）。
最終更新: 2026-11-10（**検針 Phase 4＝ガス・水道のお渡し票 PDF・ガス検針票メールの Gmail 下書き**（依頼）。`/meter/:月度/gas`（`src/pages/MeterGas.jsx`。検針一覧のヘッダに「ガス・水道」ボタン）。
①**お渡し票**（メータ検針報告書。`src/lib/meterGasPdf.js`・`public/print/meter-gas.css`）: ガス・水道のメータを持つテナントごとに A4 縦1枚（上がテナント様用・下が控）。今月の検針値・今月の使用量・前月の使用量は検針一覧と同じ `buildMonthRows`。PDF はアプリ内プレビュー（kind `meter-gas`）から印刷・ダウンロード。
②**ガス検針票の送付メール**: スキャンした検針票（PDF・JPEG・PNG）を選ぶかドラッグ →「Gmail に下書きを作る」（`POST /api/meter/gas/draft`）。宛先・件名・本文は `settings` の `meter_mail_gas_*`（`/api/meter/mail-settings?kind=gas`）。提出メールと画面のカード（`src/components/MeterMailCard.jsx`）・サーバーの処理（`worker/lib/meter.js` の `MAIL_SETS`・`createMeterDraft`）を共通化。添付は1つ10MB・合計25MBまで。
**確認**: 本番の 11月度（10/16 検針）の値で ガス 7,037.0／68.0／63.0・水道 4,514.0／28.0／31.0 ㎥ が出ること、PDF の見た目、下書きへの添付2つ・設定の kind=gas、提出メール（Phase 3）が変わらず動くことを模擬 API の Playwright（PC・iPhone 幅）で確認。**宛先の登録と Gmail への実際の下書きは本番で依頼元が行う**（6章）。DB の変更なし。353番）。
最終更新: 2026-11-10（**検針 Phase 3＝空調データの取込・検針データ／修理データの xlsx・提出メールの Gmail 下書き**（依頼）。
①**空調データ**（`/meter/:月度/aircon`。`src/pages/MeterAircon.jsx`・`src/lib/meterAircon.js`）: 空調集中コントローラの CSV（Shift_JIS。例 20260901_20260930.csv）を選ぶかドラッグ → 期間・月度・台数・合計を確かめてから取込（`POST /api/meter/aircon`。開始日の翌月度に入れ、CSV に無い室内機の古い行は消す）。室内機の割当てメータは取り込んだ時点の検針マスタから引いて保存（FileMaker の「割当先メータ最新化」＝取り込み直し）。一覧はメータごとの昼間Wh・請求用kWh、行を開くと室内機の内訳、マスタの今の割当てと違う室内機・割当ての無い室内機は警告。開始日が1日でない・日数が月の日数と違う・開いている月度と違うときも警告。
②**出力と報告**（`/meter/:月度/report`。`src/pages/MeterReport.jsx`）: 出力前の確認（当月値の無いメータ・空調データの有無）、**検針データ_yyyy年m月分.xlsx**（47列。`buildMeterOutput` の結果を `src/lib/meterXlsx.js` が雛形 `public/templates/meter-data.xlsx` に書く）と FileMaker の xlsx との全セル突き合わせ、**修理データ_yyyy年m月分.xlsx**（7列。`GET /api/meter/repair`＝検針月度の前月のテナント設置分。`worker/lib/equipment.js` の `summarizeTenantBilling`・`loadTenantRepairBilling` を FileMaker 向け API と共用）、**提出メール**（`POST /api/meter/report/draft`。xlsx 2つを添付した下書きを共有 Gmail に作る。送信はしない）。宛先 TO・CC・件名（%YYYYMM% →「2026年10月」）・本文・返信先は画面の「宛先・件名・本文を変える」で `settings` の `meter_mail_*` に保存（`GET/PUT /api/meter/mail-settings`。個人のアドレスなので `GET /api/settings` からは外した）。
雛形の xlsx は FileMaker の出力から見出し行と書式だけを残したもの（シート名「分」「修理伝票」、データ行の書式は列ごと＝列番号＋5、空欄はセルを出さない）。`worker/lib/mime.js` の `buildMimeMessage` に `cc`・`attachments`（複数添付）を追加。検針一覧のヘッダに「空調データ」「出力と報告」ボタン。
**確認**: 2026年10月分を移行データで書き出した xlsx を openpyxl で読み、FileMaker の xlsx と全セル一致（既知の 11-A 退去済みの1セルのみ。`node scripts/verify-meter-output.mjs … --write-xlsx`）。修理データは本番の出庫データ（9/28 大昭和 FLR40SW 4本）で FileMaker の xlsx と一致。空調CSV原本の取込・画面（PC・iPhone 幅）・下書きの添付2つは模擬 API の Playwright で確認。**Gmail への実際の下書き作成と、宛先の登録は本番で依頼元が行う**（6章）。DB の変更なし。352番）。
最終更新: 2026-11-04（**写真の日時を EXIF の撮影日時に**（依頼）。日報の作業写真（`ReportPhotos.jsx`）・違反車両の写真（`ReportParkingViolations.jsx`・`ParkingViolationDetail.jsx`）の `taken_at` を、ファイルの更新日時（`lastModified`）から、縮小前の元ファイルの EXIF 撮影日時（DateTimeOriginal。無ければファイルの日時）に。残留塩素・検針の取込で使っていた `src/lib/photoDate.js` の `readPhotoDate()` を共通で使い、秒まで持つように・HEIC など JPEG 以外の EXIF も読むようにした（合成した JPEG・EXIF なし・HEIC 相当で確認）。iPhone のライブラリから選ぶと `lastModified` が選んだ時刻近くになり、11/4 の作業写真2枚が 12:58 と記録されていた（実際は 11:19 頃）。**保管済みの写真は縮小済みで EXIF が残っていないため過去分は自動補正できない**（必要なら写真を削除して追加し直す）。設計書 4-11。**依頼元から「OKです」との回答を得た**。351番）。
最終更新: 2026-11-04（**検針の「保存する」でも読み上げない**（依頼）。値の入力画面の「保存する」は保存後に読まず、押し始め（pointerdown）で印を立てて欄から離れたときの読み上げも止める（「保存して次へ」と同じ）。読み上げは欄から離れたときと♩ボタンだけ。350番）。
最終更新: 2026-11-04（**検針の前月比の表示を増減の割合に**（依頼。読み上げと揃える）。`formatRatio`（src/lib/meterMonth.js）が 今月÷前月 ではなく増減を「+20%」「-100%」「0%」で返す。検針一覧と値の入力画面の両方。要確認の黄色の判定（比が 1.5 以上・0.5 以下）は変えていない。348番の「確認中」はこれで決着。349番）。
最終更新: 2026-11-04（**検針の読み上げで「前月比」と言わない**（依頼）。`ratioToSpeech` は「20パーセント増加／減少」「変化なし」「未使用のまま変化なし」だけを返す。画面の前月比（今月÷前月。0% は今月の使用なし）と読み上げ（増減の割合。同じとき 100パーセント減少）の食い違いはユーザーに確認中。348番）。
最終更新: 2026-11-04（**数字の欄を打った瞬間に半角に・検針の読み上げと Enter の不具合**（報告・依頼）。①`src/lib/halfWidthInput.js`: 日本語入力がオンのまま数字・記号を打つと、変換中の文字が数字・記号だけならその場で欄から一瞬外して戻し（blur→focus。この間の focus/blur 系イベントは window の capture で止めて画面側に届けない）、IME に確定させてすぐ半角に直す（カーソル位置は末尾からの距離で戻す）。ひらがな・英字の変換は従来どおり確定後に直す。②検針の値の入力: 全角の数字で欄を抜けると読み上げが空になっていた → `digitsToSpeech` で半角に直してから読む。日本語入力の確定の Enter（Safari は isComposing が false・keyCode 229）で「保存して次へ」が効いていた → keyCode 229 では保存しない。Chromium の CDP（Input.imeSetComposition）で、1文字ごとに半角になる・途中に挿入してもカーソルが保たれる・focus/blur が画面側に漏れない・TimeInput も動くことを確認。Safari の実機は未確認。347番）。
最終更新: 2026-11-02（**検針の一覧・読み上げの見直しと、数値・時刻の入力欄の全角→半角**（依頼）。①検針一覧（/meter/:月度）の機能ヘッダのボタンを「写真の取込」「写真一覧PDF」「検針マスタ」の順にし、写真の取込だけ青地（`ui.css` の新しい `.btn-plain.is-primary`。iPhone 幅でラベルを隠す動きは .btn-plain のまま）。②値の入力画面: 「保存して次へ（Enter）」では読み上げない。読み上げに前月比を付ける（`src/lib/speech.js` の `ratioToSpeech`・`speakValue` の `suffix`。詳細は docs/meter-plan.md 3-3）。③**アプリ全体**: `src/lib/halfWidthInput.js` を main.jsx で登録。inputmode が numeric/decimal/tel・type=tel・data-halfwidth の input で、全角英数記号を半角（ー・−などは -）に直す。IME の変換中は触らず確定後（compositionend の次の tick）に1回だけ直すので二重入力にならない。直接の入力・貼り付けは window の capture で React より先に直す。値は HTMLInputElement の本来の setter で書く（React に変化を気づかせるため）。`TimeInput` は変換中に数字以外を消していたため、変換中は打った文字をそのまま持つように。type=number・date・time・month はブラウザの部品が受け付けるもののみで対象外（Chromium では type=number に全角を確定すると半角の数として入ることを確認。Safari は未確認）。Playwright の CDP（Input.imeSetComposition）で変換確定・2回目の変換・直接入力・TimeInput を試し、二重にならないことを確認。346番）。
最終更新: 2026-11-02（**テナントマスタの一覧: 正式名称を折り返さず、略称の列を部屋番号に**（依頼）。`src/components/TenantTable.jsx`・`.css`（テナントマスタ画面と検針マスタのテナントタブで共通）: 正式名称のセルを `white-space: nowrap`、略称の列を「部屋番号」に置換。部屋番号は新規 `src/lib/tenantRooms.js` の `tenantRoomNumbers`（元の値はテナント一覧表の Excel と同じ順＝profile.room_label → 旧テナントコード → 同じ階のメータの部屋番号。それを数字だけにして「、」区切り。21-23・21〜23 は 21、22、23 に開く。12-A は 12A のように枝番の英字は残す。玄関など数字の無いものは除く）。Worker（`worker/lib/meter.js` の `withRoomNumbers`）が `/api/meter/masters`・`/api/meter/tenants`（GET・保存の応答）・`/api/equipment/tenants` の各テナントに `room_numbers` を付けて返す（備品の API は profile を読むが返さない）。Worker が `src/lib/tenantRooms.js` を import する初めての例（依存の無い純粋な関数だけ置くこと）。`tenantListExport.js` の部屋番号の決め方も同じ関数に寄せた（出力は従来どおり「・」区切り）。345番）。
最終更新: 2026-10-30（**日報の作業記録の入力欄を自動伸縮に**（依頼）。新部品 `src/components/AutoGrowTextarea.jsx`（内容に合わせて高さを伸び縮み。値の変化と横幅の変化〔ResizeObserver〕で測り直す。高さは CSSOM で入れるので本番 CSP でも効く）を `src/pages/ReportDetail.jsx` の作業記録に使い、既定を1行（rows=1。従来は2行固定）に。`Dashboard.css` の `.entry-content` は `resize: none; overflow: hidden`（手動のつまみは出さない）。閲覧のみ（readOnly）でも全文が見える。344番）。
最終更新: 2026-10-29（**340〜342番を設計書へ反映**（依頼）。`docs/task-management-spec-cloudflare.md`: 4-21「テナントへのメール」を新設（画面3タブ・宛先の決め方・`tenant_mail_templates`・API・費用）、ダッシュボードの「その他機能」に業務マニュアル・テナントへのメール、API 一覧に `/api/tenant-mail/*` と `/api/bilmen/mail/settings` の変更、4-20 に共有の入口（プレビューのヘッダ・ハンバーガー）。`docs/bilmen-plan.md`: 4-1 の実装との差と 5-6 メール設定に合流の注記。`docs/meter-plan.md` 11章: PDF のプレビュー方式・共有の入口・テナントの修正画面の配置。343番）。
最終更新: 2026-10-29（**テナントマスタの PDF をプレビュー方式に**（依頼）。テナント一覧表（PDF）・緊急連絡先一覧表（PDF）は、ビルメンの日程表と同じく PDF を作ってアプリ内のプレビュー画面（AttachmentPreview）に出す方式に（従来はブラウザの印刷を直接開いていた。`printTenantListPdf` は削除し、PDF は共有と同じ `buildTenantListPdfFile`＝html2canvas＋jsPDF の画像 PDF。プレビューの一時保存の種類に `tenant-list` を追加＝worker/lib/reports.js）。日付を聞くのは従来どおり。「安全なリンクで共有」はプレビュー画面のヘッダへ移し、見ている PDF をそのまま共有（`SecureShareModal` の `preset`。書類・日付は選ばせない。プレビューの上に重ねる `.is-over-preview`）。「共有リンクの一覧」はハンバーガーメニュー（AppHeader。テナントマスタ・検針マスタの画面で社員だけ）へ。342番）。
最終更新: 2026-10-29（**テナントへのメールのメール作成画面の配置と、テナントマスタの修正画面の見直し**（依頼）。①メール作成（`src/pages/TenantMail.jsx`・`TenantMail.css`）: 本文を広くとるため、1行目＝雛型（左1/3）とその右に返信先 → 横幅いっぱいの区切り線 → 左1/3＝件名・宛先（BCC。切れてよい）、右2/3＝本文のみ。本文の見出しの右に「（雛型を変更する場合は雛型タブから）」を付け、本文の下の注釈と「有効なテナントのうち N 件は…」の警告は削除（宛先・返信先タブの一覧の「未登録」はそのまま）。②雛型タブの明細を白地＋濃い罫線にしてページの地と区別。③テナントの修正（`src/components/MeterTenantForm.jsx`・`Meter.css`）: 見出しの「（社員のみ）」を削除。基本情報・緊急連絡先をそれぞれ枠で囲み淡い緑の地に（`.tenant-form-box`）。更新情報（一覧表）・修正に関する備考を基本情報の枠の一番下へ。最終変更日付・事項（連絡用）と説明をフッタへ移して常に見えるようにし、保存は同じ行の右端。キャンセルは削除（右上の × で閉じる）。341番）。
最終更新: 2026-10-29（**テナントへのメール（雛型からの一斉メール）**（依頼）。件名・本文の雛型を複数登録し（新テーブル `tenant_mail_templates`。マイグレーション `add_tenant_mail_templates`）、選んだ雛型から「今日の時点で退去していないテナントの案内メールの宛先」全員を BCC にしたメールを作る新画面 `/tenant-mail`（`src/pages/TenantMail.jsx`・API は `worker/lib/tenant-mail.js`）。タブは「メール作成」（件名・本文はこの場で書き足し可。方式はビルメンと同じメールソフト方式＝mailto:／Gmail方式＝共有アドレスに添付なしの下書き）・「雛型」（追加・修正・削除。雛型ごとに「その他の宛先も BCC に入れる」を選べる。変数 %建物名%・%今日%・%今月%・%来月%）・「宛先・返信先」（旧 `/bilmen/mail` のメール設定。`/bilmen/mail` はここへ転送し、BilmenMail.jsx は削除）。宛先の無い有効テナントは「未登録（送られません）」と表示。ビルメンの案内メールの件名・本文は kind='bilmen' の雛型に移し（`bilmen_mail_settings` の subject/body は控えとして残すが読まない。返信先 reply_to は全雛型共通でそのまま）、作成は連絡票PDF添付のため従来どおりビルメンの「テナントへ報知」から（その他の宛先を入れるかは雛型の設定に従う）。ダッシュボード「その他機能」とビルメンのハンバーガー（旧「メール設定」）に「テナントへのメール」を追加。340番）。
最終更新: 2026-10-27（**アプリ起動時の既定表示をダッシュボードに**（依頼）。従来はモバイル幅だけダッシュボード、PC・iPad はタスク（カンバン）だった。`src/App.jsx` の `DefaultRoute`: 読み込んだ時点の URL が `/` でログイン済みなら1回だけ `/portal` へ（StrictMode の二重描画でも確実に振り替わるよう、フラグは effect の中で下ろす）。owner・備品出庫限定ロールも対象（従来は RequireStaff で日報へ）。ログイン直後も `/portal`（Login.jsx）。ヘッダーの「タスク」で `/` を開けばカンバンのまま。「今すぐ取得」のあとの再読み込みはカンバンへ戻すため `src/lib/launch.js` の印（sessionStorage）で振り替えない。339番）。
最終更新: 2026-10-27（**PCヘッダの業務メニューを「アイコン＋文字」に**（依頼。6案 https://claude.ai/artifact/924GMeUr4zXQYwhxWPX9Pc から案C）。`NAV_ITEMS` に各機能のアイコン（ダッシュボードのタイルと同じ Icons.jsx の部品）を持たせ、アイコン22px の下に文字（fs-xs）を置く縦積みのボタンに。区切り線はやめ、現在地は白の薄地＋細い白枠＋太字。ヘッダーの高さは約 68px に。1366px 以上は帯の中央に固定、1365px 以下は中央固定をやめて機能名とユーザー名の間に並べ項目幅を詰める（ビルメンテナンス管理など長い機能名と重ならないように）、1099px 以下は従来どおりハンバーガーのトップ領域へ。338番）。
最終更新: 2026-10-27（**ダッシュボードの縦を詰め、PCヘッダの業務メニューに検針・廃棄物・古紙回収**（依頼）。①ダッシュボード: 日付の下の挨拶の行を削除。タイルの最下行の補足（対応中・期限超過、当月の記録日数、未確定件数、在庫最少の品名、累計件数、最終測定、検針の最新月度、廃棄物・古紙の今年／前年の累計kg・未確認件数）を削除（数字の赤字の判定はそのまま）。その他機能・マスタ・管理のボタンの文字を fs-sm→fs-md に。②PCヘッダの業務メニュー（`NAV_ITEMS`）の残留塩素の右に 検針（社員のみ）・廃棄物・古紙回収 を追加し10項目に。ハンバーガー共通領域の「検針」は重複するので削除。10項目で機能名・ユーザー名と重なるため、1240px 以下は文字・余白を詰め、1099px 以下はヘッダーから外してハンバーガーのトップ領域に出す（従来は768px）。メニューバーのデザイン変更は6案を見せて選んでもらい中。337番）。
最終更新: 2026-10-26（**共有リンクの一覧の見出し「開いた」を「ダウンロード」に**（依頼）。記録の「開いた」も「ダウンロード」に合わせた。336番）。
最終更新: 2026-10-26（**安全なリンクで共有の見直し**（依頼。334番の続き）。①受け取りページの「開く」に反応を出す（`public/share/share.js`。押すと「準備中」で無効化し、サーバーが PDF と一緒に返す目印の Cookie `share_dl`（送信ごとの乱数。Path=/s・2分）が見えたら「ダウンロードを始めました」と残り回数を出す。JS が無くても従来どおり開ける）。②作成後の画面を、上に「自動でメールとメッセージを生成」（① Gmail の下書き・② SMS）、区切って下に「送る内容（付随内容）」（リンク・パスコード・SMS の文面）に並べ替え。SMS の文面は書き換えると ② にも反映。③SMS の既定文面を依頼元の指定「別途メールでご案内しました「緊急連絡先一覧表」をダウンロードするためのパスワードのご連絡です。（改行）パスワードはXXXXXXです。ダウンロード画面にてご入力ください。」に。それに合わせ、受け取る側に見える言葉（受け取りページ・Gmail の下書き）は「パスワード」に統一（社内の画面は「パスコード」のまま）。335番）。
最終更新: 2026-10-26（**安全なリンクで共有の改良**（依頼。333番の続き）。①送り先を連絡帳（`contacts`）から選ぶ方式に（携帯電話番号とメールアドレスの両方があるものだけを候補に出す。名前・アドレス・携帯番号は画面から受け取らずサーバーが連絡帳から引き直す。メールTO に複数あれば最初の1件。CC は付けない）。`secure_shares` に `contact_id`・`recipient_mobile` を追加（マイグレーション `secure_shares_contact`）。②作成後の画面に「SMS を作る」ボタン（`sms:番号?&body=文面` で端末の SMS アプリを宛先・パスコードの文面入りで開く。送信は人が押す。自動送信は有料のため入れない）と文面のコピー。一覧の「パスコード再発行」の後にも同じボタン。Gmail 下書きと受け取りページの案内文を「SMS またはお電話」に。334番）。
最終更新: 2026-10-26（**安全なリンクで共有**（依頼）。個人情報を含む書類をメール添付ではなく、期限付き・パスコード付きのリンクで顧客・オーナーへ渡す。検針マスタ・テナント画面のボタン「安全なリンクで共有」でテナント一覧表・緊急連絡先一覧表の PDF（印刷と同じ表を html2canvas＋jsPDF で A4 横1枚に）を作り、非公開バケット `secure-shares` に置く。相手は `/s/<43字の乱数>` を開き6桁のパスコードで PDF をダウンロード（JavaScript なしの素の HTML フォーム。書式は `public/share/share.css`）。既定は有効期限15日・開ける回数5回で、送るたびに変えられる（期限1〜90日・回数1〜50回）。パスコードを5回間違えると停止。リンクは SHA-256、パスコードは SESSION_SECRET の HMAC で持つので作成直後の画面でしか見られない（一覧から再発行・取り消し可。開いた・間違えた記録は `secure_share_access_log`）。メールアドレスを入れると Gmail に下書き（リンクだけ。既存の gmail.compose）を作る。期限切れ・回数切れ・取り消しの PDF は毎日3時の定期処理で削除。`secure-shares` は日次バックアップの対象外に。パスコードの SMS 送信は依頼元が手作業で試してから判断（自動送信は有料のため未実装）。提案書: https://claude.ai/artifact/Ji8qkDNsXmk2DJ4NrTsCQR 。333番）。
最終更新: 2026-10-26（**327〜331番を設計書・引き継ぎ書へ反映**（依頼）。設計書 `docs/task-management-spec-cloudflare.md` 4-19 に業務マニュアルの添付ファイル、4-4 に添付ファイルの API、9章に Storage の無料枠。`docs/meter-plan.md` 3-3 に欄から離れたときの読み上げ、5章に検針一覧の見出し固定・太字、新しい11章にテナント一覧表・緊急連絡先一覧表（載せるテナントの条件・時点／起点の日付・最終変更事項〔連絡用〕）をまとめた。引き継ぎ書はテーブル一覧に `work_manual_attachments`、6章に要確認2件（iPhone での自動読み上げ・添付ファイルの実機確認）。332番）。
最終更新: 2026-10-26（**緊急連絡先一覧表の見た目の調整**（依頼）。最終変更日付・事項の見出しを「最終変更事項」1つ（2列にまたがる colspan。COLUMNS で見出しが null の列は次の列の見出しにまとめる）に。最終変更事項を出す行は行全体に背景色（退去日のあるテナント＝退去・退去予定は薄いグレー `tr.chg-out`、それ以外は薄い黄色 `tr.chg-row`）。テナントの修正画面の「会社電話番号（緊急連絡先一覧）」を「会社電話番号」に。331番）。
最終更新: 2026-10-26（**緊急連絡先一覧表の調整**（依頼。329番の続き）。①最終変更日付・事項を赤字の太字に（`td.chg`、public/print/tenant-list.css）。②テナントの修正画面で退去日を入れたとき、最終変更日付・事項（連絡用）が両方空なら退去日と「退去」を自動で入れる（`changeMovedOutOn`。自動で入れたままなら退去日を直したとき日付も合わせる。保存前の画面の中だけで、サーバーでは入れない）。③最終変更事項の末尾の「yyyy/m/d 退去」は不要とのことで削除。330番）。
最終更新: 2026-10-26（**緊急連絡先一覧表に「最終変更日付・最終変更事項（連絡用）」**（依頼。セコムへ定期的に出すとき前回との違いを明記するため）。テナントマスタの基本情報（profile）に `contact_changed_on`（最終変更日付（連絡用））・`contact_change_note`（最終変更事項（連絡用））を追加（DB の列追加なし。Worker の `cleanProfile` で受け付け）。入力はテナントの修正画面の緊急連絡先の下。緊急連絡先一覧表（PDF）の「更新情報」列（変更履歴から作っていた）をやめ、「最終変更日付」「最終変更事項」の2列に。日付が起点の日付より前なら出さない。起点より後に退去したテナントは最終変更事項の末尾に「yyyy/m/d 退去」。PDF 作成で変更履歴は読まなくなった（`historyLine` は削除）。Excel の更新情報（update_info）は従来どおり。329番）。
最終更新: 2026-10-26（**一覧表の対象の見直しと業務マニュアルの注釈**（依頼。327番の続き）。①テナント一覧表（Excel・PDF とも）: 出力前に時点の日付を聞く（既定は今月の1日、`defaultAsOf`）。その日に退去済みのテナント（退去日がその日以前、または退去日の無い旧来の退去済み）は載せない。②警備番号（profile.security_block）が空のテナントは、テナント一覧表・緊急連絡先一覧表とも載せない（`buildTenantListGroups`。2026-10-26 時点で該当は5階の「三越伊勢丹プロパティデザイン：家賃」1件）。③業務マニュアルの修正画面の添付ファイル欄に「※添付資料は無料利用枠を圧迫する可能性があるので…必要最低限としてください。」の注釈。328番）。
最終更新: 2026-10-26（**テナント・検針・業務マニュアルの修正**（依頼）。①緊急連絡先一覧表（PDF）: 起点の日付の時点で退去日を迎えていないテナント（起点より後に退去した・退去予定）も載せる（`buildTenantListGroups` の `activeOn`）。退去済みの行は灰色、更新情報の先頭に「yyyy/m/d 退去／退去予定」。起点の日付ちょうどに退去したテナントは載せない。テナント一覧表・Excel は従来どおり今日時点。②検針一覧（/meter/:月度）: 列見出しを固定（`.meter-sticky-wrap`）、テナント名・当月値・使用量を太字。③検針の入力画面: 当月値（外調機は2つとも）の欄から離れたとき、値が変わっていれば自動で読み上げる（Web Speech API。保存時の読み上げと同じ文なら読み直さない `skipIfSpeaking`）。iPhone の Safari で自動の読み上げが鳴るかは実機確認待ち。④**業務マニュアルに添付ファイル**（対応方法・定例作業とも）: 新テーブル `work_manual_attachments`（本番に適用済み。service_role に grant・RLS 有効・anon/authenticated revoke）。本体は Storage の work-templates バケットの `manuals/` の下（無料枠1GB。2026-10-26 時点で全バケット約30MB）。1ファイル20MB・1項目20個まで。API: `POST/DELETE /api/manuals/attachments`・`POST /api/manuals/attachments/preview-token`・`GET /api/manuals/attachments/download`（社員のみ）。修正画面で選び「保存する」で送る。一覧では画像・PDF はアプリ内表示、それ以外はダウンロード。ファイル名も検索の対象。327番）。
最終更新: 2026-10-21（**PHP・Node.js 脆弱性の影響確認**（依頼。2026-10-21 公表の PHP「PHP2Shell」CVE-2026-109618/109619 と Node.js のセキュリティリリース10件）。PHP は一切使っていないので影響なし。本番の Worker は Cloudflare の workerd で動き Node.js 本体ではないため、Node.js 本体の脆弱性も本番には直接届かない（影響はビルドの GitHub Actions と手元の開発環境だけ）。対応として deploy.yml・cleanup-worker.yml の setup-node に `check-latest: true` を付け、毎回 22 系の最新（22.23.4 以降）を使うようにした。あわせて `npm audit fix` で package-lock.json を更新（本番に入るもの: dompurify 3.4.17〔jspdf 経由。html() 未使用で実害なし〕・react-router 7.18.4〔RSC モード限定の脆弱性。BrowserRouter なので実害なし〕。開発用: vite 8.3.5・undici 7.29.1〔wrangler 経由〕・source-map-js）。package.json の範囲内の更新でビルド・lint は通る。326番）。
最終更新: 2026-10-21（印刷用PDFの書式が本番で全く効かなかった不具合を修正（報告。Mac の Safari で表が素の HTML のまま2ページに）。原因はアプリの CSP（`style-src 'self'`）を about:blank の iframe も引き継ぎ、埋め込みの `<style>` が無視されたこと（Vite の開発サーバーには CSP が無く気づけなかった）。書式を `public/print/tenant-list.css` に移し、iframe から絶対 URL の `<link>` で読み、読み終えてから大きさを合わせる（読めなければエラーで止める）。あわせて更新情報の見出しが地色と同じ色で見えなかったのを修正。テストは Playwright で文書に CSP を付けて確認。325番）。
最終更新: 2026-10-21（**テナント一覧表・緊急連絡先一覧表の印刷用PDF**（依頼。デザインは3案から「案C ティール＋数字カード」、A4横1枚）。`src/lib/tenantListPdf.js` が見えない iframe に HTML を描いてブラウザの印刷を開く（「PDFに保存」。PDFライブラリ・日本語フォント不要で無料）。行は Excel と同じ `buildTenantListGroups`。1枚に収めるため表の幅を広げてから `transform: scale` で縮める（`fitToPage`）。緊急連絡先一覧表は出力時に起点の日付を聞き（既定は前月1日）、`GET /api/meter/history?since=` でその日以降のテナントの変更履歴を取り、変更理由があればそれ、無ければ変わった項目名を「更新情報」に並べる（項目名は lib/meter.js の `TENANT_FIELD_LABELS`・`TENANT_PROFILE_LABELS` に集約）。ボタンは Excel の横（検針マスタのテナントタブ・テナントマスタ画面）。実機（特に iPhone の Safari）での印刷の確認待ち。324番）。
最終更新: 2026-10-21（**一覧表Excelの内容でテナントマスタを更新＋Excel出力を1つに整理**（依頼）。「火元責任者・緊急連絡先一覧表.xlsx」最新シートの火元責任者・緊急連絡先などで30件の profile を更新（本番DBを直接。updated_by＝一覧表Excel取込、変更履歴に理由つき。退去情報・名称・案内メールは変えず、Excel が空欄なら残す。コンサルタント・ジャパンはマスタに無く対象外。内訳は共有フォルダ tenants/テナントマスタ更新内容_20261021.md）。Excel 出力は「テナント一覧表」の1ボタンだけにし、緊急連絡先（R〜AC）は隠した列グループのまま入れる。次は印刷用PDF（テナント一覧表・緊急連絡先一覧表。デザイン案3つを tenants/pdf_design に出して選んでもらい中）。323番）。
最終更新: 2026-10-21（**テナント一覧表・緊急連絡先一覧表の Excel 出力**（依頼）。元は手作業の「火元責任者・緊急連絡先一覧表.xlsx」の「最新」シート（F〜P＝テナント一覧表、R〜AC＝緊急連絡先一覧。列のグループの片方を隠して使い分け）。雛形 `public/templates/tenant-list.xlsx`（見出し4行＋データ行・階の区切り行・合計行の書式見本）を `src/lib/tenantListExport.js` が展開してシートの XML を書き換え、`src/lib/xlsxWrite.js`（自前の無圧縮 ZIP。npm の xlsx は使わない方針）で詰め直す。行＝入居中のテナント（階なし・「一覧表に載せない」を除く）を 7F→B1、各階は部屋番号順。部屋番号は 一覧表用の部屋番号 → 旧テナントコード → メータの部屋番号、占有面積は同じ階のメータの面積の合計（0始まりの部屋＝地下倉庫は除く）。基本情報に 部屋番号（一覧表）・プレート表示名・会社電話番号・記入日・更新情報・一覧表に載せない を追加。ボタンは検針マスタのテナントタブとテナントマスタ画面（社員のみ）。322番）。
最終更新: 2026-10-21（変更履歴の変更理由の「書く／直す」を鉛筆アイコン（`IconPencil`）に（依頼）。321番）。
最終更新: 2026-10-21（**変更履歴に変更理由**（依頼）。`meter_master_history.reason`。テナント・メータの保存、空調機の割当て変更、取り消しの直前にダイアログ（window.prompt。任意、キャンセルで保存しない）で聞き、Worker が書き込みのあとでその行の最新の履歴に付ける（`attachChangeReason`。時計のずれを見込み5秒前から探す）。何も変わらなかった保存では記録が無いので理由も残らない。変更履歴の画面で「書く／直す」から後で書き足せる（`PATCH /api/meter/history`）。320番）。
最終更新: 2026-10-21（検針マスタのメータ一覧: 桁数の列を外し、按分比率の左に部屋面積の坪・㎡の列を追加（依頼）。319番）。
最終更新: 2026-10-21（**テナントマスタ・検針の修正と検針マスタの変更履歴**（依頼）。①テナント一覧が PC で枠からはみ出し、はみ出た備考の列に背景が無く固定見出しの右に透けていた → PC は表を枠の幅に収め名称・案内メール・備考を折り返す。1100px 以下は従来どおり枠ごと横スクロール。②検針の画面（/meter/:月度）の機能ヘッダに「検針マスタ」ボタン。③テナントの修正画面: 請求先コード・階・入居年月日・退去日を1行（PC。スマホは2列）、案内メールの宛先を1行の入力欄（カンマ区切り）、修正に関する備考と備考を最下部に横長で、テナントコード（旧）と連絡先メールアドレスは画面から外した（profile にデータは残す。連絡先メールは案内メールと8社で食い違うため統合はせず、ユーザーに確認中）。④**変更履歴**: `meter_master_history` と DB トリガー `meter_master_history_log`（equipment_tenants・meters・meter_ac_units の追加・修正・削除を old_row/new_row/changed_fields で記録。updated_at・synced_at・updated_by・oa_ratio・max_value だけの変化は残さない）。変更者は各表の新しい列 `updated_by`（Worker の書き込みすべてで入れる: 画面＝表示名、取込＝「FileMaker取込（名前）」、同期＝「FileMaker同期」、退去日の自動＝「自動（退去日の到来）」。**この3表に書き込む処理を足すときは updated_by を必ず入れる**）。`GET /api/meter/history`・`POST /api/meter/history/revert`（修正だけ取り消せる。変わった項目だけ変更前に戻し、その後さらに変わっていれば確認）。画面は検針マスタの「変更履歴」タブと、テナント・メータの入力画面の下の「変更履歴」。apply_migration は MCP がタイムアウトしたので execute_sql で適用。318番）。
最終更新: 2026-10-21（**メータの入力画面に FileMaker と同じ入力補助**（依頼）。`src/lib/meterInput.js`。入れ先が空欄のときだけ自動で入れる: 部屋番号→メータ番号（半角・大文字、( →$、) 削除、〜→.）・請求明細補足（〇〇号室）・メータシール表記（部屋番号 貸室名）、テナント→貸室名（略称）、㎡⇔坪（1坪＝3.3㎡、坪は小数1桁切り捨て・㎡は小数2桁切り上げ。他方が空欄のときだけ）。新しいメータは面積の有無で「按分する」を既定（手で切り替えたら以後は触らない）。有効期限は月の1日にそろえる。保存時: メータ番号の重複は不可、Code39 の文字・7文字超は確認のうえ保存可、「貸室名＋請求明細補足」の重複も確認のうえ保存可（本番に既に「共用エリア 02号室」が2件ある）。既存の㎡・坪の食い違い（6件）はそのまま。317番）。
最終更新: 2026-10-21（**FileMaker「検針記録」のデザインレポートと計算を突き合わせ、食い違いを直した**（依頼）。報告は /mnt/project-files/meter/filemaker-ddr-check.md。①**入居月の扱いが未実装だった**: 入居月度が検針月度の前月より後なら差分と空調外調_合計を0、「初月無料にしない」でなければ入居月も0（`isMoveInFreeMonth`。出力・一覧・入力画面）。②外調機電気量_当月を外調機メータ全台の合計に。③外調の丸めを FileMaker と同じ2段（按分量 Round 3桁→請求用 Round 0桁、`roundTo`）。④新規テナントの「初月無料にしない」既定を true（DB default も）。「廃止_外調機電気量_当月」だけは現役（メータマスタ::外調機電気量_当月が参照）だがアプリは検針値から同値を計算しており欠けなし。10月分の全セル照合は修正後も不一致1件（既知の11-A）のまま（--recompute でも同じ）。316番）。
最終更新: 2026-10-21（**検針マスタの修正**（依頼）。メータ・空調機の一覧の見出しを固定（`.meter-sticky-wrap`）。空調機の割当てメータの選択肢に請求明細補足を添えた。メータの入力画面を「よく直す項目／メータ機器（桁数・最大値・有効期限）／固定情報（メータ番号・階・部屋番号・検針内容・部屋面積）」に分けた。**メータ最大値は 10^桁数 を自動**（本番の全メータが既にこの値）、差分の一巡戻しは最大値を足す形に（`readingUsage`。値は従来の 10^桁数 と同じ）。**按分比率・総面積_外調機按分対象を自動計算**: DB 関数 `meter_recompute_oa_ratios()`（メータ保存・取込のあと）。本番で実行して既存値と全件一致（変更0件、合計 2578.28㎡）。定数タブの按分対象面積は表示のみ。「メーター」表記を画面では「メータ」に統一（FileMaker の CSV・出力の列名は互換のためそのまま）。315番）。
最終更新: 2026-10-21（**テナントへ報知の画面を組み替えた**（依頼）。宛先・返信先の説明文をヘッダの右余白へ（改行あり）、対象件数の表示を削除、返信先・件名・本文を左半分にして右半分に宛先の一覧（連番と名前。テナントは1社1行、名前にマウスを載せるとアドレス〈title〉、押すとその下に表示。左の欄と同じ高さで中をスクロール。上に「当月時点で退去済みを省いています。」）。**宛先は案内の対象年月の1日時点で退去済みのテナントを省く**（退去日がその月の1日以降なら含める。1日が退去日でも含める）: `loadTenantRecipients(supabase, month)`、`GET /api/bilmen/mail/recipients?month=`、下書きも同じ。メール設定の画面（month なし）は今日時点。スマホは1列。314番）。
最終更新: 2026-10-21（**Supabase の仕様変更（2026-10-30〜 public の新規テーブルに API 権限が自動で付かない）への備え**（依頼）。既存テーブルは影響なし（本番で全38テーブルに service_role の権限があることを確認）。今後テーブルを作るときは `grant select, insert, update, delete on <表> to service_role;` を必ず書く決まりを `supabase/schema.sql` 冒頭に明記し、末尾に全テーブル・シーケンスへの一括 grant を追加（作り直し用）。あわせて `users` だけ anon/authenticated に権限が残っていたのを本番で外した（RLS・ポリシー無しのため実害はなかった）。313番）。
最終更新: 2026-10-20（**ビルメン案内メールのテナントの宛先をテナントマスタへ移した**（依頼）。突き合わせでは有効32宛先のうち一致14件・アドレス違い7テナント・マスタ未登録3テナント・テナント外6件だったため、依頼元の選択で既存の「連絡先メールアドレス」（profile.email）は触らず、新しい列 `equipment_tenants.notice_emails`（案内メールの宛先。複数可）に今の宛先をそのまま移した（送り先は変わらない）。送る宛先＝未退去（退去日が今日より後か無し）のテナントの notice_emails ＋ メール設定の「その他の宛先」（bilmen_mail_recipients。小泉産業様の担当者・栄和ML）。`loadTenantRecipients`（worker/lib/bilmen.js）を宛先一覧と Gmail 下書きで使い、mailto も同じ（`activeBilmenRecipients`）。移す前の宛先は bilmen_mail_recipients_bak_20261020。テナントマスタの入力画面に「案内メールの宛先」、一覧に「案内メール」列。312番）。
最終更新: 2026-10-20（**テナントマスタに追加・修正を付け、退去を「退去日」で表すようにした**（依頼）。テナントの表は備品と検針で1つ（`equipment_tenants`）。`moved_out_on`（退去日）列を追加し、前もって入れればその日まで入居中、その日から `moved_out=true`（保存時・毎日JST3時の定期実行 `runDailyJobs`・FileMaker 同期のあとに `applyTenantMoveOuts`）。退去日の無い旧来の退去済みはそのまま（入力画面で外せる）。API: `GET/POST/PATCH /api/meter/tenants`（社員のみ。追加は source='manual'。FileMaker 由来の請求先コードは変更不可）。一覧は共通部品 `TenantTable`（テナントマスタ画面・検針マスタのテナントタブ）: 階ごと、退去済みは各階の末尾に灰色、「退去済みを含む」（既定オフ）、列見出しは固定（PC は機能ヘッダの下、スマホは表の枠内）。owner は参照だけ。ポータルのリンク名を「テナントマスタ」に。311番）。
最終更新: 2026-10-20（**ダッシュボードの廃棄物・古紙回収のカードを「前月までの年度累計（4月始まり）の前年同期比（%）」に変えた**（依頼）。
例: 10月に見ると、今年度4〜9月の合計を前年度4〜9月の合計と比べる（下に今年と前年の累計kg）。廃棄物は当月の未確認件数があれば下の行に添えて赤字のまま。
本番データでは廃棄物 1,273kg／1,305kg で -2.4%、古紙 2,628kg／3,126kg で -15.9%。あわせて**検針カードの電気使用量から外調機（00）を外した**（依頼。10月度 +4.8% のまま）。310番）。
2026-10-20（**ダッシュボードに「検針」カードを足し、大きなカードを PC 幅で1行5列にした**（依頼。残留塩素の右）。
数字は「検針の済んだ最新の月度の電気使用量の合計が、その前の月度より何%増減したか」（外調機は2つの値の合計。最新の月度が入力途中ならその前の月度で比べる。`src/lib/meterMonth.js` の `electricChange`）。
下に最新の月度（入力途中なら件数）を出す。API は `GET /api/meter/summary`（社員のみ。owner には出さない）。移行データでは10月度 10,869kWh／9月度 10,368kWh で +4.8%。
1100px 以上で5列、それ未満は従来どおり自動（iPhone は2列）。その他機能の「検針」リンクはカードと重なるので外した。309番）。
2026-10-20（検針の写真一覧PDFで、外調機（00）の2つ目の値を改行して2行目に出すようにした（依頼。`MeterPhotoSheet.jsx`。308番）。
2026-10-20（**検針 Phase 2「写真の取込・値の入力・検証」を入れた**（依頼。`docs/meter-plan.md` 3・5章）。
入口は **ハンバーガーメニュー →「検針」／ダッシュボード → その他機能 →「検針」**（`/meter`。社員のみ）。月の半ば以降は翌月度を開く（ガス・水道は翌月度扱いのため）。
- **写真の取込**（`/meter/:month/photos`）: iPhone 標準カメラの写真をまとめて選ぶ → 端末で元画像のまま Code39 を読む（`src/lib/barcode.js`。ZXing の Code39 部品だけを深いパスで読み込み47KB、画面で写真を選んだときだけ読む）→ 360×480・画質55（`imageResize.js` の `meter`）に縮小 → `POST /api/meter/photos`。
  サーバーがバーコード＝メータ番号でメータへ割り当てる。読めない写真は画面で手で割り当て。同じメータに複数あれば撮影日時（EXIF）の新しい方を使う。受領した実写真2枚（21-1・79）は読めた（90度回転させても可）。
- **検針一覧**（`/meter/:month`）: 検針対象＝計測対象かつ撤去済みでなく検針内容があるメータ（10月度は54台＝FileMaker の件数と一致）。並びは出力と同じ。前月比が150%以上・50%以下の行は黄色（閾値は仮で `src/lib/meterMonth.js`）。「要確認だけ」で絞れる。
- **値の入力**（`/meter/:month/:meterNo`）: 左に写真（押すと拡大）、右に当月値（外調機は2つ）・前月の修正・修正差分値・備考。Enter で保存→一桁ずつ読み上げ（`src/lib/speech.js`、Web Speech API）→次のメータ。検針日付・時刻は写真の撮影日時。
  「写真と読み上げで値を確かめた」（既定オン）で確認者を記録（Q12）。移行した月の値を直すと FileMaker の保存値（legacy_*）を捨ててアプリの計算に切り替える。移行分は確認済みとして扱う。
- **写真一覧PDF**: 一覧の「写真一覧PDF」。1ページ8枚、値は黄色（FileMaker の「メータ写真の印刷」）。写真は2年で消えるので月ごとに保存する運用。
- **自動削除**: `meter_photos.delete_after`（作成日＋2年）を過ぎた写真を、毎日 日本時間3:00〜3:04 の巡回で50枚ずつ削除（ストレージは一括削除で通信3回）。
- テーブル `meter_photos` を本番に追加済み（service role 専用）。API は `/api/meter/{month,readings,photos,photo}`。Phase 3（空調CSV・xlsx 出力・Gmail 下書き）が次。307番）。
2026-10-20（**検針（FileMaker「検針記録」の移植）Phase 1「マスタと移行」を入れた**（依頼。計画は `docs/meter-plan.md`）。
テーブル `meters`・`meter_readings`・`meter_ac_units`・`meter_ac_usage` を新設し、`equipment_tenants` に `moved_in_on`・`first_month_billable`・`profile`（防火・緊急連絡先などの基本情報）を足した
（本番には MCP で適用済み。トリガーは MCP が `execute function` でタイムアウトするため本番は `execute procedure` で作成。どれも service role 専用）。定数は `settings` の `meter_oa_coefficient`=40・`meter_total_area`・`meter_oa_target_area`。
画面は **ダッシュボード → マスタ →「検針マスタ」（`/meter/masters`、社員のみ）**：テナント・メータ・空調機（どのメータに付くか）・定数・取込・照合の5タブ。
API は `/api/meter/{masters,tenants,meters,ac-units,constants,import,output}`（`worker/lib/meter.js`）。
**取込**: FileMaker の CSV 5本（テナントマスタ・メータマスタ・検針データ・空調データ・空調機マスタ。中身で種類を判定、`src/lib/meterCsv.js`・`meterMigration.js`）を500件ずつ upsert。何度流しても重複せず、アプリで入力した月（`legacy_id` が空）は上書きしない。
メータ番号が空・マスタに無い検針値201件は取り込まない。同じメータ・同じ月度の重複4件（2019〜2020年）は後から作られた方を残す。
**照合**: 「検針データ_yyyy年mm月分」（47列）を `src/lib/meterOutput.js` で組み立て、FileMaker の xlsx と全セル比較できる（`src/lib/xlsxRead.js` は廃棄物の Excel 取込から切り出した共通部品）。
CSV だけで組んだ10月分は **3055セル中3054セル一致**。残る1セルは 11-A の「退去済み」で、静岡県（73050011）を10/15に退去済みにしたのが10月分出力の後だったため（データの時点差でロジックの差ではない）。
過去月の前月値・差分は FileMaker の保存値（`legacy_prev`・`legacy_diff` 等）をそのまま持つ（11-B の2024〜2025-06 のように差分0で保存されている月があり、再計算では一致しないため）。2025-07以降はアプリの計算でも一致することを確認済み。
外調機電気量_請求用は「当月×係数×比率」を四捨五入と仮定（10月は全て0で確かめようがない）。Node での照合は `scripts/verify-meter-output.mjs`。次は Phase 2（写真の取込・入力）。306番）。
2026-10-20（**Google の「OAuth クライアントのエージェント設定（`is_agentic`）」の案内について、対応不要と判断して記録した**（依頼）。
Worker は Gmail・カレンダー・ドライブの REST API を直接使っているだけで Workspace MCP サーバーは使わないため影響なし。
エージェントにはマークしない（11/12 以降は戻せず、別のアクセス制御がかかるため）。`docs/google-oauth-scope-update.md` 8章。305番）。
2026-10-14（**メールの取りこぼしを直した（取得窓を15分重ねる）**（依頼元の「實守紙業の数量報告はタスク化できているか」の問い合わせで発覚）。
10/14 10:42着のメール（`1a138134724c6b75`）が、タスクにも業務外判定（`processed_messages`）にも無かった。10:46の巡回の時点では Gmail の検索に
まだ反映されておらず、巡回後に `last_fetch_at` が10:46へ進んだため、次の巡回の `after:` から外れて永久に落ちていた（87番と同じ型。
受信時刻は前回より前・検索反映は前回より後、という隙間）。**取得クエリの `after:` を `last_fetch_at` の15分前にして窓を重ねた**
（`FETCH_OVERLAP_MS`。重なった分はタスク化済み・業務外判定済みならIDだけで飛ばすので負担は増えない。返信の取り込み直しを防ぐため、
`incorporateReply` は取り込み済みの返信ID（`last_reply_message_id`）なら何もしないようにした）。デプロイ後、`last_fetch_at` を10:40に戻して取り込み直し、**13:05の巡回でタスク T-399「10月13日分古紙回収数量報告（實守紙業）」になったことを確認**（同じ巡回で「取得の進捗が更新されていません（111分）」の赤いエラーが1回出たが、これは手で `last_fetch_at` を戻したことによる誤報）。
**10/6 15:45着の同じ数量報告（`1a10ff5c28ea4712`）もタスクになっていない**。同日16:00の巡回で「業務外1件」と出ており、業務外と誤判定された可能性が高い
（業務外の記録は7日で消えるため確認できない）。**依頼元の判断で、過去の未タスクのメールはこのまま（タスクを作らない）**。304番）。
2026-10-14（**残留塩素等検査: 残留塩素濃度も必須にした**（依頼）。302番の色・濁り・臭気・味と同じく、画面（見出しに*・未選択なら
フッター真上に案内）と API（新規で未選択・修正で空にする場合は400）の両方で必須化。302番は依頼元から「OKです」との回答を得た。**303番も「OKです」との回答を得た**。303番）。
2026-10-14（**残留塩素等検査: ライブラリから選んだ写真の撮影日時を測定日時にし、色・濁り・臭気・味を必須にした**（依頼）。
①ライブラリ（ファイル選択）から選んだ1枚目の写真の EXIF 撮影日時（無ければファイルの日時）を測定日時に入れ、その旨を表示。カメラ撮影は従来どおり。
EXIF は依存を増やさず `src/lib/photoDate.js` で読む（合成したJPEG2種＋EXIFなしで確認）。写真の`taken_at`も同じ値に。
②色・濁り・臭気・味は画面（フッター真上に案内・見出しに*）と API の両方で必須化。**iPhone の写真ライブラリから選んだときに EXIF の撮影日時が
残っているか（iOS は変換時に位置情報は消すが日時は残す想定）は実機で確認が必要**。設計書 4-14。302番）。
2026-10-13（**業務マニュアル: 分類を「対応方法」「定例作業」の2つにし、明細の先頭に色付きラベルを付けた**（依頼）。
「対応マニュアル」→「対応方法」（青）、「関連手順」4件→「定例作業」（緑。No を 23〜26 に振り直し、本番データを更新）。
修正画面でもラベルを押して分類を選び直せ、中身は近い項目へ移す（対応方法⇔作業内容、留意事項・連絡先⇔備考）。手順の本文は両分類で持てる。
DB の分類の制約を2つに絞った（本番へ直接適用・schema.sql に反映）。画面はPC・iPhone幅で確認。**依頼元から「OKです」との回答を得た**（同日）。設計書 4-19。301番）。
2026-10-13（**業務マニュアル（日常業務の手引書）を新設し、対応マニュアル.xlsx を取り込んだ。連絡先シートは連絡帳へ移行した**（依頼）。
①**業務マニュアル**（`/manuals`。新テーブル`work_manuals`・`worker/lib/manuals.js`・`src/pages/Manuals.jsx`）: 「対応マニュアル」51件・
「定例作業」22件（依頼文の「定常業務」はこのシートと判断）と、依頼元の確認のうえ定例作業から参照される手順のシート4つ（検針全般・
空調データ取り込み・終業前点検・ナニワ商事の請求整理）を「関連手順」として投入。種類の切替＋キーワード検索（画面側で全件から。
該当箇所を強調）、URL・電話番号はリンク、定例作業→関連手順などの「関連」から移れる。画面から追加・修正・削除可。
**閲覧も含めて staff/admin のみ**（連絡帳と同じ。鍵・暗証番号などを含むため。依頼元に確認済み）。入口はハンバーガーの共通メニューと
ダッシュボードの「その他機能」。投入後に元データとハッシュで照合済み。②**連絡帳**: 「担当」列の入れ先として**備考欄（`contacts.note`）を新設**
（依頼元の選択）。連絡先シート26人分を移行し、既存と同じ3人（小泉産業 福井さん・セコム 久原さん・ヤマイチテクノ 山本さん）は
**既存の値を残して空欄だけ補った**（依頼元の選択）。連絡帳は21件→44件。③DB変更は本番へ直接適用（MCPの時間切れで
テーブル作成と保護設定が分かれ、数十秒だけ RLS 無効・anon 権限ありの状態があった。その間テーブルは空で、直後に是正済み）。
API・権限は偽の Supabase で6項目、画面は PC・iPhone 幅で確認。設計書 4-16・4-19。300番）。
2026-10-06（**ビルメンのカレンダー反映で、本番から Google カレンダーへの書き込みが実機で確認できた**（報告）。
298番の「カレンダーに強制登録」で10月分の4件（「空気環境測定」「害虫防除」「汚水槽定期点検・汚水槽清掃」「エレベータ」）を登録し、依頼元が
「栄和共通」に載ったことを確認した（操作ログに「（強制反映）」で4件）。**`calendar.events` の初の実地確認が済んだ**。当日（10/6）分の
「空気環境測定」は、既存の仕組み（当日のイベントをタスク化）でタスク T-359 にもなっており、説明文の形（`(by セコム)`＋
`created by 栄和業務管理システム:W260914-02 …`）も設計どおり。286番の要確認のうち①を済みにした（②〜⑤は残り）。299番）。
2026-10-06（**ビルメン: 予定の詳細画面のフッターに「カレンダーに強制登録／強制更新」ボタンを追加した**（依頼）。
「強制」の意味を依頼元に確認し、**反映開始月（2026年11月）より前の月でも登録・更新できる**ことで確定（Claris Connect 停止後に
追加・変更した10月分のため）。押すと今の入力を保存してから `force: true` で反映し、サーバーは開始月の判定だけを飛ばす。
**開始月より前でまだ登録していない予定は、Claris Connect の予定と二重になりうる旨の確認をフッターの真上に出してから**実行する。
登録済みなら更新（二重にならない）。開始月より前でも強制登録したイベントは枠の「カレンダーから削除」で消せる。操作ログに「（強制反映）」。
月まとめ反映は従来どおり開始月より前を拒否。偽の Supabase・Calendar API で5項目を追加確認、PC・iPhone幅で表示を確認。
**実際のカレンダーへの書き込みの実機確認は引き続き残っている**（286番）。`docs/bilmen-plan.md` 7-2-1。298番）。
2026-10-05（**候補リスト付き入力欄（`Combobox`）が、下に余白が無いときは上に開くようにした**（依頼）。
備品の出庫モーダル（共用部）で「設置場所」の候補がフッターの下に隠れる、との指摘（スクリーンショット）。候補リストは入力欄の下に
絶対配置で開くが、モーダル本文（`overflow-y:auto`）で切り取られていた。開くたびに一番近いスクロール領域（無ければ画面）の内側で
上下の余白を測り、下が足りず上の方が広ければ上に開き、高さも余白に収める（`src/components/Combobox.jsx`・`.ui-combobox-list.is-up`）。
**共通部品のため、テナント・担当者・違反車両など全17か所に効く**。実際のアプリを偽のAPIで動かし、1100×570・1440×780 では上に、
390×844（iPhone幅）では従来どおり下に開き、いずれもモーダル本文の中に収まることを確認。`docs/ui-standard.md`。297番）。
2026-10-05（**備品: 備考欄を2行分にし、PCでは出庫・設置モーダルを2列にしてスクロールを無くした**（依頼）。
依頼は「備考欄の高さを2行分確保。PCでは詳細画面にスクロールが発生しないようにウインドウの高さを確保」。モーダルは画面の高さまでしか
伸ばせず（`max-height:100%`）、1列のままだと署名欄込みで約890pxあってノートPCの表示領域（650px前後）に収まらないため、
**1024px以上では左＝記録の項目・右＝備考と受領サインの2列（幅920px）**にした。実際のアプリを偽のAPIで動かし、
1280×620〜1920×950 の各サイズで署名欄あり約564px・署名済み約514px・共用部約442px、いずれもスクロールなしを確認。
狭幅は従来どおり1列。備考欄は出庫・入庫とも2行分（`is-compact` を外して `rows={2}`）。**2列のレイアウトで問題ないと依頼元に確認済み**（同日）。`docs/equipment-plan.md` 5-4。296番）。
2026-10-05（**備品: 署名済みの出庫記録でも備考欄だけは修正できるようにした**（依頼）。修正画面の注釈を
「署名済みのため修正できません（備考欄を除く）」に変え、備考欄だけ入力でき、ボタンは「備考を保存」（備考だけを送る）。
サーバーも、署名済みの記録への修正は送られた項目が備考だけのときに限って許す（それ以外は従来どおり403。エラー文にも「備考欄を除く」）。
偽の Supabase で「備考だけは保存できる・本数も変えると拒否」を確認済み。`docs/equipment-plan.md` 5-5・9章。295番）。
2026-10-05（**ビルメンのカレンダー反映の残作業だった Claris Connect の Google カレンダー同期フローを、依頼元が停止した**（報告）。
現行の FileMaker → Claris Connect → Google カレンダーの経路は止まり、**2026年11月分からは本システムだけがカレンダーへ反映する**
（11月分の一括登録＝10/17ごろより前に止める必要があったもの。これで11月の二重登録は起こらない）。10月分は Claris Connect が
9月中旬に登録済みのイベントのまま。**本システムからの実際の書き込み（`calendar.events`）の実機確認は引き続き残っている**（6章の286番）。
1章・6章と `docs/bilmen-plan.md` の冒頭・7-2-1 を更新。294番）。
2026-10-02（**備品の在庫警告の Web Push を実装した**（依頼）。入出庫の登録・修正・削除の直後に在庫を見直し、
**警告数量を下回った瞬間（`warned_at` が空 → 在庫 ≦ 警告数量）だけ**「在庫警告」を購読中の全端末へ送る（本文「〇〇 の在庫が N に
なりました（警告数量 M）。発注をご検討ください。」、タップで在庫一覧）。下回ったままの出庫では鳴らず、入庫で上回れば次回また鳴る。
同時出庫でも1回だけ（`warned_at is null` の行だけ更新できた側が送る）。無効・在庫管理外・警告数量なしは対象外。
備品マスタで警告数量・在庫管理・無効を変えたときも見直す。**グロースタータ（在庫5・警告数量5）は次の入出庫で1回鳴る**。
偽の Supabase・Push サービスで9項目確認済み。**あわせて、FileMaker から設置実績APIで備品情報を取得する連携が運用開始済みとの報告を受けた**
（テナント同期スクリプトは引き続き未確認）。`docs/equipment-plan.md` 10-1。293番）。
2026-10-02（**設計書の未反映箇所を更新した**（依頼）。①`docs/task-management-spec-cloudflare.md`: 3章の構成に
Worker の13ファイル（ビルメン・備品・廃棄物・連絡帳・雛形・リマインダー・古紙・Drive・MIME 等）と `backup.yml` を追記。
4-4 のAPI表に備品・FileMaker連携（APIキー）・ビルメン・廃棄物・雛形/連絡帳/リマインダー/古紙の行を追加し、settings の許可キーに
`daily_api_cost_limit_usd` を追記。6章に備品連携・バックアップ用のシークレットを追記。最終更新日が2026-07-31のままだったのも更新。
②`docs/bilmen-plan.md`・`docs/equipment-plan.md`: 冒頭が初期の状態（ビルメンは「Phase 2〜5 未着手・スキーマ未適用」）のままだったため、
**現在の状態**の段落を先頭に追加（備品は未実装分＝在庫警告の Web Push・修理データのCSV出力・FileMaker 側の組み込みも明記）。
③`worker/lib/calendar.js` の冒頭コメントに書き込み用スコープ（`calendar.events`）を追記。292番）。
2026-10-02（**引き継ぎ書の不整合を直した**（依頼）。①**1章「現在の状態」**: ビルメンの「Phase 3・4'は未着手」を実装済みに、
DBバックアップの「まだ動いていない」を稼働中に、Anthropic の「$5クレジット・枯渇」を会社アカウント・前払い運用に直した。
Google カレンダー連携に書き込み（ビルメン。`calendar.events`）とスコープ5つを追記。②**2章**: `company_domains` の本番値
（`eiwa-up.jp,eiwa-up.com`）を明記。③**3章**: ビルメンのスキーマ「本番への適用は未実施」を適用済みに直し、一覧に無かった
テーブル14件と最近の列・設定を表で追記。ビルメンAPIに注釈・メール設定・下書き・カレンダー反映を追記。GitHub Secrets に
備品連携・バックアップ用の5つを追記し、VAPID の「要追加」を登録済みに直した（本番に購読があることで確認）。
④**番号の重複**: 287番が2件（9/30の廃棄物と10/1の会議室予約表）あったため、10/1の3件を1つずつ繰り下げた（288〜290番）。
291番）。
2026-10-01（**備品のテナント設置に「無償交換」のフラグを追加し、FileMaker への設置実績APIでは返さないようにした**（依頼）。
依頼は「テナントでの交換の際に過去の不良品に対する無償交換を行う必要がある。テナント向けの出庫時に『無償交換』フラグを。
無償交換の備品は FileMaker からの WebAPI で情報を渡すときには対象外に」。①新列`equipment_transactions.free_exchange`
（boolean・既定false。**本番へ直接適用**。テナント設置以外では true にできない CHECK 制約つき）。②出庫モーダルのテナント設置で
設置先テナントの下にチェック「無償交換（過去の不良品の取替。請求しない）」。③`GET /api/equipment/installations` は
`free_exchange=false` だけを返す（`installations`・`billing` のどちらにも出ない）。④一覧・履歴の理由欄は「テナント」の代わりに
「無償交換」と出す。在庫は通常どおり減り、修理伝票PDFにも通常どおり出る。⑤**修理伝票には「◆ランプ取替」の右に枠囲みで
「無償交換」と表示する**（同日の追加依頼。html2canvas と同じ描き方で表示を確認済み）。偽の Supabase で
登録・修正・API の10項目を確認済み。`docs/equipment-plan.md` 5-4・6-2・3-4。290番）。
2026-10-01（**備品一覧の「無効品込み」を既定でオンにした**（依頼）。`Equipment.jsx`の初期値を`true`に変更。
iPhone幅（480px以下）ではこのチェックを出していないため、iPhone幅では常に無効品込みで表示される（以前は常に除外）。
`docs/equipment-plan.md`。289番）。
2026-10-01（**会議室予約表PDFの外枠を少し細くし、ビルメン一覧の作業名をカードのタイトルと同じ字にした**（依頼）。
①会議室予約表: 同日に外周のセルへ0.6mmの太線を付けて外枠を太くしたが、「もう少し細く、ただし内側の罫線よりは太く」との依頼。
枠線（border）はブラウザが1px単位に切り捨てるため1pxと2pxの中間が作れず、box-shadow は html2canvas が表に描かない。
そこで**表を黒地の箱（`.mr-sheet-frame`）で包み、その padding（0.65mm）を外枠として見せる**形に変えた（padding は切り捨てられない）。
外周のセルの線は二重線に見えるため消した。ヘッドレス Chromium＋html2canvas（scale 3）で、外枠≒7px・内側の罫線≒6px・
変更前の外枠≒9px（いずれもPDF画像上）を実測して確認。
②ビルメンの予定一覧の作業名（`.bilmen-title-text`）を、タスクカードのタイトル（`.task-card-title`）と同じ
14px・太さ600・濃い文字色にした（サイズは元々同じで、太さと色が違っていた）。作業マスタ一覧は対象外。288番。
※ 287番は前日の廃棄物の記録と重複していたため、2026-10-02 にこの記録以降を1つずつ繰り下げた（288〜290番）。
コミットメッセージやそれまでのやり取りで「287〜289番」と書いたものは、それぞれ288〜290番のこと）。
2026-09-30（**廃棄物実測値管理のExcel取込を直し、Googleドライブから直接取り込めるようにした**（依頼）。
①**原因**: Claude（チャット）で手書き表を読み取らせて作ったGoogleスプレッドシートは階の見出しが「1階」〜「7階」で、
パーサーが「1F」形式しか受け付けていなかったため「見出し行（1階〜7階）が見つかりませんでした」になっていた。
「1階」「1F」（全角可）の両方を受け付け、タブの並び順で見出しを持つ最初のタブを使うようにした。
②**Googleドライブ取込**: Excelアップロードの取込元に「Googleドライブから」（既定）を追加。名前に「廃棄物」を含む
スプレッドシートを一覧から選ぶだけで、Worker（新規`worker/lib/drive.js`、`GET /api/waste/drive-files`・`/api/waste/drive-file`）が
.xlsxで返し、従来と同じパーサーで読む。**トークンに`drive.readonly`を追加**（依頼元がDrive APIの有効化と再発行を実施。
スコープは5つになった。`docs/google-oauth-scope-update.md` 7章）。
③**取り込み直しで前回の値が残る不具合**: upsertだけだったため、誤ったシート→正しいシートの順に取り込むと空欄のマスに
前回の値が残っていた（9月分で22件）。対象月の未確認の下書きのうちファイルに無いマスを削除するようにした（確認済みは消さない）。
あわせて、**取込前と同じ月を表示中だと取込後に一覧が読み直されていなかった**（当初からの不具合）のを直した。
④月別一覧の合計を小数2桁表示に。⑤機能ヘッダに取込手順の案内文（依頼の文言そのまま）。
本番で依頼元が9月分103件の取込・表示を確認済み。`docs/waste-plan.md` 10-7〜10-9。287番）。
2026-09-29（**ビルメン Phase 3＝メンテナンス予定の Google カレンダー反映を実装した**（依頼）。
依頼は「Phase 3 に進む＋既存のビルメン作業スケジュールから手動でスケジュール登録できるように」（当初「既存タスクから」、
同日「既存のビルメン作業スケジュールから」に訂正）。①**1件ずつ**: 予定の詳細画面に「Google カレンダー」の枠を置き、
「**保存してカレンダーに登録／再反映**」「カレンダーから削除」（保存せずに反映して古い時刻が載る事故を防ぐため、必ず保存してから反映）。
②**月まとめ**: 機能ヘッダーの「カレンダー」ボタン → 件数（未反映・要再反映・反映済み・対象外）を見て反映。サーバーは1回10件ずつ
（外部リクエスト上限のため）、画面が繰り返し呼ぶ。③一覧の作業名の下に反映状態の印。④中止・削除でイベントも消す。
イベントの形は**現行 FileMaker のイベントの実物に合わせた**（説明は`作業内容(by 担当会社)`＋`--- created by 栄和業務管理システム:作業ID at …`）。
「要再反映」は**イベント内容の指紋**（新列`bilmen_schedules.google_synced_hash`）で判定し、実績を入れただけでは出ないようにした。
**⚠ 二重登録の防止**: 9月分のイベントは 8/17 に Claris Connect が作っていたので、10月分は登録済みとみて
**反映は 2026年11月分から**（新設定`settings.bilmen_calendar_start_month`＝`2026-11`。それより前はサーバー・画面の両方で拒否）。
**Claris Connect 側のフローは10月中旬（11月分の一括登録）より前に止めること**（止めないと11月が二重になる）。
実際のハンドラを偽の Supabase・Calendar API で動かして21項目を確認済み。**実際の Google カレンダーへの書き込みは未確認**
（`calendar.events`はコードから使うのが初めて）。**本番へデプロイ済み**（Deploy to Cloudflare Workers の成功を確認）。
開始月（2026年11月）は**依頼元に確認済み**（2026-10-01）。`docs/bilmen-plan.md` 7-2-1。286番）。
2026-09-29（**設計書・引き継ぎ書の未反映箇所を更新した**（依頼）。①**`supabase/schema.sql` に
`bilmen_mail_settings`・`bilmen_mail_recipients` の定義が無かった**（2026-09-03 に本番へ直接適用したまま書き戻していなかった）ため、
本番の定義（列・既定値・インデックス・トリガー・RLS・権限）から起こして追記し、名前を変えた一時テーブルで本番の Postgres 上で
実行できることを確かめた（トランザクションを巻き戻し、何も残っていないことも確認）。
②`docs/bilmen-plan.md` 4-1（計画時のテーブル定義）に**実装との差**（雛形は1行の設定、送信ログは操作ログで代替）を追記、
5-6（メール設定画面）に**返信先アドレス**と**宛先名順**を追記。③残タスクの「ビルメン Phase 3・4'」を、Phase 4' 実装済み・
今月の注釈実装済みに合わせて書き直した。④`docs/google-oauth-scope-update.md` に `gmail.compose` を使い始めたことを追記。285番）。
2026-09-29（**報知画面のGmail方式で、下書き作成後は説明書きを消してボタンだけにした**（依頼）。
完了表示を説明の下に足していたため枠が縦に伸び、画面からはみ出していた。作成後は「Gmail で下書きを開く」
「下書きをもう一度作成」と小さな文字リンクだけにし、作成前と同じ枠の大きさに収めた（2列の高さを実測で確認）。284番）。
2026-09-29（**自社ドメインに eiwa-up.com を追加し、その影響を調べる過程で見つかったFAXの不具合を直した**（依頼）。
**前提（依頼元から新たに共有された情報）**: 共有アドレス eiwa.public@gmail.com は **bkb@eiwa-up.com 宛てのメールも受信する設定**になっている。
`settings.company_domains`を`eiwa-up.jp,eiwa-up.com`に変更（本番へ直接）。影響: `@eiwa-up.com`から送ったメールが自社発として
扱われ（顧客宛てなら返信検知で「返信済み」になる）、連絡帳に顧客として登録されず、CC一覧からも除かれる。
tenant等から bkb@eiwa-up.com 宛てに届くメールは従来どおり通常のタスクになる（差出人が社外のため）。
**注意: 複合機のFAX転送アドレス`mimi@eiwa-up.com`も自社扱いになる**（FAXタスク64件の送信元）。FAXは宛先が共有アドレスだけのため
「自社から社外への送信（返信済み）」にはならず、件名／フォームの返信検知にも掛からないことをコードと実データ（直近のFAXの宛先）で確認した。
**調査中に既存の不具合を発見**: 返信検知がFAXのタスクにも掛かっており、Gmail が同じスレッドに束ねた**別のFAXを「顧客からの返信」と誤認**し、
前のFAXのタスクの本文を置き換えて「未処理」に戻していた（FAX 64件中20件。例: T-326 が T-327 の FAX で上書きされ未処理に戻っている）。
今回の設定変更だけでも止まるが、設定に頼らないよう**返信検知の対象からFAXのタスクを明示的に外した**（`worker/lib/pipeline.js`）。
**過去に上書きされた20件のデータは直さない**（多くは完了済み。**依頼元の判断で「そのままで良い」と確定**。2026-09-29）。283番）。
2026-09-29（**Gmail方式の再テスト結果を受けて方針を確定し、報知画面を直した**（依頼）。
①添付の「？」は前回の Content-ID 修正で**解消を確認**。②**Reply-To は下書きを編集せずに送っても付かない**
（Gmail の作成画面に Reply-To 欄が無い）ため、**Gmail方式では本文の末尾に「ご返信は {返信先} までお願いいたします。」を
付ける**方針に決定（`POST /api/bilmen/mail/draft` がDBの返信先から足す。メールソフト方式には付けない）。
③完了表示と「Gmail で下書きを開く」を**Gmail方式の枠の中**へ移し、「下書きフォルダを開く」は小さな文字リンクに。
④**両方式をしばらく併用して運用で評価**する。返信先`bkb@eiwa-up.com`は、自社ドメイン
（`company_domains`＝`eiwa-up.jp`）・これまでの送信元`bkb@eiwa-up.jp`と食い違うため確認したが、
**`.com`で正しいとの回答を得た（`.jp`に直さないこと）**。
`docs/bilmen-plan.md` 7-3-3。282番）。
2026-09-29（**Gmail方式の実機テストで出た2つの不具合を調べた**（依頼）。①Reply-Toが効かない、
②受け取った側で添付が「？」になる（送信済みの Gmail 上では正常）。**Gmail コネクタで実際に送られたメールのソースを
取り出して確認**したところ、**Gmail の画面から送るとメールが組み立て直され、Reply-To が落ちる**
（下書き作成時には入っていたことを操作ログで確認）うえ、添付のパートが**`Content-ID: <>`（空）**になっていた。
空の Content-ID は不正で、埋め込み画像扱いするメールソフトで「？」になる。テストでは下書きの宛先を Gmail 上で
編集してから送っており、**編集なしで送ったときに Reply-To が残るかは未確認**。
**対応**: 添付に最初から Content-ID／X-Attachment-Id（Gmail と同じ`f_`形式）と`filename=`を入れた（再テスト待ち）。
Gmail方式の説明文を依頼どおり「送信元は、eiwa.public@gmail.com となります。」に変更。
**Reply-To は Gmail の画面から送る限り保証できない**ため、方針（アプリから送信／Gmailの返信先設定／本文に記載／
メールソフト方式に寄せる）は依頼元の判断待ち。`docs/bilmen-plan.md` 7-3-3。
**調べ方のメモ**: 送られたメールのヘッダーは Gmail コネクタの`get_message`（RAW）で取れる。PDF入りで数百KBになり
結果がファイルに逃がされるので、そのファイルから base64 行を除いてヘッダーだけ読むとよい。281番）。
2026-09-29（**報知画面の2方式を左右に分けて見せ方を整え、返信先（Reply-To）を追加した**（依頼）。
①画面上の呼び名を「方式A/B」から**左＝メールソフト方式・右＝Gmail方式**にし、色違いの見出し帯・
サブタイトル・説明文を付けて左右に並べた（iPhone幅でも左右。Gmail方式の完了表示は2列の下に全幅）。
②`bilmen_mail_settings.reply_to`を追加して`bkb@eiwa-up.com`を設定（本番へ直接適用）。メール設定画面に
「返信先アドレス」欄、報知画面の件名の上に表示、右上に「※ 宛先と返信先はメール設定の画面で指定します。」。
**Gmail方式はMIMEの`Reply-To:`、メールソフト方式は`mailto:`の`reply-to`**に入れる。
**ヘッダーに入る値なので厳しく検証**（改行・カンマ等を拒否。`normalizeReplyTo`）。
**注意点が2つ**: (a) **返信先が実際に効くかは両方式とも未確認**——mailto: の reply-to はメールソフトによっては
無視され、Gmail下書きの Reply-To は Gmail の画面で編集して送ったときに残るか確認できていない。
(b) 依頼どおりの文言「現在ログインしているGmailアカウントが送信元になります」は、**実装上は常に共有アドレス
（eiwa.public@gmail.com）が送信元**なので、端末で別の Google アカウントにログインしていると事実と食い違う。
どちらも`docs/bilmen-plan.md` 7-3-2 に詳細と代替案。build・Workerのバンドル確認済み。280番）。
2026-09-29（**ビルメン Phase 4'＝案内メールの方式A（Gmail下書きの自動作成・連絡票PDFの自動添付）を
実装した**（依頼）。「操作性などを実際に試して方式A・Bどちらにするか、または併用するかを判断したい」との
依頼のため、**方式B（mailto:）は残したまま**報知モーダルに2つを並べた。方式Aはボタン1回で
「連絡票PDFを作成 → 共有アドレスの Gmail に BCC＝有効な宛先全員・PDF添付の下書きを作成」まで進み、
**送信はしない**（人が Gmail で確かめて送る）。新設`worker/lib/mime.js`（添付付きメールの組み立て。
外部ライブラリなし）・`worker/lib/gmail.js`の`createDraft()`（アップロード口に`message/rfc822`で送る）・
`POST /api/bilmen/mail/draft`。宛先は画面から受け取らずサーバーがDBから引き直す。
**連絡票のフックを「PDFを作る」（`build`）と「プレビューを開く」（`download`）に分けた**ので、
連絡票PDFを別用途で使いたいときは`build`を呼べばよい。MIMEは Python 標準の`email`パーサーで
読み戻して、宛先34件・件名・本文・添付名・添付の中身（バイト一致）・欠陥0件を確認済み。
**実際の Gmail への登録は、この作業環境に Google の資格情報が無いため未検証**（`gmail.compose` は
209番で付与済みだが、コードから使うのはこれが初めて）。設計から変えた点（パス名・BCCのみ・
`bilmen_mail_logs`は作らず操作ログに記録 等）は`docs/bilmen-plan.md` 7-3-1。build・Workerのバンドル確認済み。279番）。
2026-09-29（**連絡票カード版の予定部分の文字を大きくした**（依頼）。「貼り出したときに
予定部分の視認性が悪い」との指摘。日付 10.5→15pt・時刻 8.5→11pt（太字）・作業名 10.5→15pt。
カードが大きくならないよう場所・担当を1行の横並びにし、9月度の実データ6件でカード群の高さは
126mm→129mm（+3mm）に収まった。**サイズは実物を見て詰める前提**のため
`BilmenNoticeCardSheet.css`の`.bnc-sheet`にCSS変数（`--bnc-date-size`等）として集約してある。
`docs/bilmen-plan.md` 8-2-1 を更新。278番）。
2026-09-28（**Anthropic APIの入力トークンが月を追って増えている要因を調査した**（依頼。コード変更なし）。
**主因は毎回の呼び出しに付ける指示文（システムプロンプト）が機能追加のたびに伸びたこと**
（7月上旬818字 → 9/5以降3,717字）。件数は横ばい（187→205→205）で、メール1通あたりの入力から
指示文ぶんを引いた残り（本文など）は3か月とも約1,500〜1,700トークンで一定だった。
指示文は9/5以降変わっていないので増加は頭打ち。費用は9月 $1.35 で、**対策は取らない**と判断
（プロンプトキャッシュは Haiku 4.5 の最小4,096トークンに届かず今は効かない）。
詳細・調査手順は **`docs/ai-cost-and-alternatives.md` 12章**。
**注意**: 作業環境の clone は浅い（shallow）ことがあり、git の履歴を遡る調査では
`git fetch --unshallow origin main` が必要だった。277番）。
2026-09-28（**違反車両のテナント欄を違反の種類の下へ移し、無断駐車のときに
「（不明）」を自動セットするようにした。あわせて既存データの表記を統一した**（依頼）。
①**テナント欄（`owner_company`。画面のプレースホルダは「所有会社・訪問先」）を
違反の種類の下へ移動**した（2画面とも）。②**「無断駐車」を選んだとき、テナント欄が
空ならその場で`（不明）`を入れる**。決まり文句は`src/lib/reports.js`の
**`UNKNOWN_OWNER`**に置き、2画面と後述の一括更新で同じ値を使う。
**既に値が入っているときは上書きしない**——これは意図的な判断で、
**テナントの車が無断駐車するケースが実データに相当数ある**（例: 川村電機工業は72件中20件、
オールワンエージェントは51件中6件が無断駐車）ため、上書きすると分かっていた
テナント名が消える。チェックを外したときも空には戻さない。
③**既存データの一括更新**: `parking_violations.owner_company`が「不明」85件・
「2階不明」1件の計**86件を`（不明）`に更新**した（本番へ直接SQL。マイグレーションではない）。
**「2階不明」の`2階`という情報だけは失われる**ので、戻す必要が出たときのために
id`d820945f-87f7-436f-9319-96ddddce774d`を控えてある。
**判断が要るものは依頼元に確認したうえで処理した（同日）**:
`NULL`44件は**`（不明）`に更新**（→ `（不明）`は計130件）。
`（外部？）`14件・`5F`2件は**そのまま残す**——`（外部？）`は「不明」ではなく
「テナントではなさそう」という別の意味を持ち、`5F`は階だけ分かっているため。
**`owner_company`が空の行は本番に1件も無くなった**（空文字・空白のみの行も0件と確認済み）。
また**「既にテナント名が入っていれば上書きしない」仕様も依頼元の確認OK**を得ている。
build確認済み。**274〜276番の内容は`docs/task-management-spec-cloudflare.md` 4-13
（「（不明）」への統一と自動セット／入力欄の並びとタップのしやすさ）と
`docs/daily-report-plan.md` Phase 4 にも反映済み**。276番）。
2026-09-28（**違反の種類の拡大を、日報詳細のカード側にも広げた**（依頼）。
274番では違反車両一覧の詳細モーダル（`ParkingViolationDetail.jsx`）だけを対象にし、
日報詳細のカード側（`ReportParkingViolations.jsx`）は従来のままにしていたが、
「カード側も同じように大きくしてほしい」との依頼を受けた。**2画面で見た目を分ける理由が
無くなったので、修飾クラス`.parking-violation-chip.is-lg`／`.parking-card-violations.is-lg`を
廃止し、内容を基底クラスへ統合した**（JSX側の`is-lg`も両ファイルから削除）。
これで違反の種類は2画面とも「2列前後のグリッド・1項目ずつ枠で囲って高さ44px以上・
チェックボックス22px・選択中は枠と下地の色」で揃う。
**日時の1行化（`.parking-datetime-row`）は詳細モーダル側だけのまま**——カード側は
日付・時刻の入力欄を持たない（記録時刻をそのまま使う）ため、そもそも対象が無い。
本番CSSをヘッドレスChromiumで読み込み、390px幅で両画面とも2列に並ぶことを確認済み。
build確認済み。275番）。
2026-09-28（**違反車両の入力画面を、iPhoneで押しやすい大きさに直した**（依頼）。
「違反の種類のチェックボックスが小さく詰まっていて押しにくい」との指摘。
①違反の種類を**2列前後のグリッド**に変え、1項目ずつを枠で囲って**高さ44px以上のタップ領域**にした。
チェックボックス自体も18px→22pxに拡大し、選択中は枠と下地の色でも分かるようにした。
**変更したのは`.parking-violation-chip.is-lg`（違反車両一覧の詳細モーダル＝`ParkingViolationDetail.jsx`）だけ**で、
同じ共通クラスを使う日報詳細のカード側（`ReportParkingViolations.jsx`）は従来どおり。
②①で増えた縦幅を詰めるため、日付・時刻を`.parking-datetime-row`（「日時」ラベル＋日付＋時刻を1行）に
組み替えた（従来は「日付」「時刻」をそれぞれラベル付きで2列に並べていた。143番の構成を置き換え）。
**デプロイの経緯**: この修正は2026-09-28にコミット済みだったが、
**作業ブランチに置いたままmainへマージしておらず、本番に出ていなかった**
（依頼元の「画面が変わっていない」との指摘で発覚）。`4c1fc95`でマージして反映した。
**機能ブランチへのpushだけでは本番に出ない**（デプロイのワークフローはmainへのpushで動く）ので、
`--no-ff`でmainへマージしてpushするまでを1件の完了とすること。build確認済み。274番）。
2026-09-16（**連絡帳の携帯電話のアイコンをスマートフォンの形に変えた**（依頼）。
「一覧では同じ電話アイコンが2つ並んでいて分かりにくい」との指摘。会社電話・携帯電話の
どちらも`IconPhone`（受話器）を使っていたため、**`IconMobile`（スマートフォンの筐体）**を
`src/components/Icons.jsx`に新設し、携帯電話の側だけ差し替えた（一覧`Contacts.jsx`・
編集モーダル`ContactForm.jsx`の両方）。18px（一覧の行の大きさ）で受話器・スマホ・封筒・地球儀の
4つが見分けられることをレンダリングで確認済み。**アイコンは外部ライブラリを使わず`Icons.jsx`に
自前で足す**方針（ファイル冒頭のとおり）なので、今後も同じ要領で増やす。build確認済み。
**272番・273番とも実機確認で「OKです」との回答を得た（2026-09-16）**。273番）。
2026-09-16（**連絡帳の編集画面に電話・メール・ホームページの発信アイコンを付けた**（依頼）。
一覧の行には元から同じ導線があったが、連絡先を開いて中身を見ている状態からそのまま掛けたい、
という依頼。**各項目の見出しの右**にアイコンを並べた（会社電話番号・携帯電話番号＝`tel:`、
メール＝`mailto:`、ホームページアドレス＝別タブ＝アプリ外のブラウザ）。**リンク先は保存済みの
値ではなく「今入力されている値」から作る**ので、書きかけの番号でも保存せずに試せる。
値が空の項目にはアイコンを出さない（押しても何も起きないボタンを作らないため）。
メールは見出しを「メールTO」「メールCC」の2つから**「メール」1つ**にまとめ、入力欄の左に
`TO:`／`CC:`を添える形にした（TOに送りCCを自動で付ける、という関係が見た目で分かる）。
**実装中に確認したこと**: ①ホームページは`www.example.com`のようにスキームの無い値が入りうる。
そのまま`href`に入れると**アプリ内の相対パス**になって開けないため、`toExternalUrl()`
（`src/lib/contacts.js`）で`https://`を補う。`javascript:`等は`null`を返してアイコン自体を
出さない。**一覧側のリンクも同じ関数を通すようにした**（同じ穴が空いていたため）。
②**本番データでは電話番号・CC・ホームページが1件も入っていない**（21件すべて`email_to`のみ。
連絡帳が自動作成で育っており、メールからはアドレスしか取れないため）。つまり
**電話・地球儀のアイコンは、番号やURLを手で入れるまで出てこない**——入れた瞬間に出る。
build確認済み。実寸390pxでヘッドレスChromium確認済み（横はみ出しなし）。
`docs/task-management-spec-cloudflare.md` 4-16 を更新。272番）。
2026-09-15（**作業マスタの入力エラーの出し方と、予定の自動作成の既定年月を直した**（依頼）。
「周期の『何年に1回』と『起点の年』の両方を入れているのにエラーになる」「エラーが
スクロール画面の最上部に隠れて気づけない」「年月を2026/11に移してから自動作成を押しても
2026/10が対象になる」の3点。①②は同じ原因で、**エラー文言を state に溜めていた**ため
「片方だけ入れて保存→エラー→もう片方を入れる」としても保存を押し直すまで消えず、
両方入っているのにエラーが出ているように見えていた（検証ロジック自体は正しい）。
エラーを**描画のたびに作り直す**方式（`validate()` が現在の入力から文言を返し、
`submitted`＝一度でも保存を押したか、で出し分ける）に変え、直したその場で消えるようにした。
サーバー由来のエラーだけは `serverError` として次に保存を押すまで残す。
あわせて置き場所を**本文の外**（`.ui-modal-body` と `.ui-modal-foot` の間）に移し、
`src/styles/ui.css` に共通クラス **`.ui-modal-alert`** を新設した。作業マスタの編集は
縦に長く本文だけがスクロールするので、本文の先頭に置くと下の方を編集している間は
画面外に隠れる——フッターの真上なら**スクロール位置に関係なく「保存する」の真上に必ず見える**。
同じように縦長のモーダルが出てきたら使い回してよい。③は
`BilmenGenerateForm` の `defaultMonth` を `shiftMonth(currentMonthJST(), 1)`（＝今日から見た翌月の
決め打ち）から**一覧で選んでいる `month`** に変えた。**当月に翌月分を作るときは▶で1つ進めてから
押す運用に変わる**（モーダル内の「対象年月」でも変えられる）。当初の「既定＝翌月」は
運用サイクルが「翌月分を当月中に確定」だったためだが、◀▶で年月を動かしても既定が
追従しないほうが事故（意図しない月の予定ができる）につながると判断した。
build確認済み。エラー帯の見え方はA4ではなくモーダル実寸でヘッドレスChromium確認済み。
`docs/bilmen-plan.md` 5-3・5-5 を更新。271番）。
2026-09-15（**差し替え版の「変更表記」追加と、機能ヘッダーの文言・配色の調整**（依頼）。
「一度、掲示と報知をした後に変更版を送ることがあり、変更版には変更日付を表記したい」との依頼。
①`bilmen_monthly_notes` に **`revised_on`（date）** を追加し、「今月の注釈」モーダルに
「変更日付」欄を置いた。日付が入っている月は掲示物のタイトル右に**赤字で「（yyyy/mm/dd 変更版）」**が
出る。**日程表・連絡票の従来版・カード版の3つとも**に出す（「掲示と報知」の両方をやり直す運用なので
掲示物はすべて同じ版表記になるようにした）。注釈が空でも変更日付だけ入れられ、**両方とも空のときだけ**
行を消す。APIの戻り値を**文字列から `{ note, revised_on }` のオブジェクトに変えている**ので、
`fetchBilmenMonthlyNote`・`saveBilmenMonthlyNote`・`useBilmenNoticePdfExport.download()` の
第3引数を触るときは注意。②ボタン・見出しの文言を「今月の注釈」→**「注釈と変更表記」**、
「テナントへの報知」→**「報知」**に変更。③「日程表」「連絡票」「報知」を囲う枠
（`.bilmen-action-group`）の地を薄いグリーン（`--color-brand-soft`）にし、枠線もブランドグリーンに
揃えた。**実装中に見つけた注意点**: 日程表の見出し行は高さ12mm固定＋シートが`overflow: hidden`で、
その12mmは表の行高の計算にも効いているため、見出しの直後に変更表記を並べると建物名の長さで
折り返して**2行目が切れて消える**（A4幅で再現した）。そのため日程表だけは右端で出力日の上に積む
形にしてある。連絡票の従来版は見出しが15pt・ほぼ全幅のため、タイトルの下に中央揃えで折り返すが、
見出しの高さが可変でページ割りも実測ベースなので切れない。A4実寸でヘッドレスChromium確認済み。
lint・build確認済み。本番DBへスキーマ適用済み。`docs/bilmen-plan.md` 4-1・5-1・5-4・5-4-1 を更新。270番）。
2026-09-15（**報知メールの宛先表示名・宛先一覧のソート・作業マスタの周期の自動判定の
3件を実装した**（依頼）。①**報知メールの宛先**を `"宛先名" <アドレス>` の形にし、メールソフト上で
宛先名が出るようにした（`formatMailAddress` in `src/lib/bilmen.js`）。**宛先名は必ず二重引用符で
囲む**のがポイントで、BCCはカンマ区切りのため名前に「,」が入っていると囲まないと宛先が割れる
（RFC 5322 の quoted-string に合わせ `\` と `"` もエスケープ）。②**メール設定画面の宛先一覧を
宛先名順**にした。APIは FileMaker 由来の `sort_order`（＝移行時の登録順、10・20・30…）で
返してくるため探しにくかった。`fetchBilmenMailRecipients` 側で `localeCompare('ja')` で
並べ替えている（Postgresの`order by`より日本語の並びが自然。ただし**漢字は読みが分からないため
コードポイント順のまま**）。**この点は依頼元に確認し「厳密な順序にこだわっておらず同じ会社が
並ばせることが目的なのでOK」との回答を得た**ため、読み仮名の欄を足す対応は不要。③**作業マスタの周期を機械判定できるようにした**（5-3-1）。
「２〜３年に１度の作業を『周期のメモ』に書いて、人が読んで今年は対象かを判断し、対象外なら
自動作成してから削除していた」という運用を自動化したいとの依頼で、**1章・5-3の「不規則周期は
機械判定しない」という当初方針を転換**した。`bilmen_masters` に `cycle_years`（何年に1回。
null＝毎年）と `cycle_anchor_year`（実施年の起点）を追加し、
`(対象年 - 起点) % cycle_years == 0` で判定する（**2列はセットで必須**。片方だけだと黙って
毎年扱いになるため、DBのcheck制約・API・画面の3か所で縛っている）。自動作成モーダルは実施年で
ない行を**既定で未選択にし「◯年は対象外」バッジを出す**が、チェック自体は外していない
（例外的に実施するケースのため）。マスタ編集画面には周期の入力欄と「どの年が実施年になるか」の
プレビューを追加。判定関数 `isCycleTargetYear` は worker と src の両方にあり**片方だけ直すと
画面とAPIでずれる**ので要注意。本番DBへスキーマ適用済みで、現時点で唯一の周期作業である
`master_no=19`「雑排水管洗浄」に `cycle_years=2, cycle_anchor_year=2025` を投入済み
（実績の2023-10・2025-10と一致することを確認。**2026年10月は対象外と判定されるので、
次回の自動作成から手で消す必要がなくなる**）。判定ロジックをNodeで、画面をヘッドレスChromiumで
確認済み。lint・build確認済み。`docs/bilmen-plan.md` 4-1・5-3・5-3-1・7-3 を更新。269番）。
2026-09-14（**265〜267番の実機確認OKを受けて、設計書・引き継ぎ書へ反映した**（依頼）。
実機確認で「OKです」との回答を得たため、チェックリストを確認済みに更新。**とくに267番の
「閉じて予定に戻る」（`window.close()`）が実機で動いたことの確認価値が高い**（ブラウザが
拒否しうる仕様のため）。あわせて、265番の列見出し変更（「入室あり*」→「入室*」）に伴い
残っていた旧表記を実装の記述から一掃した: `docs/bilmen-plan.md` 3-4（報知対象の説明）・
4-1（`enter_room`のスキーマ注記）と `supabase/schema.sql` の同じ注記。
**2-1〜2-3の「現行（FileMaker）はこうだった」という記録側の旧表記は、移行元の実物を
そのまま残す趣旨なので意図的に触っていない**（同じ理由で祝日名の記述も2-3には残してある）。
`docs/bilmen-plan.md` 5-2 にも「キャプションは5-2-1で変更済み」の道しるべを追記。268番）。
2026-09-14（**作業マスタへジャンプした後の戻り道を用意した**（依頼）。266番で
追加した「マスタの定義を見る」について「作業マスタへジャンプしたあとモバイルの場合どのように
して元の画面に帰れますか？」との指摘。別タブで開く方式は通常のブラウザならタブ切り替えで
戻れるが、**ホーム画面に追加したアプリ（standalone）から開くとアプリの外のSafariに飛ぶ形に
なり、タブバーも戻るボタンも無いため戻り方が分からない**状態だった。ジャンプで開かれた
マスタのモーダルに、①冒頭の案内（「メンテナンス予定から開きました」）、②「キャンセル」を
差し替えた**「閉じて予定に戻る」**ボタン（`window.close()` でタブごと閉じる。×・オーバーレイ
クリック・保存・削除の後も同様にタブを閉じる）、③ブラウザが閉じるのを拒んだ場合の案内、
を追加した。**`?master=<id>` を消すときの `replace: true` が必須**な点に注意（`push` だと
履歴が2件になり、ブラウザがそのタブを script-closable と見なさなくなって `window.close()` が
効かなくなる。履歴1件の補助ブラウジングコンテキストだけがスクリプトで閉じられる仕様のため）。
あわせて`BilmenMasterForm.jsx`の「日程表の『入室あり*』に ✓」という説明文を、265番の
列見出し変更に合わせて「入室*」に修正。iPhone幅でのモーダル表示をヘッドレスChromiumで確認済み。
lint・build確認済み。`docs/bilmen-plan.md`5-2-1を更新。267番）。
2026-09-14（**連絡票カード版の通し番号削除、メンテナンス予定の「予定通り」
ボタン統一・作業マスタへのジャンプ・見出し帯統一の4件を修正した**（依頼）。①作業予定連絡票
カード版の各カード先頭の連番「01」等を削除（`BilmenNoticeCardSheet.jsx`。カード自体が
1件＝1枚で区切られているため無くても支障ない）。②一覧・詳細画面の「予定通り ➡」ボタンの
キャプションを「予定通り」に変更し、両方とも青字に統一（詳細側は枠付きの`.btn-plain`から
一覧と同じ`.bilmen-copy-btn`に差し替え）。③詳細画面の「作業マスタ」欄に、選んだマスタを
選んでいるときだけ「マスタの定義を見る ↗」リンクを追加。`/bilmen/masters?master=<id>`を
新しいタブで開き（同じタブだと詳細モーダルの入力中身が失われるため）、`BilmenMasters.jsx`
側で`?master=<id>`を読み取って該当マスタの編集モーダルを自動で開く（開いたらURLから消す）。
④詳細モーダルの「予定」「実績」見出し帯の高さが揃っていなかった不具合を修正。②で「予定通り」
ボタンを固定高さの`.btn-plain`から地の文字リンクに差し替えたことが副次的に高さのズレも
解消した（原因はボタンの固定高さが帯を引っ張っていたこと）。あわせて帯の塗りつぶしを
一覧表の見出し行と同じ濃さ（`--border-strong`）に変更（この画面専用にスコープし、
他画面の`.ui-card-title`には影響なし）。ヘッドレスChromiumで4点とも見た目を確認済み。
lint・build確認済み。`docs/bilmen-plan.md`5-2-1・8-2-1を更新。266番）。
2026-09-14（**日程表PDFの「入室あり*」列見出し・脚注の表記変更、連絡票カード版の
外枠を太くする、の2件を修正した**（依頼）。①日程表PDFの列見出し「入室あり*」が列幅14mmに
対して文字数が多く改行していたため「入室*」に短縮。フッタ注記も表記を揃えて
`入室あり*：〜` → `*入室：〜` に変更（`BilmenScheduleSheet.jsx`）。②作業予定連絡票
カード版の各カードの外枠（`.bnc-card`の`border`）を0.2mmから0.5mmに太くした
（「各予定の外枠の線」という依頼文言と、実際に枠線を持つのはカード版の`.bnc-card`のみ
〈従来版は項目間の区切り線のみで囲み枠は無い〉ことから、カード版への依頼と判断）。
ヘッドレスChromiumで両方の見た目を確認済み。lint・build確認済み。
`docs/bilmen-plan.md`8-1・8-2-1を更新。265番）。
2026-09-14（**日程表PDFで祝日名の表示をやめた**（依頼）。263番のCSS Grid化を
実機で確認してもらったところ「複数件の日付は直っている。あと、別の場所だが祝日名がはみ出している」
との報告。原因は263番の副作用: 日付セルを`display: flex`に変えたことで、祝日名の`<span>`
（`display: block`で改行させていた）がフレックスアイテムとして横並びになり、狭い列幅
（22mm）から隣にはみ出して見えるようになっていた。「祝日名の表示は省略してもらって良い」
との回答を得たため、機能自体を削除するのではなく**表示だけをやめた**（`weekdayInfo`が返す
`holidayName`は日曜・祝日の判定・色分けにそのまま使い続けており、祝日かどうかの判定は変えて
いない）。未使用になった`.bsch-holiday-name`のCSSも削除。lint・build確認済み。
`docs/bilmen-plan.md`8-1を更新。264番）。
2026-09-14（**日程表PDFの複数件日付セルを、`<table>`のrowSpanからCSS Gridに作り替えた**（依頼）。
262番の高さ明示修正（下記）をデプロイした後、「平日では正しく表示されるが、休日（日曜・祝日で
ピンク、土曜で水色に塗る日）ではまだ直っていない。背景の塗りつぶしが日付の上に被さっている感じ」
との再報告。1件目（262番）が「文字の下半分が消える」、2件目が「背景が日付に被さる」で、
症状は違うが原因は同じ系統だった: `table-layout: fixed` + `colgroup` + `rowSpan`の組み合わせは、
行をまたぐセルの列・行の占有をエンジンが正しく追跡できないことがある（Safari／WebKitの既知の弱点）。
場当たり的にもう一段直すのではなく`<table>`自体をやめ、`BilmenScheduleSheet.jsx`を
`display: grid`のセル（`div`）＋日付セルの`grid-row: span 件数`に書き換えた。列幅・背景色・
文字色・行の高さの計算方法（`--bsch-row-h`）は変えていない。CSS Gridの`grid-row: span`は
テーブルの「行の占有」という仕組みに頼らずに複数行にまたがるセルを表現できるため、
この系統の不具合が起きる余地自体を無くしている。ヘッドレスChromiumでの見た目、
html2canvasでの再キャプチャの両方で、修正前と比べて退行が無いことを確認済み。lint・build確認済み。
`docs/bilmen-plan.md`8-1を更新。**実機（特に1日に複数件ある休日を含む月）での確認は依頼中**。263番）。
2026-09-14（**日程表PDFで、1日に複数件あるときの日付が下半分消えて見える不具合を修正した**（依頼。
**263番でrowSpan自体をやめる形に作り替えたため、この時点の修正は残っていない**）。
実機（iPhone）で「10/18のように1日に2件ある日の日付の文字の下半分が消えている」との報告。
`BilmenScheduleSheet.jsx`の日付セルは複数件ある日を`rowSpan`で結合しているが、高さ自体は
結合先の各行が個別に持つ状態で、日付セル自身には明示の高さが無く暗黙の積算に任せていた。
この構成だとSafari（WebKit）がrowSpanセルの高さを正しく積算せず1行分の高さしか確保しないことがあり、
`vertical-align: middle`で中央寄せした文字の上半分だけがその中に収まり、下半分が`overflow: hidden`で
切れて消える（Chromiumでは再現せず、ヘッドレスChromiumでの検証でも当初は再現しなかった。
エンジン差に起因する不具合と判断）。日付セルの高さを`calc(var(--bsch-row-h) * 件数)`で明示することで、
どの描画エンジンでも高さの計算を曖昧にしない形に直した。html2canvasでの再キャプチャで
見た目に変化が無いことを確認済み。lint・build確認済み。`docs/bilmen-plan.md`8-1を更新。
**実機（特に1日に複数件ある月）での確認は依頼中**。262番）。
2026-09-14（**連絡票PDFカード版で土曜が水色にならない不具合を修正した**（依頼）。
実機確認で「土曜が水色系になっていない」との報告。原因は`src/lib/reports.js`の`weekdayInfo()`が
`isBlue`を内部でしか使わず、返り値には`label`・`holidayName`・`isRed`・`className`しか
含めていなかったこと。`BilmenNoticeCardSheet.jsx`側が`wd.isBlue`を参照していたため常に
`undefined`となり、土曜の色分けクラス（`is-saturday`）が一度も付かず日曜・祝日（`is-holiday`）
だけ機能していた。既に関数側で正しく計算済みの`wd.className`をそのまま使うよう修正
（1行の参照ミスで、ロジック自体や色の値は変更していない）。Node上でweekdayInfoの返り値を
直接検証し、2026-10-10（土）が`className: 'is-saturday'`になることを確認済み。lint・build確認済み。
261番）。2026-09-14（**連絡票PDFカード版の日付表記に、曜日の色分けを追加した**（依頼）。
「曜日は括弧書きにして、土曜の日付は水色系、日曜祝日、休館日の日付はピンク系の文字にしてほしい」との依頼。
見出し帯の日付を「09/04（金）」のように曜日を括弧で添える形式に統一し、土曜＝`#9fd8f0`（水色系）、
日曜・祝日＝`#ffb6c8`（ピンク系）にした。判定は既存の`src/lib/reports.js`の`weekdayInfo(date, holidays)`
（`isRed`＝日曜・祝日、`isBlue`＝土曜。日程表・自主検査表と共通のロジック）をそのまま使い、
既存の白地用配色（`#06c`／`#c00`）は濃いグリーンの見出し帯の上では沈むため流用せず、
地の色の上で読める明るめの色を新たに選んだ。祝日データ（`holidays`）は`Bilmen.jsx`が既に
保持していたものを`useBilmenNoticePdfExport.jsx`の`download()`の第5引数として新たに受け取り、
`BilmenNoticeCardSheet.jsx`まで渡すよう配線した。**従来版の日付表記（「2026年 9月 4日 金曜日」
形式・色分けなし）はこの変更の対象外**（従来版の出力を変えない方針を維持）。
ヘッドレスChromiumで平日・土曜・日曜・祝日の4パターンをレンダリングし、色が意図通り出ることを
確認済み。lint・build確認済み。`docs/bilmen-plan.md`8-2-1を更新。**実機での確認は依頼中**。260番）。
2026-09-14（**連絡票PDFに「カード版」を追加し、従来版と選んで出せるようにした**（依頼）。「ビルメンのメンテナンス予定の連絡票をよりモダンなデザインに一新したい。3つくらいデザイン案を出してほしい」との依頼に対し、実データ（2026年9月度の報知対象6件）でA4原寸比のモックを3案提示（①日付レール〈日付を行頭のタイルに引き上げる〉②カード2段組 ③月間タイムテーブル〈表組み〉）。**②カード2段組が採用**され、続けて「カードの見出し部分の黒の背景をアプリ画面で使用している柔らかいグリーンに」「年月ははっきりと目立つように大きな文字で強調」、さらに「**既存のデザインも併用できるように**」との追加依頼を受けた。**従来版を置き換えず、出力時に版を選べる形**にしている。新規`src/components/BilmenNoticeCardSheet.jsx`＋CSS、選択モーダル`src/components/BilmenNoticeLayoutModal.jsx`。版の表示名・既定の記憶は`src/lib/bilmen.js`（`NOTICE_LAYOUTS`/`loadNoticeLayout`/`saveNoticeLayout`）に置き、フックが持つのは計測に使うDOMの要素名だけ（`LAYOUT_SELECTORS`）。**載せる情報・報知対象の絞り込み（`notifyTargets`）は両版で完全に共通で、従来版の出力は1ミリも変えていない**。ヘッダーの「連絡票」ボタンで版を選ぶモーダルが出て、**選んだ版は次回の既定**として`localStorage`（キー`bilmen-notice-layout`）に覚える（プライベートウィンドウ等で参照自体が例外を投げるため読み書きとも握りつぶし、失敗時は従来版で動かす）。テナントへの報知モーダル経由の出力は覚えた版をそのまま使う。カード版は1件＝1枚のカードを2段組（カード幅91.5mm）にしたもので、**同じ件数なら縦の消費が従来版のおよそ半分**（6件でA4の約48%、1枚あたり12〜14件）。対象年月は月の数字だけ42pt（実寸で約15mm）まで大きくしてグリーンで置き、建物名と件名をその下に従える構成にした（EV掲示で見上げたとき、まず「何月分か」が読めるように）。色はアプリのブランドグリーン`--color-brand #33604d`に合わせつつ、**`var()`は参照せず値を直接書いている**（html2canvasで画像化してからjsPDFに載せるため、画面側のテーマ変更に紙面が引きずられないようにする。同じ理由で`oklch()`も不使用）。注意の強さは2段階に分け、紙面全体にかかる「今月の注釈」は琥珀色の枠付き、作業ごとの「留意事項」はグレー地に細い縦線とした（従来版の注釈は赤字・太字・中央揃えだが、カード版では緑と色が当たるため琥珀に変更。`BilmenMonthlyNoteModal.jsx`の説明文もこれに合わせて修正）。**ページ割りは版ごとに分ける**: 従来版は従来どおり1件ずつ詰め（`packItemsIntoPages`）、カード版は2段組のためページを跨げる最小単位がグリッドの1行＝2件で、行単位で詰める`packCardsIntoPages`を新設した（行の高さは左右のカードのうち高いほう。CSSグリッドの既定が`align-items: stretch`なので実測すると左右同値になる）。用紙の寸法・余白は版によらず同じなので計測用の目盛り`.bno-probe`は従来版のものを共用。本番CSSをヘッドレスChromiumで読み込んでA4実寸を実測し、シートが794×1123px（＝210×297mm）ちょうど・フッターがシート内に収まる・カード幅91.5mmであることを確認済み（実際のReactアプリではなく該当CSS・マークアップだけを抜き出した検証）。lint・build確認済み。`docs/bilmen-plan.md`8-2・8-2-1を更新。**実機でのPDF出力確認は依頼中**。259番）。2026-09-14（**予定の自動作成で、全件が作成済みのときに「すべて選ぶ」が無反応に見える問題に対応した**（依頼）。「『すべてを選ぶ』ボタンを押してもチェックボックスが選択されません。手動でも選択ができません」との報告。本番DBを確認したところ、2026年10月を実施月に含む有効なマスタ7件すべてに既に`bilmen_schedules`（対象月2026-10）の行が存在しており、**バグではなく仕様どおりの動作**だった（同じマスタを同月に重複作成しないよう`disabled={c.created}`でチェックを止めている）。ただし全件グレーアウトで何も反応せず、主ボタンも「0件を作成」で無効という状態は故障に見えるため、`BilmenGenerateForm.jsx`に「この月の作業はすべて作成済みです。チェックボックスは選択できません。」という明示メッセージを追加し、選択可能な作業が0件のときは「すべて選ぶ」ボタン自体も無効化した。lint・build確認済み。258番）。2026-09-09（**PDFプレビューのボタンをアイコン化・並び替え、ビルメン画面のタイトル・機能ヘッダを修正した**（依頼）。①**PDFプレビューのボタン**: 256番で追加した「プリント」ボタンについて、並びを「共有（↑アイコン）→ダウンロード（↓アイコン）→プリント」の順に揃え、プリントだけをブルーの主張が強いボタンにしてほしいとの依頼。`PdfPreviewActions.jsx`の共有・ダウンロードをテキストボタンからアイコンのみのボタンへ変更（`Icons.jsx`に`IconShare`を追加。既存`IconDownload`を上下反転した形）、`AttachmentPreview.jsx`側のプリントボタンは変更せず引き続き最後に描画されるため、結果として共有→ダウンロード→プリントの順になる。文字ラベル付きの`.attachment-preview-share`は雛形ファイル画面（`DocumentTemplates.jsx`）のダウンロードボタンが別用途で流用中のため、CSSクラスは新設の`.attachment-preview-icon-btn`に分離し、既存クラスは触らずに残した。②**ビルメン画面のPCタイトル**: 「ビルメン」と省略されていたページタイトルを、PC幅で全文表示されるよう`AppHeader.jsx`の`FEATURE_TITLES`で「ビルメンテナンス管理」に変更（既存の長い機能名〈残留塩素等検査・従量課金事項〉と同じ、狭幅では末尾を…で省略する既存CSSの挙動にそのまま乗せる形。PC版ショートカットメニューの短い表記「ビルメン」は変更していない）。③**機能ヘッダのボタン並び**: 「今月の注釈」「日程表」「連絡票」「テナントへの報知」「予定の自動作成」「＋」の順に並び替え、文言も「テナントへ報知」→「テナントへの報知」に修正。「日程表」「連絡票」「テナントへの報知」は連絡票PDFを出力してテナントへ報知するという1つの作業のため、新設`.bilmen-action-group`（背景`--bg-muted`・枠線`--border-strong`）で囲んでひとまとまりであることを示した。ヘッドレスChromiumで静的HTMLのレンダリングを確認（実際のReactアプリではなく該当CSS・マークアップだけを抜き出した検証だが、ボタンの見た目・グルーピングの枠線が意図通り出ることを確認済み）。lint・build確認済み。`docs/bilmen-plan.md`5-1を更新。**実機での最終確認は依頼中**。257番）。2026-09-09（**PDFプレビュー画面に「プリント」ボタンを追加した**（依頼）。「PDF表示画面から『プリント』ボタンで直接アプリからプリントできるようにしてほしい」との依頼。全PDFプレビュー（帳票PDF・タスク添付・雛形ファイル等）で共通利用している`src/components/AttachmentPreview.jsx`にボタンを追加し、既存の各PDF出力フックを個別に触らず一度で全画面に反映させた（249番でPdfPreviewActions.jsxを共通化した設計をそのまま踏襲）。プレビューは既にiframeで表示しているため、`window.print()`ではなく**iframe自身のcontentWindow**で`print()`を呼ぶ（`window.print()`だとモーダル自身〈ファイル名バーやボタン〉を印刷しようとしてしまうため）。iOS/iPadOSのホーム画面アプリ（standalone）では`window.print()`系が完全に無反応になる既知の制約（プロジェクトスキル`print-and-pdf-download`Gotcha 1）があり回避策が無いため、`navigator.standalone`／`display-mode: standalone`を検出してその場合はボタン自体を出さないようにした（通常のSafari/Chromeタブでは問題なく動作する）。lint・build確認済み。`.claude/skills/print-and-pdf-download/SKILL.md`に実装ノートを追記。**実機（特に通常ブラウザタブとホーム画面アプリの両方）での確認は依頼中**。256番）。2026-09-09（**廃棄物の過去データ移行の続き：2025年1〜8月分をExcel（月別シート形式）から投入した**（依頼）。254番のCSVとは別に、月ごとにシートが分かれたExcel（『１月』〜『１２月』＋『祝日』『年間集計』『ClarisStudioダウンロードデータ』）を受領。9〜12月分は既にCSVで投入済み（254番）と重複するため、依頼どおり1〜8月分のみ投入した。列レイアウトがCSVと全く異なるため`scripts/import-waste-records-xlsx.py`（新規）を作成（1シート＝1ヶ月、A列=日付・H〜N列=1〜7階・O列=合計、末尾がF列「合計」の列合計行という構成。シートごとに階別合計をExcel自身の合計行と突き合わせる検証つき）。**重要な発見**: このExcelは未計測マスを空欄ではなく数式既定値の0で埋めており、既存CSV（2025年12月分）の同じ月と突き合わせて確認したところ、CSV側の空欄が例外なくExcel側の0に対応していた。そのため0もNoneと同じ「行を作らない」対象として扱うようスクリプトに組み込んだ。933件を`waste_records`へupsert（1階67件132.07kg〜7階165件244.17kg、合計933件1827.04kg）。異常値（50kg以上）は無し（最大は2025-03-31の1階14.04kg）。シートごとの合計チェックすべてOK、投入後の階別件数・合計kgもdry-run出力と完全一致。`docs/waste-plan.md`10-6-3を追加。255番）。2026-09-09（**廃棄物の過去データ移行の続き：2025年度分（9〜12月）を投入した**（依頼）。253番の2025年度1〜3月分に続き、2025年9月〜12月分の実績CSVを同じスクリプトで投入した。440件を`waste_records`へupsert（1階19件35.55kg〜7階84件116.70kg、合計440件854.86kg）。異常値（50kg以上）は無し（最大は2025-10-11の2階12.56kg）。投入後、階別件数・合計kgがdry-run出力と完全一致することを確認済み。このCSVはヘッダーに「訂正メモ」列が無いが1件（2025-12-03）だけ実際には訂正メモがデータ行に紛れ込んでおり後続列（作成日時・修正日時）がずれていたが、取り込むのは計量日付と階の実測値だけ（ずれの影響を受けない前方の列）のため実害は無いことを確認済み。`docs/waste-plan.md`10-6-2を追加。254番）。2026-09-09（**廃棄物の過去データ移行の続き：2025年度分（1〜3月）を投入した**（依頼）。252番で投入した2026年度分（4〜8月）に続き、2026年1月〜3月分（4月始まり3月締めの年度区分では2025年度の最終四半期）の実績CSVを同じ`scripts/import-waste-records-csv.py`で投入した。326件を`waste_records`へupsert（1階17件25.02kg〜7階63件88.93kg、合計326件630.90kg）。CSV末尾の空行（5行）は日付を解釈できない行として自動スキップされた。異常値（50kg以上）は無し（最大は2026-03-07の5階11.75kg）。投入後、階別件数・合計kgがdry-run出力と完全一致することを確認済み。`docs/waste-plan.md`10-6-1を追加。253番）。2026-09-09（**廃棄物の過去データ（実績CSV）を移行した**（依頼）。現行システムからエクスポートした実績CSV（`計量日付,１階〜７階,入力者選択,入力者,訂正メモ,作成日時,修正日時`。1行＝1日、階ごとに列）を受領し、まず2026年度分（4月〜8月）を投入した。古紙回収の移行スクリプト（`import-paper-records-xlsx.py`）と同じdry-run→`--emit-sql`の型で`scripts/import-waste-records-csv.py`（新規）を作成し、日本語日付をISO形式へ変換、空欄の階は未計測として行を作らない方針で解析。`source='manual'`・`is_confirmed=true`（過去の確定値のため、Excel取込〈`source='excel'`〉と違い確認待ちの下書きにはしない）で`waste_records`へ532件をupsert。投入後、階別件数・合計kg（1階25件46.06kg〜7階110件170.83kg、合計532件1076.57kg）がdry-run出力と完全一致することを確認済み。50kg以上の異常値（書き間違いの疑い）は無し（最大は2026-07-15の2階30.5kg）。`docs/waste-plan.md`10-6を追加。**過去の他年度分の移行は依頼があれば別途対応**。252番）。2026-09-09（**廃棄物Excelアップロードの実機フィードバック3件を修正した**（依頼）。①**ファイル未選択の矛盾表示**: `<input type="file">`のonChangeで毎回`e.target.value=''`を実行しており、選択直後にネイティブのfile input自身の表示（選択中のファイル名）を「ファイル未選択」へ強制的に戻していた（旧スキャン取込モーダルのカメラ/ライブラリ2input併用実装をそのまま流用していたのが原因）。リセットを削除し、重複していた独自の「（選択中: ...）」表示も削除した。②**取り込み中の無反応感**: ボタンのラベル変化と`disabled`属性だけでは処理中であることが伝わらず、押しても反応が無いように見えていた。PDF出力で使っている`PdfBusyOverlay.jsx`（全画面を暗くしてスピナー＋文言を出すコンポーネント）に`label`プロパティを追加して汎用化し、Excel取込モーダルにも表示するようにした。③**実測値入力欄の不要なスピンボタン**: `.waste-cell-input`（`type="number"`）に`-webkit-appearance:none`・`-moz-appearance:textfield`を追加し、直接数値入力する用途に合わせてブラウザ既定の上下スピンボタンを非表示にした。あわせて旧スキャン機能の名残だった「スキャン取込」の文言（未確認マスの`title`属性・CSSコメント）を「Excel取込」に修正。lint・build確認済み。`docs/waste-plan.md`10-5-1を追加。**実機確認は引き続き依頼中**。251番）。2026-09-09（**ビルメン連絡票PDFの区切り線、PDFプレビューの共有/ダウンロードボタン分離、廃棄物のExcelアップロード化を実施した**（依頼）。①**連絡票PDFの区切り線**: 249番の修正で「かなりよくなった」との評価とあわせ、1件目の項目の上にも区切りの横線を入れてほしいとの依頼。`.bno-item`の`border-bottom`だけでは件目間にしか線が引けなかったため、`.bno-list`に`border-top`を足した。②**PDFプレビューの共有/ダウンロードボタン分離**: 「共有/保存ボタンを押すと共有メニューが出る割にダウンロード方法が明確にわからず、結果的に2回クリックしないとダウンロードされない。共有機能とダウンロード処理の区別をUIとして明確にしてほしい」との依頼。従来は1つの「共有 / 保存」ボタンでWeb Share APIを試し、非対応・失敗時だけ暗黙にダウンロードへフォールバックしていたため、共有シートを開いても「端末に保存」の選択肢が分かりにくかった。`src/components/PdfPreviewActions.jsx`を新設し、常にプレーンダウンロードを実行する「ダウンロード」ボタン（主操作）と、`navigator.canShare`が使える環境でだけ出す「共有…」ボタン（副操作）の2つに分離。従来7つのPDF出力フック（`useBilmenNoticePdfExport`・`useBilmenSchedulePdfExport`・`useChlorinePdfExport`・`useEquipmentSlipPdfExport`・`useInspectionPdfExport`・`useMeetingRoomPdfExport`・`useWasteSheetPdfExport`）にそれぞれ複製されていた`sharePdf`関数とボタンをすべてこの共通コンポーネントへ置き換えた。プロジェクトスキル`print-and-pdf-download`のGotcha 8に追記。③**廃棄物：スキャン機能をExcelアップロードに置き換え**: 「手書きの紙の読み取りを試したが読み取り失敗となった。AIチャット等でExcelファイルに変換するとうまくいったので、そのExcelファイルを読み取る方法に変更してほしい」との依頼（実際のExcelファイルを添付いただき参照フォーマットとした）。Claude Visionによる写真スキャン読み取り（`WasteScanModal.jsx`・`handleWasteScanUpload`・`handleWasteScanRecognize`・`recognizeWasteSheet`）を全廃し、`src/lib/wasteExcelImport.js`（新規）でブラウザ内で直接.xlsxを読み取り、日×階の値だけをサーバー（新設`POST /api/waste/records/import`）へ送る方式に変更した。xlsx読み取りライブラリはnpm公開版`xlsx`が未修正の高リスク脆弱性（プロトタイプ汚染・ReDoS）を抱え、修正版はSheetJS自社CDN配布のみでこの開発環境から取得できなかったため、ZIP展開（`DecompressionStream('deflate-raw')`）とシートXMLの数値セル読み取りだけを依存無しで自前実装した。依頼元から提供された実際のExcelファイルで読み取り値が原本の列合計（7.79/54.31/13.27/29.79/46.8/7.53/29.32kg）と完全一致することを確認済み。Supabase本番の`waste_records.source`のCHECK制約を`('manual','ocr')`から`('manual','excel')`に変更（`ocr`のレコードは0件）。廃棄物はAIを呼ばなくなったためサーキットブレーカー（日次AI利用上限）の対象からも外した。lint・build確認済み。`docs/bilmen-plan.md`8-2、`docs/waste-plan.md`5-2・6・10-5、`docs/task-management-spec-cloudflare.md`（AI利用上限の説明）、`.claude/skills/print-and-pdf-download/SKILL.md`を更新。**モーダルの実際の操作感・実機確認は依頼中**。250番）。2026-09-09（**ビルメンに今月の注釈、古紙回収の表コンパクト化、日報の「本日」ボタン改善を実装した**（依頼）。①**ビルメン・今月の注釈**: 設計済みだったPhase 3機能（5-4・4-2）のうち、入力欄と連絡票PDFへの表示だけを実装（メール本文の`%今月の注釈%`変数展開は依頼範囲外のため未対応）。`bilmen_monthly_notes`テーブルを新規適用し、`GET/PUT /api/bilmen/notes?month=`を新設。一覧のアクション列に「今月の注釈」ボタンを追加し、注釈が入っている月は現行のピンクに相当する強調色になる。連絡票PDFの大見出し直下・作業リストの上に赤字・太字・中央揃えで表示（1ページ目のみ）。注釈を冒頭に入れると1ページの余裕が減るため、`.bno-item`まわりの行間も詰めた。②**古紙回収の表をコンパクト化**: 休館日バッジを撤廃。`table-layout: auto`だと入力内容やチェック状態で列幅がわずかに揺れ、表全体が左右にぐらついて見えていたため`table-layout: fixed`に変更（`<th>`に直接`display:flex`を当てると幅指定が無視される挙動を実機で踏み、フレックスは`<th>`直下のラッパー要素に持たせる形にした。また`.ui-table`の`width:100%`を打ち消して`width:auto`にしないと各列のpx指定が比率として扱われてしまい、逆に`width:auto`だけでは狭い画面で全列が比例縮小されてしまうため、全列幅の合計を`min-width`にも指定した）。「中止」を備考欄から回収予定日のセルの右端へ移動（見出しはラベルあり、明細行はラベル無しのチェックボックスのみ）。日付欄はセルの左端に詰め、備考欄を表の右端へ移動。重量入力欄を実測値の上限（999kg）に合わせて3桁幅に縮小（実際の列幅は見出し文字「シュレッダ」等が収まる最小幅90pxで決まる）。③**日報の「本日」ボタン**: スクロールに加えて本日の詳細も開くようにした（既存の行クリックと同じ判定。日報が既にあればそれを開き、無ければ作成できる立場かつ休館日でなければ新規作成して開く）。Playwrightで、今月の注釈の保存・ボタンの色変化・PDFへの反映（赤字太字中央揃え）を確認。古紙回収は列見出しのオーバーフローが無いこと・入力前後で表の幅が完全一致すること（ぐらつき解消）・横スクロール最右でも日付列が残ること・縦スクロール中も列見出しが残ることを確認。日報は本日の日報が未作成／既存どちらでも詳細モーダルが開き、既存の場合は不要な新規作成が呼ばれないことを確認。lint・build確認済み。`docs/bilmen-plan.md`5-4・5-1・2-2・8-2、`docs/task-management-spec-cloudflare.md`4-10・4-18を更新。249番）。2026-09-09（**ビルメンを4点修正した**（依頼）。①**作業ID自動採番**: 13-5で「自動採番しない・手入力＋重複チェックのみ」と決めていた方針を転換（方針転換であることを確認のうえ実施）。手動入力（一覧の「＋」からの新規作成、または一括自動作成〈5-3〉で作られた未確定行を詳細フォームで保存した時点）で`W{YYMMDD}-{連番}`（例: W260909-01。YYMMDDは作成日）を自動発行し、以後は固定・編集不可にした（`nextBilmenWorkNo()`。連番はその日の発行済み最大値+1）。詳細フォームの作業ID欄は入力欄から表示専用に変えた。一括自動作成そのものは引き続き`work_no`を入れない（5-3の狙いは維持）。②**予定の複製機能**: 詳細モーダルに「複製して新規登録」ボタンを追加。予定欄（日付・時刻・作業名・担当会社・入室/報知など）は引き継ぎ、作業ID・実績・報告書確認・中止・カレンダー連携は複製元から引き継がない（新しい1件として一から積む値のため）。③**一覧の並び順**: 常に予定日付・時刻の昇順にした。修正前はサーバー側の`order()`が`plan_start`（時刻）を見ておらず、同じ日付内の順序が旧`sort_order`（新規作成分は一律999）と`created_at`任せだったため、後から追加した早い時刻の予定が先に登録済みの遅い時刻の予定より下に来ることがあった。`plan_date`の次に`plan_start`を見るよう1行追加。④**連絡票PDFの改ページ**: 添付いただいた実物PDFで、1ページ5件固定の区切りのせいで5件目までに大きな余白を残したまま6件目（ガラス清掃・外面）が2ページ目へ溢れていた（13-12の見積もりが実際より保守的すぎた）。固定件数をやめ、**全件を高さ無制限の隠しシートに描いて実際の高さを計測し、1ページに収まるだけ詰めてページ割りを組み直してから改めて描画する**方式に変更（`useBilmenNoticePdfExport.jsx`。mm→pxの換算は自前で持たず、隠しシート自身の実測値を使うためズーム・DPI設定に依存しない）。Playwrightで、複製時に予定欄が引き継がれ実績等は空になること・保存時のPOSTに`work_no`が含まれないこと、6件（旧実装なら2ページに割れるケース）が1ページに収まること・30件が正しく複数ページ（6ページ）に分かれることを確認。lint・build確認済み。`docs/bilmen-plan.md`の13-5・5-1・2-2・8-2を更新。248番）。2026-09-09（**日報の新規明細フォーカスに画面スクロールを追加し、古紙回収の日付欄を入力欄らしい見た目に直した**（依頼。246番の追試フィードバック）。①**日報**: 246番でフォーカス自体は移るようになっていたが、実機では画面がその位置まで移動しないとの指摘。`focus()`だけだとブラウザ任せの自動スクロールになり信頼できないため、`focus({preventScroll:true})`で自動スクロールを止めたうえで`scrollIntoView({behavior:'smooth', block:'center'})`を明示的に呼ぶようにした。②**古紙回収**: 日付欄が編集できることが視覚的に分かりにくいとの指摘を受け、他の入力欄（`.paper-note-input`等）と同じ枠付きの見た目にした。**この対応中に、それら入力欄が参照していた`--border-subtle`というCSS変数がどこにも定義されておらず、枠線がずっと表示されていなかった不具合を発見**し、実在するトークン`--border-strong`（他画面の`.ui-input`と同じ）に差し替えた（Paper.css内の4箇所。他ページはこの変数を使っておらず影響なし）。あわせて祝日名のバッジ表示をやめ、日付の文字色を赤（祝日・日曜）／青（土曜）にする配色に変更（Waste.css等、他の日付列と同じ配色。モバイルでの横幅節約が目的）。休館日バッジは文言が短いため残した。祝日名自体は`aria-label`に含めてスクリーンリーダーからは分かるようにしている。Playwrightで、スクロール量が実際に変化すること・新しい明細行が画面内に収まること・古紙回収の入力欄に実際の枠線が描画されること（`getComputedStyle`で確認）・祝日の日付が赤字になり名前バッジは出ないこと・休館日バッジは引き続き出ることを確認。lint・build確認済み。247番）。2026-09-09（**日報の作業記録に日付欄へのフォーカス移動、古紙回収に日付の直接編集を追加した**（依頼）。①**日報**: 「＋」または「定型文から追加」で作業記録を追加した直後、その行の時刻欄へカーソルを移すようにした（明細には時刻・作業内容の2欄しか無く、245番で時刻に既定値〈現在時刻の5分切り捨て〉が自動で入るようになったため、内容を打ち始める前にその場で時刻を直せるようにする狙い）。追加した明細の`id`を`focusEntryIdRef`に一時保持し、`entries`の更新後に`data-entry-id`属性で該当行を探して時刻欄へ`focus()`する。②**古紙回収**: 回収予定日のセル自体を直接編集できるようにした。従来は日程がずれた週を備考への自由記入（例:「火曜に変更」）で扱っていたが、実際の日付が記録に残らないとの指摘を受け、透明化した`<input type="date">`をセルに重ねる形（`ReminderForm.jsx`の`.reminder-date-field`と同じ技法）にした。**変更すると元の日付の記録（重量・中止・備考）を新しい日付へ移し、元の行は削除する**（回収予定日はDBに持たないため、移動元は自動生成の空行に戻る）。**移動先の日付に既に記録がある場合は変更を拒否**し、上書きによるデータ消失を防ぐ（`setError`でその場に理由を表示。年度をまたぐ変更も同様に拒否する）。これにより右側の欄は日付変更の手段を兼ねる必要が無くなったため、**見出しを「日程変更・備考」から「備考」だけに変えた**（凡例文言・aria-labelも合わせて更新）。Playwrightで、日付セルの変更が正しいPUT（新日付・元データ引き継ぎ）とDELETE（元の`id`）を送ること、移動後に元の日付が空行へ戻り新しい日付に記録が現れること、既に記録がある日付への変更がエラー表示で拒否されること、「＋」「定型文から追加」どちらでも新しい行の時刻欄に実際にフォーカスが移ること（`document.activeElement`で確認）を確認。lint・build確認済み。246番）。2026-09-09（**古紙回収の画面を3点直し、日報の作業記録に時刻の既定値を入れた**（依頼）。①**表の列見出しを固定表示**にした（「段ボール」等が消えると何の欄か分からない、との指摘）。表のラッパーは横スクロール（`overflow-x: auto`）を持ち、CSSの仕様でそこは縦のスクロールコンテナにもなるため、ページ基準の`position: sticky`では列見出しが固定できない（プロジェクトスキル`sticky-header-overflow-trap`。カンバン列見出し・アーカイブ表で3回踏んだ罠と同じ）。そこで**画面の器（`.paper-page`）を縦のflexにし、表のラッパー（`.paper-table-wrap`）に残りの高さを渡して、その中で列見出しを`top: 0`に固定**した。カンバンのように`calc()`で高さを逆算する方式と違い、サマリやグラフの高さが変わっても自動で追随する（この形は`docs/ui-standard.md`の固定表示ヘッダー節にも追記）。`border-collapse: collapse`の表では貼り付いた`th`の下罫線が描かれないため罫線は内側の影で引き、縦横どちらにも固定する1列目は`z-index`を一段高くしている。②**ヘッダに「本日」ボタン**を追加（日報一覧と同じ流儀）。押すと今年度へ切り替えたうえで、**本日、または本日に一番近い過去の回収日**（回収は週1回なので水曜に開けば直前の月曜＝その週の回収日）の行までスクロールする。その行には常に色を付ける。③**日付を「9/7（月）」の形にして字下げ**（年は月見出し行が示すので省く）。固定列が詰まるぶん、スマートフォンで計量値の入力欄に幅を回せる。あわせて狭幅・低い画面ではサマリ（合計と月平均を横並びに、グラフを低く）を詰めて、表に高さを回すようにした（390×667でもページ側に縦スクロールが出ないことを確認）。④**日報の作業記録**は、「＋」「定型文から追加」で追加したときの時刻を**現在時刻の5分切り捨て**（例: 09:07→09:05。`nowHHMMFloor5()`）にした。2026-08-04に「後からまとめて入力する運用」を想定して空欄にした方針の変更（実際は作業のたびにその場で追加するため、既定値がある方が早いとの依頼）。切り上げにしないのは、まだ終わっていない時刻を書かないため。Playwrightで390×844・1280×800・390×667の3構成を検証し、縦スクロール中の列見出しが`elementFromPoint`で実際に描画されていること・横スクロール最右でも1列目が残ること・「本日」ボタンが他年度からでも該当行まで飛ぶこと・POSTされる`entry_time`が5分切り捨てになることを確認。lint・build確認済み。245番）。2026-09-08（**古紙回収の過去データ（Excel 2016年〜2026年）を全件移行した**（依頼。「過去データ移行のためExcelファイルを添付します」。243番の続き）。`scripts/import-paper-records-xlsx.py`を新設して取り込み、**545件（2016-01-05〜2026-08-31。うち中止10件）**を`paper_records`へ投入済み。**シートが2形式**あり、2020年〜2026年は1行=1回、2016〜2019年は月×回収日のクロス集計（8行1組で3か月分を横に並べる）なので、スクリプトは両方を読んで同じ形に揃える。旧形式のシート右端には「平成２８年度合計」のような年度集計ブロックがあり、回収日として緩く数字を拾うとこれを「28日」と誤読して年間合計（22492kg等）を1回分の実績として取り込んでしまうため、日付セルは「N日」または数字のみの形に限定している（当初これを踏んで気付いた）。シート間で重なる日付（新形式は年度末より先まで行があるため次のシートと重なる。11件）は「実績のある方／その日付の年度に一致するシートの方」を採用。検証は各回の4区分の和がExcel側の合計と一致するかを全件（591行）突き合わせ、投入後は年度別合計と2026年度の月別合計（483/240/475/270/799）が依頼元のスクリーンショットと一致することを確認した。年度別合計は2015年度2629kg（2016年1〜3月分）/2016年度11453/2017年度12241/2018年度12456/2019年度10825/2020年度8709/2021年度7365/2022年度7223/2023年度7257/2024年度6198/2025年度6732/2026年度2267（8月末時点）。**Excel側で見つかった要注意点2つ**（数値はExcelの実績値の方を採用）: ①「平成２８年度合計」の式が`=SUM(B32:M32)`でN列を含まず、2016/12/26の207kgが年度合計から漏れている（Excel上は11246kg、正しくは11453kg）、②2022-12-26の備考の日付が「2023/12/28」と1年ずれている（2022/12/28の誤記と思われるが判断できないため原文のまま取り込み）。`docs/task-management-spec-cloudflare.md` 4-18を更新。244番）。2026-09-08（**古紙回収（リサイクル用の古紙回収量）の記録機能を新設した**（依頼。「実装済みの廃棄物の仲間で『リサイクル用の古紙回収』の記録を別途Excelで毎週取っている。このシステム内で入力と管理ができるようにしてほしい」。Excel「2026年度 備後町コイズミビル月別古紙回収量一覧表」のスクリーンショット添付）。廃棄物実測値管理（4-15）と対になる機能として`/paper`（`src/pages/Paper.jsx`）を新設し、Excelの見え方（年度ごと・毎週月曜の行・段ボール／シュレッダ／雑誌／その他の4区分・月別集計＋グラフ）をそのまま移した。**回収予定日はDBに持たない設計**: 年度内（4月〜翌3月）の月曜を画面側で自動生成し（`collectDatesOfFiscalYear()`）、1件でも入力した回だけを`paper_records`へ保存する（Excelの「回収予定日（自動）」列と同じ考え方。未入力の週の空行をDBに作らない）。生成結果がExcelと一致すること（2026年度＝2026/04/06〜、52回）を確認済み。**祝日・休館日への対応**: 依頼元に確認したところ「原則毎週月曜だが、祝日や休館日と重なると中止したり日がずれたりする」との回答だったため、①中止した週は`skipped`を立てて合計・月平均の対象から外す、②日がずれた週は備考に自由記入する、の2本立てにし、あわせて祝日名（`/api/report/holidays`）と休館日（`closed_days`。自主検査表と共通）を日付欄にバッジ表示して「その週は中止になりやすい」と分かるようにした。**月平均は実績のある月だけで割る**（Excelが未到来の月を`#N/A`にして平均・近似曲線から外しているのと同じ考え方。画面には分母を「実績Nか月」と明示）。**表の1列目（回収予定日）は左端に固定**（frozen column。Waste.cssの月別一覧と同じ手法）し、モバイルで区分4列を横スクロールしながら入力しても行を見失わないようにした。**DB**: `paper_records`（`collect_date` unique・`skipped`・4区分・`note`。マイグレーション`add_paper_records`。本番適用済み）。**API**: `GET/PUT/DELETE /api/paper/records`（`worker/lib/paper.js`）。**導線**: ダッシュボードに「古紙回収」カード（当年度の合計・記録回数。新しい`IconRecycle`）を追加。Playwrightで添付Excelの実データを再現して検証し、月別合計（4月=483・5月=240）・月平均・中止行の除外・祝日/休館日バッジ・PUTペイロード・固定列がPC/390px幅とも正しいことを確認。lint・build確認済み。`docs/task-management-spec-cloudflare.md` 4-18・`supabase/schema.sql`を更新。なお**過去年度のデータ移行は244番で完了**（この時点ではExcelファイル未共有のため保留としていた）。243番）。2026-09-08（**FAXの判定を人が確認できるバナーを詳細画面に追加し、スパム回答で自動アーカイブするようにした**（依頼。「これまでFAXが業務外と判定されても確認・訂正する手段が無かった」）。タスク詳細画面（`TaskDetail.jsx`）の上部に、`channel='fax'`かつAIの生の判定（`ai_is_business_verdict`）が付いていて未回答のときだけ「このFAXを"当社業務"／"スパム"と判定しました。実際はどちらですか？」のバナーを表示し、〔業務〕〔スパム〕（誤操作防止のためスパムは黒地）ボタンで回答してもらう。**DB**: `tasks`に`ai_is_business_verdict`（AIの生の判定。読み取り成功時のみ）・`human_is_business_verdict`／`human_verdict_at`（人の回答と回答日時）の3列を追加（マイグレーション`add_fax_verdict_columns`）。両者を突き合わせればAIの判定精度を集計できる。**回答の反映**: `PATCH /api/tasks`が`human_is_business_verdict`を受け付け、〔スパム〕は`is_spam:true`も同時に送るため既存のスパム処理（完了＋アーカイブへ即移動）に乗る。回答はAIの判定と一致したかどうかを含めて操作ログに記録する。**学習へのフィードバックは見送り**: 判定結果をプロンプトへ自動反映する仕組み（few-shot化・再学習）は分類のたびにトークンを追加消費するため今回は実装せず、蓄積データは将来の精度改善の材料とする。**経緯の補足（重要）**: この機能は本セッション内で以前（アイドルタイムアウトによる環境再起動の直前）に実装・コミット（`465770a`）していたが、①本番DBへのマイグレーション適用、②`main`へのマージ・デプロイの両方が未実施のまま取り残されていた（再起動後、そのことを認識せず別の依頼に対応してしまったため）。依頼元が`schema.sql`について質問した際に、以前の完了報告のスクリーンショットを提示してもらったことで発覚し、DB適用（Supabase MCP経由で確認・適用）とマージ・デプロイを完了させた。`docs/task-management-spec-cloudflare.md` 4-7・tasksテーブルの列一覧を更新。Playwrightでバナー表示・〔業務〕クリック時のPATCHペイロードを確認。lint・build確認済み。242番）。2026-09-07（**ダッシュボードの「その他機能」「マスタ」「管理」のグループ配列を転置した**（依頼。「ダッシュボードのメインカードの『列』の位置に合わせて、グループ名を左から順に並べてほしい」「各リンクボタンはグループ名の下に縦方向に並べてほしい」）。従来は「グループが縦に並び、各グループ内のリンクは横並びで折り返す」構成だったのを転置し、「グループを横に並べ、各グループ内はリンクを縦に積む」構成に変更した。`linkGroups`を1つのグリッドコンテナ（`.portal-link-groups`。上のメインカード`.portal-grid`と同じ`repeat(auto-fit, minmax(...))`＋同じgapを使い、3列に収まる幅ではメインカードの列位置とおおむね揃う）でまとめて横並びにし、`.portal-links`を`flex-direction: column`に変更して各リンクボタンを幅100%の横長ボタン（`.portal-link`）として縦に積んだ。600px以下では1列に戻す（グループ自体を縦積みにし、各グループ内は引き続き縦並び）。PC(1280px)・タブレット(820px)・iPhone相当(390px)でPlaywrightにより表示確認済み（横スクロール無し）。`docs/task-management-spec-cloudflare.md` のポータル画面の節を更新。241番）。2026-09-07（**違反車両の明細で違反の種類（タグ）の表示位置がバラバラだったのを2行目に固定した**（依頼。「違反の種類の表示位置がバラバラになっているので2行目に固定してほしい」。スクリーンショット添付）。`.parking-list-main`は1行目に日付・ナンバー（`.parking-list-main-left`）と違反事項タグ（`.parking-list-tags`）を`justify-content: space-between`で横並びにする構成だったため、同一ナンバーの累計回数バッジ（`累計N回`）が付いて1行目が長くなる記録だけタグが2行目へ折り返り、付かない記録ではタグが1行目に収まってしまい、記録によって表示位置がバラつく不具合になっていた。`.parking-list-tags`に`flex-basis: 100%`を指定し、内容量によらず常に2行目に固定した（`src/pages/Dashboard.css`）。Playwrightで累計バッジの有無が混在するデータを用意し、全ての行でタグが2行目に来ることを確認（PC幅・390px幅とも）。lint・build確認済み。`docs/task-management-spec-cloudflare.md` 4-13を更新。240番）。2026-09-07（**リマインダーの通知タイミングの日付欄・時刻欄を1行にまとめた**（依頼。「日付と時刻を2行に分けずに1行で収まりそうなので調整してほしい」。238番でフィールド内表示に改修したことで日付欄がネイティブ部品の表示幅に縛られなくなり、2行に分けていた理由が無くなったための調整）。`src/components/ReminderForm.jsx`で日付欄と時刻欄を`.reminder-notify-row`という1つの横並びに変更。実装時に561〜600px幅の間だけ、1回目/2回目を2カラムに分ける`is-halves`と組み合わさって日付欄の文字が欠ける不具合を発見（モーダル`.ui-modal.is-sm`の最大幅620pxに対し、ビューポート幅がまだそれ未満の狭い帯で2カラムが窮屈になる）。Playwrightで390〜1280pxまで幅を細かく走査し、`scrollWidth`と`clientWidth`の比較で文字欠けを機械的に検出した上で、1回目/2回目を縦積みにするブレークポイントを560pxから660pxへ拡大して解消（`src/pages/Reminders.css`の`.reminder-notify-fields`）。lint・build確認済み。`docs/task-management-spec-cloudflare.md` 4-17を更新。239番）。2026-09-07（**リマインダー画面の日付欄をフィールド内表示に改修し、APIの1日上限機能を2点修正した**（依頼。「曜日表示はフィールド内に yyyy/mm/dd (曜日) で表示してほしい」「1日の上限に達したときの警告バナーのジャンプ先を「設定」から「従量課金」の画面に変更してほしい」「1日の上限の入力欄の下の説明文中の"日付が変われば自動的に再開します。"を文末に移動し、改行してから"＊再開のタイミング：翌日。上限を引き上げた場合は「今すぐ取得」で確認してください。"を追記してほしい」）。**リマインダーの日付欄**: 237番で入れた「ネイティブ日付欄の隣に曜日バッジを添える」方式では、フィールド内表示にならず、ネイティブ部品自体のブラウザ・ロケール依存の表示（曜日表示前の"09/08/2026"等）も残ってしまうため撤回。`src/components/ReminderForm.jsx`に`DateField`コンポーネントを新設し、透明化した`<input type="date">`を実際の操作窓口として使い、その上に`formatDateWithWeekday()`（`src/lib/format.js`。日付部分と曜日部分を別々に組み立てて連結し、常に`yyyy/mm/dd (曜)`で固定する）の文字列を表示する`<div>`を重ねるカスタム日付欄に変更（期限日付・通知タイミング1回目・2回目の3箇所）。これにより通知タイミングの日付欄が`is-halves`の2カラムで欠けて表示される不具合も解消。一覧側の表示も同じ`formatDateWithWeekday()`に統一。**APIの1日上限機能**: ①ダッシュボードの「AI利用が1日の上限に達しました」バナーの「上限を変更」リンクを`/settings`から、上限の入力欄がある`/usage`（従量課金事項）へ変更（`src/pages/Dashboard.jsx`）。②`src/components/UsagePanel.jsx`の1日あたり上限の説明文を、「日付が変われば自動的に再開します。」を文末に移動し、改行の上で「＊再開のタイミング：翌日。上限を引き上げた場合は「今すぐ取得」で確認してください。」を追記する形に変更。Playwrightでリマインダー編集モーダル（PC幅・390px幅、クリック→ネイティブpickerへの到達確認含む）・ダッシュボードのバナーリンク先・従量課金事項画面の説明文表示を確認。lint・build確認済み。`docs/task-management-spec-cloudflare.md`のリマインダー4-17・API上限の記述を更新。238番）。2026-09-07（**リマインダー画面に曜日表示を追加した**（依頼。「日付に"（曜）"表記を追加してほしい」「通知の日付は現状でも表示が欠けているので、曜日を含めて収まるように横幅を取ってほしい」）。**一覧**: 期限日付・通知タイミングを`formatDateWithWeekday()`（`src/lib/format.js`。`equipment.js`の`formatEquipmentDate()`と同じ、ja-JPロケールに`weekday:'short'`を含めると自動で`yyyy/mm/dd(曜)`になる仕組み）で曜日付き表示に変更。**編集モーダル**: ネイティブの`<input type="date">`自体は曜日を表示できないため、`weekdayLabel()`で作った「（月）」形式のバッジを日付欄の隣に追加。通知タイミングの日付＋時刻入力は、横並びのままだと（特に1回目/2回目を`is-halves`で半分幅にした状態で）ネイティブ日付部品内部の文字が欠けて表示される不具合があったため、日付＋曜日の行と時刻の行を分けて縦に積み、560px以下では1回目/2回目自体も縦積みにするレイアウトへ変更（`.reminder-notify-fields`）。Playwrightで一覧・編集モーダル（PC幅・390px幅）を確認し、クリッピング（要素のはみ出し・ネイティブ日付部品内の文字欠け）が無いことを確認。lint・build確認済み。`docs/task-management-spec-cloudflare.md` 4-17を更新。237番）。2026-09-07（**リマインダー機能を修正した**（依頼。「通知には時刻も設定できるようにしてほしい（既定10:00）」「期限を入力したら既定で前日と1週間前に通知日をセットしてほしい」）。**通知タイミングに時刻を追加**: `notify_time_1`（既定`10:00:00`）・`notify_time_2`列を`reminders`テーブルに追加（マイグレーション`add_reminder_notify_time`）。入力フォーム（`ReminderForm.jsx`）・一覧（`Reminders.jsx`）とも日付＋時刻を扱うように変更。**通知チェックを日付単位から日時単位へ再設計**: 時刻指定に対応するため、旧「1日1回だけチェック」方式（`settings.reminder_check_done_on`・`runReminderCheckOnce()`）を廃止し、cronの5分刻みで毎回`checkReminderNotifications()`を呼ぶ方式に変更（`worker/index.js`の`runReminderCheck()`）。判定は`notify_date_1 <= 今日`で対象を絞った上で、日付＋時刻をJSTのタイムスタンプに変換（`+09:00`を文字列に直接埋め込み、Workerの実行環境がUTCでも正しく解釈させる`jstDateTimeToEpoch()`）し、現在時刻と比較（小さなテーブルへの1回のSELECTのみのため5分刻みでも負荷は無視できる）。**通知タイミングの初期値の自動提案を変更**: 新規登録フォームで期限日付を入力した際の自動提案を、1回目=30日前・2回目=7日前から**1回目=1週間前・2回目=前日**に変更（時刻は既定10:00のまま）。`docs/task-management-spec-cloudflare.md` 4-17・DBキー一覧の記述を更新。lint・build・Playwrightで検証済み（自動提案の日付・時刻、一覧表示の日時フォーマットを確認）。236番）。2026-09-07（**リマインダー機能を新設した**（依頼。「Anthropic APIキーの更新のような期限のある運用作業を、いざその時に内容・目的・手順まで思い出せる自信がない」との相談を受けて実装）。**管理項目**: タイトル・期限日付・通知タイミング（1回目必須・2回目任意）・詳細・対応の要領・対応済みフラグ。**新テーブル`reminders`**（`contacts`と同じ形。uuid PK・`set_updated_at()`トリガー・RLS＋`anon`/`authenticated`権限剥奪）。**通知**: `worker/index.js`の`scheduled`ハンドラに、メール取得パイプラインとは**独立**の1日1回チェック（`runReminderCheckOnce()`→`worker/lib/reminders.js`の`checkReminderNotifications()`）を追加。判定は「通知タイミングの日付ちょうど」ではなく**「その日以降でまだ送っていなければ送る」**（Workerが落ちていた等での取りこぼしを防ぐ。9章のサブリクエスト予算・凍結検知と同じ考え方）。1日1回への抑制は`settings.reminder_check_done_on`（`cleanup_done_on`と同じパターン）。**通知からのジャンプ**: Web Push（`worker/lib/push.js`の新しい`notifyReminder()`）のペイロードに`url: /reminders/:id`を積み、タップするとその行が開いた状態で画面が開く（`useParams()`で`:id`を検知し、一覧に無ければ`GET /api/reminders?id=`で単体取得。`/reports/:date`と同じ考え方。Service Workerの通知クリック処理は`data.url`を汎用的に開く既存実装のため変更不要だった）。**画面**: `src/pages/Reminders.jsx`＋編集モーダル`src/components/ReminderForm.jsx`（`Contacts.jsx`/`ContactForm.jsx`と同じ`.ui-page`/`FeatureHeader`/`.ui-table`/`.ui-modal`標準構成）。未対応・対応済みでグルーピング表示し、未対応行は`dueStatus()`（タスクカードと共通）で期限超過・期限間近を赤系バッジ表示。新規登録フォームは期限日付の入力時に通知タイミングが空欄なら1回目=30日前・2回目=7日前を自動提案する（保存前に変更可）。owner・備品出庫限定ロールには関係が無いため連絡帳と同じ`RequireStaff`。ハンバーガーメニュー共通領域とダッシュボードの「管理」グループから入る。**API**: `GET/POST/PATCH/DELETE /api/reminders`（`worker/lib/reminders.js`）。`GET ?id=`で単体取得、`PATCH {id, done}`のみで対応済み切替（本文の再入力不要）。**初期登録**: ①「Anthropic APIキーの更新」（期限2027-09-07。234番で発行したキーの有効期限）、②「年次バックアップ復元ドリル」（期限2027-08-27。前回2026-08-27実施分の1年後）の2件を登録済み。**検証**: Playwrightで一覧（PC・スマホ幅）・通知からのジャンプ（`/reminders/:id`で編集モーダルが開いた状態になることを確認）・新規登録フォームの通知タイミング自動提案・スマホ幅での表の横スクロール（対応済みボタンがラッパー内スクロールで到達できることを確認。ページ本体は横スクロールしない）を確認。lint・build確認済み。**実機でのWeb Push配信自体は4-9と同じく未検証**（このAI環境では確認できない。翌日以降の実際の通知タイミングで端末に届くかを見てほしい）。`docs/task-management-spec-cloudflare.md` 4-17・DBキー一覧・共通メニューの記述を更新。235番）。2026-09-07（**Anthropic APIキーの契約を個人アカウントから会社アカウントへ移管した**（依頼。2026-09-03〜04の課金事故でクレジットが枯渇したのを機に、従来 richard.nishikawa@gmail.com（個人）名義だった契約を `eiwa.public@gmail.com`（会社共有アドレス）名義へ切り替えた。5章の記載は「2026-07-13にAnthropicも会社アカウントへ移管済み」だったが**これは誤りで、実際には2026-09-07まで個人アカウントのままだった**ため、5章を訂正済み）。**手順**: ①会社アカウントで新しい組織を作成しクレジットをチャージ（前払い・オートチャージOFF）、②新しいAPIキーを発行（名前 `task-management-prod`・**スコープはワークスペース**・有効期限2027-09-07）、③GitHub Secretsの `ANTHROPIC_API_KEY` を新しいキーへ更新、④空コミットでデプロイしてWorkerへ同期、⑤ハンバーガーメニューの「今すぐ取得」で動作確認（処理ログに緑の「メール取得」が記録され、赤いクレジット不足バナーも消えたことを確認済み）。**組織スコープではなくワークスペーススコープを選んだ理由**: 組織スコープはAdmin API（請求・メンバー・他のAPIキーの管理）まで含む強い権限で、このWorkerが必要とするMessages API呼び出しには過剰であるうえ、コード側が `anthropic-workspace-id` ヘッダーを送っていないため組織スコープキーでは正しく認証されない可能性が高かった（最小権限の原則）。個人アカウント側の古いAPIキーは依頼元により削除済み。**新キーの有効期限は2027-09-07（1年後）のため、期限が近づいたら更新（再発行）が必要**（残課題に追加）。234番）。2026-09-05（**タスク画面のアーカイブボタンを大きく目立たせ、ダッシュボードの機能導線を再編した**（依頼「もう少し大きく目立つように」）。①`.icon-btn-archive` を既定サイズ+8pxに拡大し、常時色付きの塗り＋枠線（`--color-primary-soft`背景・`--color-primary`枠線）で目立たせた（従来はホバー時のみ色が付く控えめな見た目だった）。②ダッシュボード下部の導線を**「その他機能」（雛形ファイル・連絡帳）／「マスタ」（日報用作業定型文・備品マスタ・備品用テナントマスタ・ビルメン作業マスタ。それぞれ旧名称から改称）／「管理」（処理ログ・タスク設定・従量課金事項）**の3グループへ再編し、**ダッシュボード側からはアーカイブへのリンクを削除してタスク画面側のボタンに一本化**した（`Portal.jsx`の`links`配列を`linkGroups`へ再構成。グループはリンクが0件なら非表示）。`docs/task-management-spec-cloudflare.md` 4-3を更新。lint・build・デプロイ確認済み。233番）。2026-09-05（**Gemini移行の Phase 1（プロバイダ抽象化＋金額の確定保存）だけを先行実施し、本番反映した**（依頼。社長との調整が週明けになるため、判断を待たずに入れられるぶんだけ進めた。**挙動は一切変わらない**）。①`worker/lib/ai/` を新設し、`prompts.js`（3つのシステムプロンプト。**文面は1文字も変えていない**）・`json.js`（extractJson）・`anthropic.js`（旧 worker/lib/anthropic.js の移設。**API呼び出しのロジックは無変更**）・`pricing.js`（提供元ごとの単価と resolveProvider）・`index.js`（切り替え口）に分割。`pipeline.js`/`reports.js`/`waste.js` は import 先を変えて `settings.ai_provider` を渡すだけで、**判定ロジックには一切触れていない**。未実装・未知の provider は既定（anthropic）へフォールバックするため設定ミスで業務は止まらない。②DBに `cost_usd` 列を追加（`api_usage`・`api_usage_daily`）し、RPCに `p_cost` を追加。**金額を「加算した時点の単価」で確定させて保存する**方式に変更した（従来はトークン数×Claude単価を表示時に計算しており、提供元が混在した月の金額とサーキットブレーカーが破綻するため）。既存行はClaude単価でバックフィル済み。画面も `rowCostUSD()` で記録済みの金額を優先し、持っていない古い行だけ従来どおり試算する。③あわせて、列を足すたびに積み上がっていた `add_api_usage` の**旧オーバーロード3つを削除**した（`function is not unique` になり得る潜在的な事故要因。旧シグネチャでの呼び出しも新関数に一意に解決できることを確認済み＝デプロイ前の旧Workerが動いている間も利用量の記録は壊れない）。**検証**: 移設前後で3つのシステムプロンプトが1文字も違わないことを機械的に照合（git から旧ファイルを取り出して文字列比較。3,740字/521字/579字がすべて完全一致）、`rowCostUSD()` の4パターン、旧シグネチャでのRPC解決、lint・build・`wrangler deploy --dry-run`。`settings` に `ai_provider`（既定 anthropic）を本番投入済み。**これで `settings.ai_provider` を切り替えるだけで提供元を変えられる状態になった**（Gemini実装はPhase 2）。戻すのは設定値を戻すだけでデプロイ不要。232番）。2026-09-05（**【重要な訂正】Gemini API も「前払いクレジット＋自動リチャージOFF」が選べることを実画面で確認した**（依頼元が AI Studio の Dashboard → 使用量と請求 → 課金 の画面を確認）。前日までの記述では「Geminiは後払いが基本なので、Anthropicの前払い＋自動リチャージOFFに相当する歯止めをどう再現するかが移行の最大の課題」としていたが、**そもそも課題ではなかった**。実画面に「**前払い(プリペイド)**」「**オートチャージ: オフ**」「クレジット残高¥0 → サービスを再開するにはクレジット残高が0ドル以上必要です」と表示されており、**残高が尽きたらAPIが止まるだけで追加請求は発生しない＝Anthropicと完全に同形**。あわせて「有料1・$250 請求先アカウントの階層の上限」（Tier 1のtier上限）も実在を確認。クレジットは払い戻し不可・**有効期限は購入日から1年**（年600円の見込みなので$5で約1年分。使い残しは失効）。**Spend cap（月額の支出上限）は前払い方式では必須ではなく、二重の歯止めとして任意併用するもの**という位置づけに整理し直した。移行後の安全装置は①前払い＋オートチャージOFF ②Spend cap／Quota override（任意） ③アプリ側の1日あたり上限（9章。そのまま流用）で**現行と完全に同形**になる。**これにより「乗り換えると青天井に近づく」という懸念は解消**し、残る判断材料は費用（年約1,730円→約600円）・モデル世代交代の頻度・精度の実測だけになった。`docs/ai-cost-and-alternatives.md` 11-8/11-9 を訂正・更新。**残作業**: AI Studio 左メニューの「利用額」（プロジェクト単位の支出上限）と「レート制限」（現tierのモデル別RPM/RPDと利用可能なモデルID）の画面確認、Additional Termsの該当条項のスクリーンショット、`gemini-2.5-flash-lite`の廃止日と後継モデルのID・単価。なお確認は**個人アカウント（プロジェクト`Gemini-test`）**で行っており、本番採用時は会社側のアカウント・プロジェクトで同じ設定を作り直す必要がある。231番）。2026-09-05（**Gemini移行の未確定事項について依頼元がGemini（チャット）に確認した回答を受領し、独立に裏取りしたうえで `docs/ai-cost-and-alternatives.md` 11-9 にまとめた**）。**最大の懸念だった「請求のハードキャップ」は解消される見込み**: Google AI Studio の **Project Spend Cap**（月額の支出上限。超過でAPIが自動停止）が2026-03-16に提供開始されており、2026-04-01からは請求アカウント単位のtier上限も必須化されている（Web検索で独立に裏取り済み）。これによりAnthropicの「前払い＋自動リチャージOFF」に相当する歯止めが再現でき、移行後は**①Spend cap（月次）②Quota override（1日あたりリクエスト数。超過は429「You exceeded your current quota」）③アプリ側の1日あたり上限（9章。そのまま流用）**の三重になり現行と同等以上になる。ただし**Spend capには約10分の反映遅延**があるとの情報があるため、上限額は「超えても許容できる額」で設定する。**一方で新しいリスクが1つ判明**: 最安の `gemini-2.5-flash-lite`（$0.10/$0.40）は**廃止時期が不透明**で、Gemini APIの廃止一覧は「未定」・Agent Platform側は2026-10-20という日付が出ている（Gemini 3のGA後に確定日を設定し6か月前告知との説明）。後継のFlash-Lite世代は$0.30/$2.50という情報があり、**計画の単価前提は後者（年約615円・現行の約1/3）に置き直した**（1/10という数字で社内説明するとモデル世代交代のたびに説明し直しになるため。節約額は年1,100円程度）。その他の確認結果: 課金はCloud Billingに紐づく／無料・有料は**プロジェクト単位**で切り替わる／有料枠は学習に使われない（Additional Terms > Paid Services > How Google Uses Your Data）／**Gemini Developer APIはリージョン指定不可（グローバル）だが現行のAnthropic APIも同様なので現状と同等**／Cloud Functionでの請求無効化は副作用が大きく**採用しない**。実装への反映として、**429は一時的なレート制限とSpend cap/Quota到達の両方で返り本文も似るため、短時間に連続したらリトライせず停止してクレジット不足と同じ扱い（バナー＋Push通知）にする**方針を追記。**依頼元にお願いした残作業**: ①Spend capの実画面のスクリーンショット（Geminiの回答でこの最重要項目にだけ公式URLが無かったため）、②Additional Termsの該当条項のスクリーンショット、③`gemini-2.5-flash-lite`の廃止日と後継モデルのID・単価、④Spend capの反映遅延に関する公式記述の有無。230番）。2026-09-05（**Gemini有料枠へ切り替える場合の実装計画を `docs/ai-cost-and-alternatives.md` の11章としてまとめた**（依頼。前提は①Anthropicへ戻す可能性が高いので設定レベルで切り替えられること、②これまでチューニングしてきた判定ロジックが生かせるかを明確にすること）。**②への回答: アプリ側ロジックは1行も組み直しにならない**。コードを確認した結果、AI提供元に依存するのは `worker/lib/anthropic.js`（337行）だけで、**返信検知はAIを一切使っていない純粋なJavaScript**（件名ベース／スレッドベース／フォームのアドレス一致・時系列ガード・顧客発の返信でステータスを戻す処理・counterpart特定・誤検知ガード）、**FAX判定は `isFaxGatewayEmail()` がAIの channel より優先**、**業務外判定の扱い（FAX・實守紙業は業務外でも必ずタスク化／`processed_messages` への記録）と担当者の正規化・フォールバックもすべてアプリ側**、**振り分けルール本体は `settings.org_context`/`business_keywords`（DBの設定値）**。AIを呼んでいるのは3ファイル3,415行のうち3行だけ。組み直しになるのは「ロジック」ではなく「プロンプトの効き方」で、文面はそのまま移植でき、再調整が要るかは検証で洗い出す。**①への回答: `settings.ai_provider`（anthropic/gemini・既定anthropic）で切り替える**。`worker/lib/ai/`（index/prompts/anthropic/gemini）に整理し、**現行のAnthropic実装は削除も改変もしない**（プロンプト本文を prompts.js へ移すだけ）。デプロイ不要・即時ロールバック可能。計画の要点: Gemini側の実装差分（inline_data・responseMimeType・usageMetadata・thoughtsTokenCount・429の二義性）、**`api_usage`/`api_usage_daily` に `cost_usd` 列を追加して加算時に金額を確定させる設計変更**（提供元が混在した月の金額とサーキットブレーカーが破綻するため。切り替えの有無にかかわらず有用なのでPhase1で先行実施可）、**精度検証は過去3ヶ月のtasks約200件＋FAX全件のオフライン再分類**（合否基準: 業務メールの業務外誤判定は0件が必須・担当者一致率90%以上・channel一致率100%・ハルシネーション無し）＋任意のシャドー運用、工程はPhase0〜5でコード2日・検証込み3日、撤退基準（業務メールの取りこぼし1件でロールバック等）。**未確定事項として、Google Cloud側で請求上限（Anthropicの前払い＋自動リチャージOFFに相当する歯止め）が設定できるかを切り替え前に必ず確認すること**を明記（ここが弱いと乗り換えでかえって青天井に近づく）。229番）。2026-09-05（**Gemini（無料枠）への乗り換えを再検討し、`docs/ai-cost-and-alternatives.md` に10章として追記した**（依頼。社長が従量課金の発生自体に消極的なため、5章の結論を現時点の情報で見直した）。**結論は5章から変わらず「無料枠は採用不可」**。2026年時点でも Gemini API の無料枠は**送信内容がGoogleの製品改善（モデル学習）に利用され得る**条件が続いており（有料枠では利用されない）、顧客の見積・請求・FAX（金額・数量・納期）や問い合わせ本文（会社名・氏名・連絡先）を送る本システムには適さない。加えて、無料枠では金額がゼロになるため**9章で作った金額ベースの1日あたり上限（サーキットブレーカー）が機能しなくなり、回数ベースへの作り直しが必要**になる、2026年だけで無料枠の縮小（4/1・Pro系除外）とモデル廃止（6/1・2.0 Flash）が起きており**条件変更への追随という保守工数が発生する**、というデメリットも整理した。**一方で新しい論点を1つ提示**: 「無料か有料か」ではなく「有料でも桁が変わる」。Gemini の Flash-Lite 系はClaude Haiku 4.5（$1/$5）に対して**1桁安い**ため、乗り換えれば実績ベースで**年間約1,730円 → 約165〜615円**になり、暴走事故時の被害額も1桁下がる（9/3の$1.27/日→$0.13/日相当）。移行工数は`worker/lib/anthropic.js`（337行・公開関数3つ・呼び出し元3箇所）の差し替えでコード作業は半日〜1日、**実メール・実FAXでの精度再検証を含めて2〜3日**と見積もった。推奨順位は①現状維持（前払い＋自動リチャージOFF＋1日上限の三重の歯止めで実質的に青天井ではない）→②金額を下げたいならGemini**有料**枠→③無料枠は採用不可。**注意: この作業環境からは `ai.google.dev`・`cloud.google.com` へ到達できず（egress制限）、外部情報はWeb検索結果（第三者記事）に基づくため、発注・判断の前に公式ページでの裏取りが必要**（10章冒頭に明記）。当システム側の数値（実測コスト・呼び出し箇所・移行工数）は実データ・実コードに基づく確定情報。228番）。2026-09-05（**従量課金事項の画面（`/usage`）に「運用上の留意事項・設定要領」を追加した**（依頼）。219〜226番で分かったことのうち、**運用する人が知っておく必要があること**だけを画面に出す（設計の詳細・経緯はドキュメント側に残し、画面には持ち込まない）。構成は4節: ①**平常時の目安**（0.06〜0.08ドル/日・月2〜3ドル。0.2ドル/日を超える日が続いたら異常。確定額はAnthropicの請求が正）、②**AIが止まったときの見分け方**（クレジット不足のバナー＋通知／1日の上限到達のバナー＋通知／処理ログの赤い「メール取得エラー」の3つを「画面に出るもの・意味・対処」の表で対比。AIが止まってもAI以外の機能は使えることを明記）、③**設定の要領**（上限は0.10ドルを下回らない・試験時は0.05にして必ず戻す・Anthropic側の自動リチャージはオフにして二重の歯止め・「今すぐ取得」の連打は費用がかかる）、④**処理ログの読み方**（「次回へ繰り越し」は取りこぼしではなく対処不要／赤い「外部リクエストが上限に近づいています」が出たら**まず進行中タスクを整理して「完了」にする**のがいちばん効く／放置すると返信検知・カレンダー・利用量記録が静かに失敗する）。表は `.usage-guide-table-wrap` で表だけ横スクロールさせ、ページ本体は横に溢れさせない（`docs/ui-standard.md` の方針どおり）。lint・build確認済み。**PC（1280px）・iPhone相当（390px）でPlaywrightによる表示確認済み**（本文の横スクロール無し）。227番）。2026-09-05（**Workers有料プランへ移行せずに済むよう、サブリクエストを呼ぶ回数そのものを減らした**（依頼元の「Workers Paidへの移行は避けたい」との意向を受けた対策。225番の予算方式は「上限に当たっても壊れない」ようにするものだが、それだけでは繰り越しが常態化して返信検知が遅れる）。**決定打は返信検知の対象の絞り込み**。従来は進行中タスク1件につきGmailスレッドを1回読んでいた（30件＝30回）が、実際には大半のスレッドは前回から何も動いていない。`messages.list` の応答には各メッセージの `threadId` が含まれるため、**1リクエストで「直近に動きのあったスレッドID」の集合が本文を取らずに手に入る**（`listActiveThreadIds`。`newer_than:<reply_scan_days>d`・既定3日）。この集合に含まれるタスクだけを読むようにした。取得に失敗したときは絞り込みをあきらめて従来どおり全件を候補にする（絞り込みの失敗で返信検知が止まる、という悪い倒れ方を避ける）。あわせて**動きの無いタスクからも毎回3件だけ見る背景スイープ**（`REPLY_CHECK_SWEEP_TASKS`）を入れ、検索窓の外で起きた見落としを時間をかけて拾い直せるようにした（`reply_check_cursor` の役割はこちらに移した）。他に、①カレンダー名→IDの解決結果を `settings.calendar_id_cache` に保存し `calendarList` を毎回呼ばない、②古いログ・判定記録の掃除を1日1回だけにする（`cleanup_done_on`。従来は巡回のたびにdeleteを2回出していた）、③上限アラート・クレジット不足アラートの解除は実際に立っているときだけ書き込む、を実施。**予防策として、使用数が上限の8割を超えた日は処理ログに赤い`error`で1日1回だけ警告を出す**（`subrequest_warn_on`。上限に当たってから気づくのでは、9/3と同じく記録処理ごと失敗して画面に何も残らないため）。警告が慢性的に出るようになったら、**①進行中タスクの整理 → ②`reply_scan_days` を短く → ③`REPLY_CHECK_SWEEP_TASKS` を減らす → ④Workers Paidへ移行し `subrequest_limit` を上げる**、の順で検討する。`settings` に `reply_scan_days`・`subrequest_warn_on`・`cleanup_done_on`・`calendar_id_cache` を本番投入済み。lint・build確認済み。**本番の巡回で確認済み**（2026-09-05 09:45 JST: `subrequests {used:23, limit:50}`・**繰り越し0件**（直前の09:10は返信検知18件の繰り越しがあった）・`cleanup_done_on` と `reply_check_cursor` の前進を確認。エラー無しの緑の「メール取得」ログ）。なお `calendar_name` は現在カレンダーIDが直接指定（`eiwa.public@gmail.com`）されているため `calendarList` はもともと呼ばれておらず、`calendar_id_cache` は名前指定に戻した場合の保険として入れてある。226番）。2026-09-05（**9/3の課金事故で未確定だった「取得窓が凍結した根本原因」をCloudflare Workersのログで確定し、サブリクエスト上限への対策を入れた**（依頼元がCloudflareからダウンロードした観測ログ（9/3 17:03〜23:59 JST・1,000行）を解析。223番で「未確定・確定にはWorkersログの確認が必要」としていた点が確定した。**原因は `Too many subrequests by single Worker invocation`（1回のWorker呼び出しで出せる外部リクエスト数の上限。無料プランは50）**。稼働時間内の巡回では毎回この上限に達しており、上限到達後に実行されるはずだった `reply-check`（返信検知）・`calendar`（カレンダー登録）・`archive`（アーカイブ）・`usage`（**Claude利用量の記録**）・操作ログの書き込み・そして**手順7の `last_fetch_at` 更新**が軒並み失敗していた。つまり223番の「取得窓の凍結」はサブリクエスト上限超過の結果であり、**サブリクエスト上限超過 → last_fetch_at が前進しない → 間隔ゲート素通り＋同じメールの再取得 → 1日約120回の再分類 → $1.27/日** という因果が最後までつながった。同時に、従量課金事項の画面が実額より少なく出ていた理由（`usage` の記録自体が失敗していた）も判明した。**同じログでの実測値**: 17:05〜17:55 の11回はすべて `created:0 / nonBusiness:2 / 入力9,450トークン` で完全一致（再分類の直接証拠）、1回の実行時間は16〜22秒（平常0.3〜1秒）。**対策**: `worker/lib/subrequests.js` を新設し、サブリクエストの使用数を数えながら**残りが尽きる前に重い処理を打ち切る**方式にした（末尾の記録処理ぶん（`TAIL_RESERVE`=12）は常に取り置く）。内訳は ①**処理済み・業務外判定済みのメッセージは `getMessage` より前にスキップ**（従来は本文取得の後に判定しており、取得窓に残る処理済みメールのぶんだけ毎回Gmailを叩いていた。40通なら40回で上限50の大半を消費）、②**返信検知を1巡回あたり12件までに制限**（`REPLY_CHECK_MAX_TASKS`。9/3時点で進行中30件＝スレッド読み取り30回。「未処理」は対応漏れに直結するので毎回全件、「返信済み」は余った枠を `settings.reply_check_cursor` で前回の続きから順に回す）、③**予算切れ時はメール処理を打ち切り、`last_fetch_at` を「処理し終えた最後のメールの受信時刻−1秒」までしか進めない**（現在時刻まで進めると未処理のメールを永久に取りこぼすため。凍結もしないので223番の凍結検知が誤発報しない）、④カレンダー登録も予算が無ければ次の巡回へ繰り越し、⑤`Too many subrequests` を検知したら処理ログに日本語の説明を添えて赤い`error`で残す、⑥繰り越した件数を処理ログ本文に「次回へ繰り越し（…）」として表示。上限値は `settings.subrequest_limit`（既定50）で変更でき、Workers Paid（1000）へ上げた際はここを増やす。`settings` に `subrequest_limit`・`reply_check_cursor` を本番投入済み。lint・build確認済み。**本番の巡回で効果を確認済み**（2026-09-05 09:10 JST の処理ログ: `subrequests {used:25, limit:50}`＝上限の半分、`Too many subrequests` は消滅、手順6・7まで完走し `last_fetch_at`・`last_run_at` が前進、アーカイブ2件も実行、`reply_check_cursor` が174へ前進、返信検知18件は次回へ繰り越し。残る唯一のエラーはクレジット残高不足のみ）。225番）。2026-09-04（**AI利用の1日あたり上限の設定ミス（$0.05）を修正し、低すぎる値への警告を追加した**（220番で実装したサーキットブレーカーの上限値`settings.daily_api_cost_limit_usd`が本番で`0.05`になっていた。既定`0.50`の打ち間違いと思われる。**平常時の実績は$0.06〜0.08/日のため、この値では平常の利用でほぼ毎日ブレーカーが作動し、メールの自動分類が止まったままになる**状態だった。歯止めそのものが業務を止める側に倒れており見つけにくい。本番の値を`0.5`へ戻した。再発防止として、従量課金事項の画面の上限入力欄で**入力値が$0.10を下回っている間は赤い警告を表示**するようにした（`LOW_LIMIT_WARN_USD`。入力欄の下限・刻みが0.05のため矢印キーの操作だけでも到達してしまう）。上限を下げること自体は禁止していない（意図して下げる場合があり得るため）が、平常運転の実績を下回っていることは必ず画面に出る。lint・build確認済み。**実機確認は未実施**。224番）。2026-09-04（**9/3の課金事故の原因を再調査し、引き金だった「取得窓の凍結」に対策を入れた**（依頼元から「なぜ9/4から急にその現象が始まったのか」と問われて再調査。**当初の見立て「添付付きの営業メールが集中して顕在化した」は誤りだった**。実データで確定した引き金は`settings.last_fetch_at`が9/3に`2026-09-02T23:35:46Z`のまま丸一日更新されなかったこと（日次バックアップリポジトリの`data.sql`の`settings`を9/2・9/3・9/4の3世代で突き合わせて確定）。前進しなくなると①更新間隔ゲート`if (!force && lastFetchAt)`の経過時間が常に間隔を超えてゲートが素通りし、cronの5分間隔がそのまま実行間隔になる（1日19回→約120回）、②取得クエリ`after:${lastFetchAt}`の窓が固定され毎回同じメールが返る、の2経路で費用が跳ね上がる。9/3 08:01〜08:15の処理ログは取得6件・業務外2件・入力9,450トークンが4回連続で完全一致しており再分類の証拠。1実行$0.0121×106回＝$1.28で実測$1.27と一致する。**再分類されていたのは添付のない平文メール2通で、添付PDFは事故の要件ではなかった**。対策として`settings.last_run_at`を新設し、**更新間隔ゲートの判定を`last_fetch_at`から`last_run_at`へ移した**（`last_run_at`はゲート通過直後・**Claude呼び出しより前**に記録するので、実行が途中で落ちても次のcron刻みはゲートで止まる。記録に失敗した場合は抑制が効かなくなるため安全側に倒してその回の実行を見送る）。`last_fetch_at`自体は**従来どおり完走時のみ前進**させる（途中で前進させるとそのメールを永久に取りこぼす。anthropic.js冒頭の2026-07-27の事例）。あわせて**取得窓の凍結検知**を追加し、`last_run_at`が`last_fetch_at`より間隔の2倍以上先行したら「実行は来ているのに完走していない」とみなして処理ログに`error`種別（赤）で記録する（`logRows`に積むと肝心の手順6に到達できず残らないため**その場で書く**。連続発報を避けて`fetch_stall_alert_on`で1日1回に制限）。事故条件でのシミュレーションでは実行106回→18回・凍結検知は9/3 10:10 JST（発生から約1.5時間後）。**なお手順7に到達できなかった根本原因（Cloudflare Workersの実行リソース上限と推定）は未確定で、確定にはWorkersログの確認が必要**。`settings`に`last_run_at`・`fetch_stall_alert_on`を本番投入済み。`docs/ai-cost-and-alternatives.md`9章・`docs/task-management-spec-cloudflare.md`4-1を訂正・追記。**実機確認は未実施**。223番）。2026-09-04（**APIクレジット不足・AI利用の1日あたり上限到達をWeb Push通知するようにした**（依頼。気づかないうちに自動分類が止まっていると業務メールを取りこぼすため、停止した時点で購読済みの端末へ知らせる。`worker/lib/push.js`の新規タスク通知専用だった実装を汎用の`sendPush`へ切り出し、`notifyApiAlert`を追加。**連続送信の抑止が要点**で、クレジット不足は巡回のたび（30分ごと）、上限到達は1日に何度も起こり得るため、①クレジット不足は実行開始時に読み込んだ`settings.api_credit_alert`が空だった時＝残高が尽きた最初の1回のみ、②上限到達は`api_limit_alert`に記録済みの`day`が本日でない時＝その日の最初の1回のみ、送るようにした。通知をタップすると従量課金事項の画面（`/usage`）が開く。**VAPID鍵が未設定の環境では通知機能自体がオフになる既存の仕様のまま**（デプロイは壊れない）。**実機確認は未実施**。222番）。2026-09-04（**修正依頼3件に対応した**（①ハンバーガーメニューの共通メニューから「廃棄物」を削除（依頼。入口はダッシュボードの廃棄物カードに一本化。画面・ルート自体は残置）。②**処理ログでエラーを伴う取得を「エラー」種別（赤いバッジ）＋「メール取得エラー」表記に変更**（クレジット不足などの失敗が平常時と同じ「メール取得」の見た目で流れてしまい、一覧を眺めても異常だと気づけなかったため。`summary.errors`が1件でもあれば`log_type: 'error'`にする）。③**「AI利用の1日あたり上限」の設定をタスク設定から「従量課金事項」画面（`/usage`）へ移設**（金額の設定は課金実績と同じ画面で見られる方が分かりやすいとの依頼。`UsagePanel.jsx`内に`DailyLimitSection`として実装し、月別の利用状況表の下に配置。説明文もそのまま移設）。**実機確認は未実施**。221番）。2026-09-04（**AI利用の1日あたり上限（サーキットブレーカー）を実装し、設定画面から変更できるようにした**（219番の課金障害を受けた再発時の保険。依頼元の「またすぐ使い切られるのが怖い」との懸念への対応で、実装を依頼された。**当日の推定利用額が上限に達すると、その日のAI処理（メール自動分類・違反車両の読み取り・廃棄物スキャン）を自動停止する**。判定は件数ではなく金額で行う（添付PDF・画像の有無で1件あたりのトークン数が2桁変わるため、件数上限では歯止めにならない）。新テーブル`api_usage_daily`＋RPC`add_api_usage_daily`（加算後の値を返す。マイグレーション`add_api_usage_daily`適用済み）を追加し、判定・加算ロジックを`worker/lib/usageLimit.js`に集約。3経路すべてで**Claudeを呼ぶ直前に**判定し、メール分類は1件ごとに加算・都度判定するため1回の実行の中で暴走しても止まる。停止時は`settings.api_limit_alert`に記録してダッシュボードに赤いバナー（「上限を変更」ボタン付き）を表示し、日付が変われば自動解除・自動再開する。上限は設定画面の新セクション「AI利用の1日あたり上限」（ドル／日。既定0.50）で変更でき、**何のための設定か・停止中も他機能は使えること・通常実績は0.06〜0.08ドル/日であることを説明文として画面に添えた**。設定値が0以下や不正値の場合は「上限なし」ではなく既定値に倒す（設定ミスで歯止めが外れるより安全側に倒す方針）。**実機確認は未実施**（このAI環境ではブラウザ操作ができずlint・buildの確認までしか行えていない）。220番）。2026-09-04（**【重要・課金障害】業務外と判定したメールが毎回Claudeへ再送信され、APIクレジットを浪費していた不具合を修正した**（依頼元から「$5チャージしたクレジットが2日で枯渇した。メールやFAXが急増したわけでもないのに突出したのは何故か」との問い合わせを受けて調査。**原因は`worker/lib/pipeline.js`の業務外判定（`if (!isFax && !isJitsumoriReport && !result.is_business_task) { continue }`）で、タスクを作らずに`continue`していたため`tasks.gmail_message_id`に記録が残らず、重複判定（`existingMessages`）をすり抜けて、取得クエリに入り続ける限り巡回のたびに何度でも再分類されていた**。しかも分類前に添付PDF・画像を毎回ダウンロードしてClaudeへ渡すため、営業FAX・チラシPDFが多い日ほど費用が跳ね上がる構造だった。2026-08-24に取得クエリへ`in:spam`を追加して以降、スパムは必ず業務外＝毎回再分類され続ける対象になっていたため、潜在的にはその時点から存在していた。**証拠**: ①Anthropicコンソールの日別コストが9/2まで$0.06〜0.08だったのに9/3 $1.27・9/4 $1.37（約20倍）、②モデル内訳がHaiku 4.5のみ＝本システム由来で確定（Claude Codeでの開発作業はOpus/Sonnetのため無関係）、③処理ログで同じ「取得6件」が5分間隔で4回連続・翌日は「取得23件」が2回連続、④入力トークンが出力の16倍（310万対19万）＝添付の再送信が主因である特徴。**修正**: 新テーブル`processed_messages`（マイグレーション`add_processed_messages`適用済み）に業務外判定済みのメッセージIDを記録し、**添付取得・Claude呼び出しより前に**スキップするようにした（保持期間は操作ログと同じ60日）。あわせて、違反車両・廃棄物のAI読み取りで利用量記録（`add_api_usage`）が失敗しても`console.error`だけで画面から気づけなかった問題に対し、`activity_logs`に`error`種別を追加（マイグレーション`allow_error_activity_log_type`適用済み）して処理ログ画面に赤色で表示するようにした。**チャージ再開前にこの修正のデプロイが必要**。219番）。2026-09-04（**従量課金事項の「メール」件数に廃棄物スキャン取込が混入していた不具合を修正した**（「APIクレジット不足の警告が出たが推定コストとの差が大きい」との問い合わせを受けて調査した過程で発見。215番でスキャン取込機能を追加した際、`api_usage`テーブルに`waste_calls`列は追加したが、`worker/index.js`の`handleUsage`（`/api/usage`）が返す列に含め忘れており、`UsagePanel.jsx`の「メール」件数計算（総件数からFAX・車両画像を差し引く方式）が廃棄物スキャンの件数を差し引けず「メール」として誤表示していた。**入力・出力トークンの合計と推定コストの金額自体は共通の集計列を使っているためこの不具合の影響を受けておらず正しかった**（問い合わせの本質である「なぜ実際のクレジット消費と推定コストの差が大きいか」への直接の答えにはならない。考えられる要因は、①同じAnthropicアカウント配下で本システム以外の利用がある場合はその分がこの表に一切反映されない（クレジット残高はAPIキー単位ではなくアカウント単位で共有されるため）、②違反車両・廃棄物スキャンの利用量記録（`add_api_usage`）が失敗した場合、メール・FAXのパイプラインとは違って処理ログに出ず気づけない、の2点を依頼元に回答した）。`handleUsage`の取得列に`waste_calls`を追加し、`UsagePanel.jsx`に「廃棄物」列を新設。**実機確認は未実施**（このAI環境ではブラウザ操作ができずlint・buildの確認までしか行えていない）。詳細は`docs/waste-plan.md`10-4章に記録した。218番）。2026-09-04（**廃棄物：年度集計を月別合計だけに簡素化し、月別表示のツールバーのボタンをキャプション表示に変更した**（「OKです」の回答とあわせた修正依頼2件。①年度集計表示（`YearTable`）は1〜7階の内訳が不要とのことで月・合計の2列だけに簡素化し、年度合計は表内の合計行から独立させ、表の上に`.waste-year-total`カード（ポータルの統計値と同じ`--fs-4xl`）として大きく太字表示するようにした。②月別表示（iPhone幅）のヘッダーの「入力シートを印刷」「スキャン取込」ボタンは、共通ルール（`.btn-plain-label`を持つボタンは480px以下でアイコンのみへ縮む）のせいでiPhoneではアイコンだけになりキャプションが読めなかった問題があり、アイコン（`IconDocument`）を外して短縮した「入力用フォーム」「スキャン」というキャプションに変更した（ラベルを`.btn-plain-label`ではなくボタンの直接のテキストにすることで共通ルールの対象から外した）。**実機確認は未実施**（このAI環境ではブラウザ操作ができずlint・buildの確認までしか行えていない）。詳細は`docs/waste-plan.md`10-3章に記録した。217番）。2026-09-04（**廃棄物：月別一覧表の日・曜日列をモバイルの横スクロールでも固定した**（「モバイル画面で見やすいように」との依頼を受け、`MonthTable`（`/waste`の月表示。床数7＋合計＋日＋曜日で列数が多く、iPhone幅では横スクロールが前提）の日・曜日の2列を、`Equipment.css`の入出庫明細表と同じ考え方（frozen column。`.ui-table-wrap`の`overflow-x: auto`が基準）で左端に固定した。合計行の先頭セルは`colSpan={2}`（「合計」ラベル）のため2列目の固定はそれ以外の行に限定し（さもないと実際は1階列である2番目の`td`がずれて固定されてしまう）、固定列は下の行がスクロールで透けないよう縞模様・合計行それぞれに応じた不透明な背景を個別に持たせた。年間集計表は列数が少なく対象外。**実機確認は未実施**（このAI環境ではブラウザ操作ができずlint・buildの確認までしか行えていない）。詳細は`docs/waste-plan.md`10-2章に記録した。216番）。2026-09-03（**廃棄物：記入用の空欄シートを当システムから印刷できるようにした**（214番デプロイ後、依頼元から「スキャンは入力済みシートを入手次第テストする」との回答とあわせ、「添付PDFと同じフォーマットの記入用シートを印刷できるようにしてほしい」との追加依頼を受けた。あらかじめ印刷して配布し、手書きしたものを後日スキャン取込する運用のため、値を一切含まない空欄のシートを生成する。`src/components/WasteSheet.jsx`（添付PDFと同じ「日・曜日・1〜7階・合計」の表を再現。日曜・祝日の行だけ赤系に塗り、元の紙シートに合わせて土曜の色分けは付けない）と`useWasteSheetPdfExport.jsx`（`BilmenScheduleSheet`と同じ画面外描画＋html2canvas方式。値を扱わないぶん他の帳票フックより単純）を新設し、`/waste`のヘッダーに「入力シートを印刷」ボタンを追加した。**このボタンはowner・備品出庫限定ロールでも使える**（値を含まない出力のため、スキャン取込・確認済みにするボタンとは違い制限しない）。`worker/lib/reports.js`の`VALID_PDF_KINDS`に`waste-sheet`を追加。**実機確認は未実施**（このAI環境ではブラウザ操作ができずlint・buildの確認までしか行えていない）。詳細は`docs/waste-plan.md`10-1章に記録した。215番）。2026-09-03（**廃棄物実測値管理（廃棄物）機能を新設した**（BKBビルの一般廃棄物の日次重量計測。現行は紙シート（`docs/waste-plan.md`添付PDF＝1ヶ月1枚・1〜7階×日次）への手書き記録→Excel転記→毎年4月に年度（4月〜翌3月）集計を役所へ報告、という運用。依頼元への確認事項4件（①スキャン取込は月次シート1枚を丸ごと読み取る方式、②異常値は色分け表示のみで保存は妨げない、③役所提出様式は依頼元が年度合計値を見て手入力する運用のため出力機能は作らない、④BKBビル・一般廃棄物のみ対象）に回答済みのうえ、計画のPhase 1〜3を1回でまとめて実装した。新テーブル`waste_records`（実測値。`record_date`＋`floor`で一意）・`waste_scans`（スキャン取込のバッチ）を追加し本番へ適用済み。`worker/lib/anthropic.js`に`recognizeWasteSheet`（違反車両のナンバープレート読み取りと同じ「判読できないマスは推測せず null」方式。手動トリガー）を追加し、記入済みシートの写真1枚から日×階の実測値をまとめて読み取れるようにした。一覧画面（`/waste`）は添付PDFと同じ日×1〜7階の表をそのまま**編集可能なグリッド**として実装し、これ1つでスキャン結果の確認・訂正と手入力の両方を受け止める設計にした（計画にあった別画面の確認・訂正画面は作らず統合。スキャン直後のマスは点線枠で「未確認」を示し、編集すると自動で確認済みになる。残りは「この月を確認済みにする」でまとめて確認済みにできる）。異常値（20kg超・50kg以上）は色分け表示のみで保存は妨げない。年度集計はビュー切替で表示（出力機能なし）。ハンバーガーメニューの共通メニューに「廃棄物」を追加（owner も閲覧できるため隠さない）、ダッシュボードに廃棄物カード（当月合計・未確認件数）を追加。専用アイコン`IconScale`（天秤）を新設（既存の`IconTrash`は削除ボタン専用のため流用を避けた）。**実機確認は未実施**（このAI環境ではブラウザ操作ができないためlint・buildの確認までしか行えていない。特に手書きシートの実際の写真での読み取り精度、iPhone幅での編集グリッドの操作感を確認してほしい）。詳細は`docs/waste-plan.md`10章「実装内容」に記録した。214番）。2026-09-03（**一覧・表の色使いに関する一連のフィードバックを反映し、`docs/ui-standard.md`に「グルーピング見出し」「表の見出し行の濃さ」「縞模様」の3ルールとして正式に取り込んだ**（213番。個別の対応は次のとおり: ①ビルメン予定一覧・処理ログの見出し行（`.ui-table th`）を`--bg-subtle`から`--border-strong`＋`--text-strong`へ濃く変更。②ビルメン予定一覧・メール宛先・処理ログの明細行を`--bg-app`の縞模様に（モバイルのカード表示は対象外）。③ビルメンのメール設定画面の「＋追加」ボタンを「←追加」に変え`btn-primary`で青く強調。④処理ログ・違反車両の年月/日付グルーピング見出しを、残留塩素の見出し（`.chlorine-month-head`。`color-mix(status-done 12%, bg-muted)`の淡いグリーン＋`fs-xl`太字）と同じ書式に統一。**これらを踏まえ、依頼元から「ここまでの色・フォントの依頼内容を取りまとめてモチーフ・デザインシステムを定義してほしい」との依頼を受け**、`docs/ui-standard.md`の原則1（色の意味の対応表）に期間グルーピング色・分類グルーピング色の2行を追加し、3章に新設した「グルーピング見出し（期間・分類・状態の3種）」節で、一覧の区切り見出しは**何の軸でまとめているか**（期間＝残留塩素式の緑／分類＝`.ui-table-group-head`のブランド帯／状態＝警告色）によって色を使い分けるという設計原則として明文化した。あわせて「表の見出し行の濃さ2段階」「縞模様の適用条件（列数が多い一覧のみ・カード表示は対象外）」もコード例つきで追記し、チェックリストにも2項目を追加した。213番）。2026-09-03（**ビルメン一覧表の実機不具合3件を修正し、テナントへの報知の宛先34件を本番投入した**（211番デプロイ後の実機確認で見つかった不具合。①予定時刻セルにdisplay:flexのクラスを`<td>`へ直接当てていたため、その列だけtable-cellとしての高さ計算から外れ行の罫線がずれて見えていた不具合を、flexを内側の`<span>`へ移して修正。②メール文面設定・テナントへの報知モーダルの本文欄が、1行固定高さの`.ui-input`を使っていたため`rows={6}`指定が効かず1行分の高さしか出ていなかった不具合を、テキストエリア用の`.ui-textarea`に直して解消。③作業予定連絡票PDFの本文・日時等の項目に左インデントを追加し、作業タイトル行と区別しやすくした。**あわせて「②メールを作成」ボタンが押せない（グレーアウトのまま）との報告を受けて調査した結果、これは不具合ではなく`bilmen_mail_recipients`（宛先）が本番でまだ0件だったことが原因**（対象件数・宛先件数がともに0件でないと押せない仕様どおりの動作）。以前の移行データ受領時（9-1・13-19）に取得済みだった`テナント宛先.xml`（34件・全件`宛先種別=BCC`）をこの場で本番へ全件投入し（`sort_order`はXMLの並び順で10刻み、`tenant_id`紐付けは13-19の方針どおり見送り）、宛先0件の問題を解消した。212番）。2026-09-03（**ビルメン一覧表の修正依頼に対応し、掲示PDF2種・テナントへの報知・メール設定画面を実装した**（`docs/bilmen-plan.md` Phase 2・Phase 4（方式Bのみ）。**一覧の修正**: モバイルは予定日付（`mm/dd (曜)`）・開始時刻・作業の3列だけに削減、PCの入室・報知チェックボックスは誤クリック防止のため読み取り専用表示にし編集は詳細モーダルへ寄せた、月グループ見出しと「もっと見る」を廃止しヘッダの年月選択で選んだ1か月だけを表示、日付表記を`mm/dd (曜日)`に統一、行のどこをクリックしても詳細モーダルが開くようにした（以前は作業名リンクのみ）。**掲示PDF**: 日程表（1階掲示用）・作業予定連絡票（EV掲示・投函・メール添付用。1ページ5件で自動改ページ）の2種をヘッダーのボタンから出力できるようにした。**テナントへの報知**: `bilmen_mail_settings`（文面）・`bilmen_mail_recipients`（宛先）を新設し、ハンバーガーメニューのビルメン項目に「メール設定」画面（`/bilmen/mail`。owner には非表示）を追加。報知モーダルから①連絡票PDFを保存→②`mailto:`（方式B。宛先はBCC）でメール作成、の2段階で運用する。**計画から縮小した点（要確認）**: ①案内メールは方式B（`mailto:`）のみを実装し方式A（Gmail下書きの自動作成・PDF自動添付）は`gmail.compose`の書き込み実装が要るため未着手、②メール文面は複数テンプレート管理をせず単一設定行にした、③13-19で提案した宛先とテナントマスタの任意リンク（`tenant_id`）は未実装。**実機確認は未実施**（このAI環境にはSupabase/Gmail/Cloudflareの資格情報が無くビルド・lint確認までしか行えていない。デプロイ後に本番で確認してほしい）。詳細は`docs/bilmen-plan.md`12章「Phase 2・4（方式Bのみ）の実装内容」に記録した。211番）。2026-09-02（**ビルメンテナンス管理（ビルメン）機能の Phase 1 を実装した**（209番で作成した`docs/bilmen-plan.md`のフェーズ1。DBスキーマ（`bilmen_masters`／`bilmen_schedules`）・`worker/lib/bilmen.js`・作業マスタ画面（`/bilmen/masters`）・メンテナンス予定一覧（`/bilmen`）・予定詳細モーダル・予定の自動作成・実績入力まで。**ヘッダの並びも計画5-0のとおり変更**＝ビルメンを日報の右隣に入れ、**連絡帳をハンバーガーの共通メニュー（第3領域）へ移設**した（項目数は7のまま）。ダッシュボードにもビルメンのカード（当月の予定件数・未確定件数）と「作業マスタ」への導線を追加。**要人手対応: `supabase/schema.sql`末尾に追記したビルメン用のSQLを Supabase へ適用するまで画面はエラーになる**（テーブルが無いため）。掲示PDF・今月の注釈（Phase 2）、カレンダー反映（Phase 3）、案内メール（Phase 4）、実施報告書ファイル・CSV移行（Phase 5）は未着手。計画から意図的に変えた点（APIのパス設計を既存の`equipment.js`/`contacts.js`と同じ平たい形にした等）は`docs/bilmen-plan.md`12章「Phase 1 の実装内容」に記録した。**実機確認は未実施**（このAI環境ではDBに接続できないため、APIレスポンスをモックしたPlaywright（Chromium）での画面確認＝PC/iPhone両幅・横はみ出し無し・コンソールエラー無しまでしか行えていない）。210番）。210番。**Google OAuth のスコープを拡張し、カレンダー書き込み・メール下書き作成を可能にした**（ビルメンテナンス管理機能の前提整備。従来のリフレッシュトークンは`gmail.readonly`＋`calendar.readonly`の**読み取り専用**で、カレンダーへの登録もメール下書きの作成もできなかった。OAuth Playgroundで「Use your own OAuth credentials」に自社のClient ID/Secretを入れ、**4スコープ**（`gmail.readonly`／`gmail.compose`／`calendar.readonly`／`calendar.events`）で認可し直して`GMAIL_REFRESH_TOKEN`を差し替え・デプロイ済み。**動作確認済み**＝「今すぐ取得」の手動実行で「取得1件／エラー表記なし」を確認（パイプラインはカレンダー処理が失敗すると必ずログ末尾に「エラーN件（calendar: …）」を追記する実装のため、エラー表記が無い＝カレンダー参照も成功している）。**作業手順は`docs/google-oauth-scope-update.md`に残した**（実作業中に踏んだ罠2件を反映済み: ①「Use your own OAuth credentials」が未設定だとPlaygroundの共有クライアントID`407408718192.apps.googleusercontent.com`のまま認可が進み、発行トークンが自社のCLIENT_ID/SECRETでは更新できず24時間で失効する→認可直後にRequest/Responseの`client_id`を必ず確認する手順3.5を新設。②Googleの差分同意により同意画面には**未付与のスコープだけ**が表示される（今回は2件のみ表示）。最終的な答え合わせはトークン応答の`scope`に4つ揃うこと）。なお`calendar.readonly`は当初「`calendar.events`に包含されるため不要」と判断していたが、既存のカレンダー一覧取得（`calendarList`）が壊れる恐れがあるため**維持する**方針に訂正した。`gmail.compose`と`calendar.events`は現状のコードが未使用のため実地検証は Phase 3・4' の実装時。209番）。209番。**ビルメンテナンス管理（ビルメン）機能の開発計画を作成し、確認事項15件をすべてクローズした**（現行FileMaker「BKB-Mgt／作業管理」の移行。画面ショット9点をもとに`docs/bilmen-plan.md`を新規作成。範囲は作業マスタ／メンテナンス予定・実績／予定の自動作成／掲示PDF2種（日程表・作業予定連絡票）／テナントへの案内メール／Googleカレンダー登録。**実装は未着手**。主な確定事項: ①メールは「Gmail下書き作成（方式A）」と「`mailto:`（方式B。現行方式）」の**両方**を実装し設定で切替。**方式BはOAuthスコープ不要**のためPhase 1・2・4はスコープ拡張を待たず着手できる。ただし**`mailto:`は仕様上ファイルを添付できない**ため最終的には方式Aを推奨。②カレンダー自動登録は正式実装。現行は**FileMaker→Claris Connect→カレンダー**経由だが、本システムはWorkerからCalendar APIを直接叩く（Claris Connectは月中旬の一括登録時のみ稼働のため、その前に停止すれば二重登録は起こらない。切り替えは翌月分から）。③**カレンダーIDは表示名では解決できない**ため、既存の`settings.calendar_name`（実体は`eiwa.public@gmail.com`）をそのまま使う（過去に踏んだ落とし穴の再発防止）。④建物は1棟で確定＝`building`列を持たず建物名は`settings`へ。⑤作業ID・作業マスタIDは**移行時に現行の値をそのまま継承**し、新規分も**手入力＋重複チェックのみ**（自動採番しない）。これに伴い`work_no`を`not null`から**nullable**に変更した（予定の自動作成は複数行を一括生成するため、その時点では作業IDが未入力。`unique`はNULLを重複と見なさないので「未入力は複数可・入力値は一意」を制約1本で表現できる）。⑥**ヘッダの並びを変更**＝ビルメンを日報の右隣に入れ、**連絡帳をハンバーガーの共通メニューへ移す**（項目数は7のまま。既存の連絡帳の導線が動くため実機確認が要る）。⑦ownerには**閲覧権のみ**開放（掲示PDF出力まで許可し、外部に出る操作とデータ変更は社員のみ）。⑧連絡票PDFの「今月の注釈」は大見出し直下に**赤字・太字・中央揃え**（実物サンプルで確認）。⑨「予実日付_繰り下げ営業日」と実施報告書欄の中止理由2か所は**移行しない**。⑩予定・実績431件は**全件移行**。見積りは全体10〜13日（Phase 1〜5）。208番）。208番。**違反車両の詳細画面の写真追加もカメラ/フォルダアイコンに統一**（一覧側の登録フォーム（`ReportParkingViolations.jsx`）で先に対応したモバイルのカメラ撮影・写真ライブラリ選択（`.icon-btn-camera`/`.icon-btn-folder`）を、明細クリックで開く詳細画面（`ParkingViolationDetail.jsx`）の2枚目までの写真追加枠にも適用した。207番）。207番。**連絡帳のグループ見出しに色を付け、違反車両の写真追加をカメラ/ライブラリ選択式に統一**（①連絡帳・備品マスタ共通のグルーピング見出し（`.ui-table-group-head`）が実機で「区切りがほとんど視認できない」との指摘を受け、淡いグレー（`--bg-subtle`）からブランド色の帯（`--color-brand-soft`）＋濃い太字の文字色に変更した（備品マスタ画面にも共通で効く）。②違反車両の新規登録・2枚目までの写真追加（モバイル）に、カメラ撮影に加え写真ライブラリからの選択ボタンを追加し左右に並べた。③日報・違反車両の写真追加ボタン（モバイル）を、残留塩素の測定写真ボタンと同じアイコン（撮影＝カメラ、ライブラリ＝フォルダ）に統一した。206番）。206番。**連絡帳を業務分類でグルーピング表示し、備品ヘッダの注釈・配置・配色を調整**（連絡帳を業務分類ごとにグルーピング表示するようにした（備品マスタ画面と同じ`colSpan`見出し行方式）。備品はPC幅の機能ヘッダに「修理伝票を出力する場合は『年月順』表示にして下さい」の注釈を「無効品込み」の右に追加、出庫・入庫ボタンを機能ヘッダの右端へ寄せ、年月順の見出し帯を備品順と同じフォーマットに統一（CSSルールを1つに統合）し伝票出力ボタンを常時ブルー表示にした。205番）。205番。**モバイル起動時の既定画面をダッシュボードに変更し、タイルのショートカット操作を追加**（モバイル幅でアプリ起動時（`/`への初回遷移）はカンバンではなくダッシュボード（ポータル）を既定表示にした（ヘッダー等から明示的に「タスク」を選んだ場合は従来どおりカンバンを表示）。ダッシュボードの日付表示と挨拶文の見た目（フォントサイズ・色）を入れ替え、日報／違反車両／残留塩素の各タイル右上に「本日」「＋」のショートカットボタンを追加した（ボタン以外の領域は従来どおりタイル全体のクリックで一覧へ遷移）。ハンバーガーメニュー（モバイル幅）からログイン担当者名と「ダッシュボード」リンクを削除し、ダッシュボード画面自体では業務一覧（タスク〜連絡帳）も含めトップ領域を丸ごと非表示にした。204番）。204番。2026-09-01（**連絡帳：修正前のタイミングで自動作成された連絡先が古い誤ったデータのまま残っていた件を修正**（201番のタスクデータ修正より前に「連絡帳を自動作成」が実行されており、まだ誤った内容のまま作られていた連絡先1件（セコム久原様→小泉産業福井として誤登録）が残っていた。連絡帳の自動作成は既存の連絡先を上書きしない設計のため、後からタスク側を直しても自動反映されないことが原因。該当の連絡先を直接補正し、残り20件も突き合わせ済みで一致を確認。**依頼元の回答は「OKですがしばらく様子を見ます」**＝連絡帳の自動作成は運用しながら継続確認する段階。202番）。202番。**連絡帳の誤登録原因調査（contact抽出プロンプト改善）と違反車両画面2件の実機不具合を修正**（①セコム久原様のメールが本文中の第三者（小泉産業福井様）宛て文面だったためcontactを誤抽出していた問題を特定し、該当タスクを補正のうえ`worker/lib/anthropic.js`のプロンプトに差出人/宛先ベースの判定ルールを追加。連絡帳は依頼元により全件削除済み。②iPhoneでダッシュボードのグラフ・ランキングカードが右にはみ出す不具合を、モバイル用グリッドに`minmax(0, 1fr)`を追加して修正（PC版3列は2026-08-25に対応済みだったが1列側が未対応だった）。③違反車両の写真撮影後、拡大表示へ自動遷移せず「写真から読み取る」への導線が途切れていた不具合を修正。201番）。201番。**タスク詳細のレイアウト調整と連絡帳の主担当者反映**（「メール参照」ボタンをフッタへ戻し、顧客社名・担当者名を「送信者」の上の独立した行「顧客　{会社名}　担当者：{顧客担当者}」に変更。連絡帳の自動作成でタスクの担当者（assignee）を主担当者（staff_name）に反映するようにした。200番）。200番。**連絡帳：会社名・顧客担当者名の分離不備と、自社アドレス・FAXゲートウェイの誤登録を修正**（198番で作成した連絡帳を確認した依頼元から「会社名と顧客担当者名の切り分けがうまくいっていない」との指摘を受けて調査した結果、3つの不具合を発見・修正した。①`sender_display`（会社名・氏名が1つの文字列）をそのまま会社名欄に入れていた、②`sender_display`は「送信元」のため自社発信メールでは自社スタッフ自身が「顧客」として登録されていた、③FAX転送メールは複合機の固定アドレス`mimi@eiwa-up.com`から届くため多数の異なる送信元が1件の連絡先に集約されていた。常に「先方（顧客）」を指す`contact`列を`contact_company`/`contact_person`に構造化する形にClaudeの抽出項目を拡張し、同期ロジックからFAX・自社アドレスを除外。既存148件のタスクも洗い替えし、誤登録済みだった27件の連絡先を削除して依頼元に自動作成をやり直してもらう運用にした。199番）。199番。**連絡帳（顧客の連絡先台帳）機能を新設**（`/contacts`。会社名・業務分類・顧客担当者名・当社の主担当者・電話番号2種・メールTO/CC・ホームページアドレスを管理。一覧の「連絡帳を自動作成」ボタンでタスク・メールの取得実績（`tasks.sender_email`等）から未登録アドレスだけを新規作成、メールTOは`mailto:`で登録済みCCを自動付与した新規メール作成、電話番号は`tel:`でモバイルから発信できる。メールCCの自動取得のため`tasks.sender_cc`列を新設し受信メールのCcを取り込むようにした（今回のデプロイ以降に取り込むメールから値が入る）。他社の顧客情報を扱うため、owner・備品出庫限定ロールには雛形ファイル等より一段厳しいRequireStaffで完全非表示にしている。198番。**依頼元による実機確認は依頼中**（このセッションにはSupabase/wrangler devの資格情報が無くビルド確認止まり）。198番）。203番。**連絡帳・日報・備品のヘッダ改修と、プレビューボタンのアイコン統一**（連絡帳の検索窓を常時表示に変更し、PC幅では検索窓・「連絡帳を自動作成」・「連絡先を追加」を1行に収め、モバイル幅では「連絡帳を自動作成」をハンバーガーメニューへ移し「連絡先を追加」は＋アイコンに省略した。日報は休館日を未来日付でも指定できるようにし、日曜・祝日は自主検査表の休館日スイッチが既定でオンになるようにした（既存の点検記録・休館日登録のどちらも無い日だけが対象）。自主検査表の出力ボタンはモバイル幅ではハンバーガーメニュー（作業定型文の設定の上）へ移設した。備品はiPhone幅（480px以下）で「無効品込み」チェックボックスを省略した。雛形ファイルのPDF・備品の伝票出力・日報の自主検査／会議室予約表という4つのプレビュー系ボタンのアイコンを、新設した書類アイコン（`IconDocument`）に統一した。203番）。2026-08-31（**日次バックアップにSupabase Storageのファイル本体（写真・雛形ファイル）を追加**（従来は`pg_dump`が`public`スキーマのみのためファイル実体は対象外だった。`storage.objects`一覧をpsqlで取得しStorage REST APIから本体をダウンロード、復元時は同じバケット名・同じパスへ再アップロードすればDBとの紐付けが自動的に再現される。ローカル模擬サーバーで一連のロジックを検証済み。197番）。197番。**雛形ファイルのサムネイル生成エラーの根本原因を特定・修正**（`pdfjs-dist`のPDFDocumentProxyに`.destroy()`が存在せず`finally`内で例外化し成功結果が握りつぶされていた問題と、`6.x`系が未標準の`Map.prototype.getOrInsertComputed`に依存し多くのブラウザで動作しない問題の2つが重なっていた。`loadingTask.destroy()`への修正＋`pdfjs-dist`を`5.4.624`に固定して解消）。あわせて登録画面のタイトルを資料名称表示に、フィールド順を原本→PDF→サムネに変更し、PDF欄下の説明文を削除、現在登録済みのファイル表示をインデント＋太字に変更した。**依頼元が実機で確認しOKとの回答済み**。196番。**チャットに誤って貼られたレガシー`service_role`キーの漏洩を受け、新方式のシークレットキー（`sb_secret_...`）へ移行しレガシーキーを無効化**。レガシーキーは再生成できず失効のみ可能と判明したため、`@supabase/supabase-js`が新方式キーでも`Authorization: Bearer`を送ってしまう不具合を先に修正・デプロイしてから安全に切り替えた（195番。詳細は本文参照）。195番。2026-08-30（**ハンバーガーメニューを「トップ（iPhoneのみ）／業務別メニュー／共通メニュー」の3領域に整理**（区切り線で区切り、トップ領域にユーザー名「〜さん」表示と各業務へのショートカット、業務別メニューは画面ごとに内容が変化。「カンバン」→「タスク」、「アーカイブ」→「アーカイブタスク」、「設定」→「タスク設定」、「当システムについて」→「「タスク」の仕組み」に改称し、ダッシュボード下部の「その他」ボタンの名称にも反映）。**雛形ファイル一覧のファイル情報をボタン直下・更新タイムスタンプ表示に変更し列幅を調整、登録時にファイル名から資料名称を自動入力**。193番。**雛形ファイル一覧を2行組みのレイアウトに全面刷新**（1行目＝資料名称／[黒い原本ボタン「↓拡張子」＝ダウンロード]＋ファイル情報／[青いPDFボタン「🔍PDF」＝プレビュー]＋ファイル情報／削除。2行目＝備考（インデント・グレー）／原本・PDFそれぞれの差し替えリンクをボタン真下に配置。列幅を固定して分類をまたいでもタブ位置が揃うようにした）。**原本ボタンは常に直接ダウンロードする単純な動作に変更**し、これまでの「新規タブを開いて空白なら閉じる」回避策を撤去。**原本ファイル自体の差し替えにも対応**（`POST /api/documents/original`新設）。あわせて「差し替え時にSupabase Storageにゴミが溜まるか」との質問に回答（通常は溜まらないが、ごくまれに孤児が残り得ることと、`storage.objects`テーブルへのSQLクエリで簡単に特定できる方法を明記）。192番。**雛形ファイルに、原本（Word/Excel等）とは別にPDF版を登録できる機能を追加**（`document_templates`に`pdf_*`列を追加。登録画面・一覧の両方からPDF版を追加/差し替え可能。サーバー側でのOffice文書→PDF自動変換は実装しておらず、依頼元が自分の環境でPDF化したものを登録する運用。PDF版がある行はプレビューアイコンがPDF版を優先して開く。191番）。**雛形ファイルの一覧アイコンを強制ダウンロードからプレビュー表示に変更**（PDF・画像はアプリ内プレビュー、Word/Excel等は実URLの新規タブ表示。実装中に`window.open()`の`'noopener'`起因でタブが遷移しない不具合をPlaywrightで発見・修正）。**PC幅の業務メニューに「雛形ファイル」を追加し「自主検査」を削除**、**ダッシュボード・ハンバーガーメニューからも自主検査の導線を削除**（画面・ルート自体は残置）、**自主検査表の「印刷用」PDFボタンを日報一覧画面のヘッダへ移設**（キャプションは「自主検査」）。190番。**デプロイ後、依頼元からWord/Excel等で新規タブが真っ白になる（ダウンロード自体は成功）との報告を受け、原因（デスクトップ版Chrome等がその形式を表示できずinline指定を無視してダウンロードする）を特定し、遷移後に空白タブを自動で閉じるよう追加修正済み**。**Supabase無料プランにバックアップが無い問題への対策として、GitHub Actionsによる日次DBバックアップ機能を導入**（毎日JST03:00に`pg_dump`で`schema.sql`/`data.sql`/`auth_data.sql`を別のprivateリポジトリ`eiwapublic-admin/task_management-backups`へ自動push。世代管理はGit履歴そのもの）。導入経緯は2026-08-25の移行事故（148番。Supabaseがfreeプランのためバックアップ復元不可でFileMaker側近似データによる部分復旧に終わった件）。バックアップ結果はGitHub Actionsに加え、アプリの操作ログ画面（`/logs`）にも`バックアップ`種別で記録されるようにした（`activity_logs.log_type`の許可値に`backup`を追加。マイグレーション`allow_backup_activity_log_type`）。手順書`docs/disaster-recovery.md`を新設し、プロジェクトスキル`.claude/skills/supabase-github-backup/`として知見を記録済み。依頼元がバックアップ専用リポジトリの作成・PAT発行・GitHub Secrets登録を完了（180番）。**その後、`backup.yml`がmain未マージで「Daily backup」がActionsに表示されない不具合と、Session poolerのホスト名の誤り（`aws-0-`→正しくは`aws-1-ap-southeast-2.pooler.supabase.com`）による初回実行失敗が発生したが、いずれも修正・デプロイ後の再実行で成功を確認済み**（181番）。**続けて本稼働開始（来週月曜）前に復元ドリルを前倒しで実施し、別の検証用Supabaseプロジェクトへ実際に復元して主要18テーブル全件が本番と一致することを確認した。ドリル用の一時ワークフロー・Secret・検証用プロジェクトはすべて削除済み**（182番）。**日次バックアップは今夜（JST 03:00）から本番スケジュールで自動実行される。** 処理ログ画面（`/logs`）に一覧の再読み込みボタン（円形の矢印アイコン）を追加した（183番）。**続けてスケジュール発火自体の試験を行ったが、cronを一時的に近い時刻へ変更しても30分以上発火せず、依頼元の別アプリでも同時間帯に同様の事象を確認したため、GitHub Actions側の広域な遅延・障害の疑いと判断してcronを本来の設定に戻した。今夜の本番スケジュール（JST 03:00）が実際に成功するかは翌日以降の確認が必要**（184番）。処理ログ画面でアプリヘッダと機能ヘッダの間に隙間ができ一覧の明細が透けて見える不具合を修正（`.ui-container`の上パディングをsticky見出し自身の内側の余白に付け替え。備品・自主検査表・日報一覧など機能ヘッダを使う全画面に共通して効く直し方。**実機で「OKです」と確認済み**。185番）。**日次バックアップの本番スケジュール（`schedule`イベント）による初回自動発火・成功を確認した。ただし予定時刻から約7時間38分遅れており、GitHub Actions側のスケジュール遅延は依然として残るため「毎日必ずJST 03:00ちょうどに走る」前提は置けない**（186番）。日報カレンダー画面に会議室予約表（備後町コイズミビル５階の紙様式と同じフォーマット）のPDF出力ボタンを追加し、処理ログの日付見出しを濃いグレー・大きな文字に変更した（187番）。会議室予約表PDFをA4横に変更し（依頼元が確認済み）、記入例の矢印を実際の両矢印に、毎時00/30間の縦罫線を細い点線に変更した（188番。いずれも依頼元が確認済み。**紙の原本とのさらに細部の見比べは依頼中**）。**雛形ファイル（業務で使う資料テンプレート）機能を新設**（`/documents`。登録・一覧・ダウンロード・削除。分類でグルーピングし資料名称順に表示。新テーブル`document_templates`と新Storageバケット`work-templates`を追加。日次バックアップは`public`スキーマ全体を対象のため設定変更なしで自動的に対象に入る。189番。**実機確認は依頼中**）。
2026-08-26（残留塩素グラフのY軸ラベル位置・備品在庫数表示「残 99」・測定施設「旧本社」への呼称統一（156〜158番）、閲覧専用ロール`owner`（`koizumi`）と出庫限定ロール`equipment_out_staff`（`staff`）の新設（159・160番）、テナント設置＋署名まわりの不具合4件（署名タップ未検出／サムネイル破損／署名済み当日記録が修正不可／新規登録で署名だけ保存失敗・備品変更不可。161〜164番）を順次修正・デプロイ済み。備品の「階」表示・共用部の階入力追加、出庫・入庫詳細画面の見出し省略＋数量/担当1行化によるレイアウト圧縮、担当者・階・設置場所の必須入力化を実施（165番）。続けて階・設置場所の見出しをさらに省略、階をB/1〜7のリスト選択に変更・幅を1桁分に縮小、署名済み注釈の短縮、一覧の設置先列の拡幅、依頼元が削除できなかったテスト明細のDB直接削除を実施（166番）。**166番の階幅縮小がCSS詳細度の問題で実機に効いておらず、実機報告を受けて修正しつつ階の右にF表記を追加**（167番）。**165〜167番の一連の修正について実機で「OKです」と確認済み**。続けて、日報詳細の作業記録欄の「＋」「定型文から追加」を見出しバーの右側へ移動・件数表示を削除（訂正依頼を受けて配置を再修正済み）、日報一覧の担当者表示をカレンダー表示（丸いアバター）に統一、日報一覧に「本日」ジャンプボタンを追加、タスク詳細のステータス選択の区切り線がiPhoneで折り返す不具合を修正（168番）。設計書（`task-management-spec-cloudflare.md`4-10・4-14章、`equipment-plan.md`5-4・9章）にも反映済み）。日報の写真にライブラリから選ぶボタンを追加（169番）。**【PWA】ホーム画面追加時（standalone起動）にヘッダー上部へ常時かかっていた薄いぼかしを、`.ui-page`を`position:fixed`のアプリシェルにしヘッダーを非スクロール化・本文だけを`.app-scroll`で内部スクロールさせる構造へ全画面共通で変更し解消を図った（3段固定ヘッダーのオフセット計算・`useBodyScrollLock.js`・`Settings.jsx`固有のモバイルフォールバックも合わせて更新。170番）。**実機で「直っていない」と再報告→原因はiOSがホーム画面アイコン追加時にしかstatus-bar-style等を読み込まないことで、旧アイコンのままだったため。アイコンを削除し追加し直してもらい霞の解消を実機で確認済み**（171番）。あわせて171番で、170番のアプリシェル化により`.app-scroll`が定高の祖先になったことを活かし、カンバンのモバイル列高さを`100dvh`からの手計算からflexboxの`align-items: stretch`方式に変更し、実機で報告された画面下部の余分な空白を解消（実機での最終確認は依頼中）。違反車両の並び順/検索/＋をグラフの下・一覧の上へ移動し、備品に「備品順／年月順」の切り替えと、年月順表示のテナント設置分のみを抽出する「修理伝票」PDF出力機能（旧FileMaker帳票の様式を再現。A4縦1枚に2件）を追加（172番）。**172番の一連の修正について実機で「OKです」と確認済み**。あわせて備考欄が「テスト」の明細2件（8/25・8/26分）をDB直接削除（173番）。備品出庫（テナント設置）のテナント候補が共通部品`Combobox.jsx`の20件上限のせいで7階のテナント等が選べなかった不具合を修正（上限を200件に緩和）し、テナントマスタの参照専用一覧画面（`/equipment/tenants`）を新設してダッシュボード・ハンバーガーメニューに導線を追加（174番）。続けてテナントマスタの階の帯を他画面と同じグリーンに大きく太字化し、テナント名を太字に調整（175番）。PC幅を自主検査表と同じ`is-wide`（1200px）に広げ、テナント名が折り返さないようにした（176番）。**【障害】全ページでスクロールバーが窓の真の右端ではなく内側に出ていた不具合を修正**。170番のアプリシェル化で実際にスクロールする要素が`html`から`.app-scroll`へ変わったのに、常時表示スクロールバー用の`scrollbar-gutter: stable`を`html`に残したままだったのが原因。`.app-scroll`側へ移設し、`.ui-container`の中央寄せも`margin-inline: auto`からパディング拡大方式に変更してスクロールバーが常に窓の右端に出るようにした。**177番の修正について実機で「完璧に直りました」と確認済み**（177番）。日報の入力画面のエビデンス写真ドラッグ＆ドロップ枠が違反車両の枠より小さく表示されていた差異を解消（178番）。設計書・引き継ぎ書（`equipment-plan.md`5-7章・`task-management-spec-cloudflare.md`・`ui-standard.md`2章）を174〜178番の実装状態に合わせて更新（179番）。
2026-08-25（FileMaker日報データ（2014-04-01〜2026-07-31、日報3496件・作業記録4104件）を本番移行し、対応する自主検査表（全件OK）・休館日データも一括投入済み（148・149番）。2026年8月分は当システムへ並行入力中のため移行対象外）。日報の担当者マークの色をタスク側フィルタの固定色（橋口・西川・岡田）に統一（150番）。**【障害】移行事故対応中に2026年8月分の実データ（日報9日分・違反車両）を誤削除**（Supabaseがfreeプランのためバックアップ復元不可）。FileMaker側の近似データで日報部分のみ部分復旧（151番）。不正駐車データを別のFileMakerエクスポートから全件（318件）移行し、うち8/3・8/6の2件は結果的に障害分も復旧（152番）。
2026-08-18（処理ログ画面に種別フィルタと日ごとのグルーピング/トグル開閉を追加（130番）。備品の入出庫データを全件（829件）移行し、FileMaker連携の公開API（設置実績提供・テナント同期受信）を実装・本番デプロイ済み（131・132番）。備品マスタに`short_name`（略称）列を追加し、設置実績APIの`item_name`を略称化・`billing[].installation_summary`を追加（132番）。**ユーザーが本番環境で6-2・6-3の全シナリオを実機（cURL）検証し、「本格的に今後FileMakerに組み入れていく」との回答**。あわせて業務外への誤判定によるメール取りこぼし1件（T-148）を調査・手動復旧（133番）。残留塩素等検査の入力モーダルをPhone幅で操作しやすく再構成、濃度入力をリスト選択のみに変更（134番））。
2026-08-12（**備品管理機能 Phase 1 を実装・デプロイし、実機フィードバック2ラウンドを反映**。在庫一覧・履歴・入出庫・マスタ画面に加え、テナント設置・署名機能を前倒しで実装。実機確認で `<input list>`+`<datalist>` が Safari（iPad/iPhone）で機能しないことが判明し `Combobox.jsx` に置き換えた（**違反車両一覧も同じ方式のため要注意**）。詳細は下記「経緯の要約」118番。
2026-08-11 に **UI標準を確立**。デザイントークン・共通部品・運用ルール文書 `docs/ui-standard.md` の3点セットを整備し、全画面をその標準へ寄せた。あわせて iPhone でモーダルの見出しが画面上端の外へ隠れる不具合を修正（実機での再確認は未了）。残留塩素の写真操作・違反車両一覧の詳細モーダル追加・主要画面のヘッダー固定化を実装し、その固定化が原因でカンバン・アーカイブの見出しがずれる／スクロール中のカードが透ける不具合が実機で見つかったため修正（いずれも実機再確認は未了）。この一連の不具合の知見はプロジェクトスキル `sticky-header-overflow-trap` として記録済み）
設計の詳細は [`task-management-spec-cloudflare.md`](./task-management-spec-cloudflare.md) を参照。
日報機能の計画・経緯の詳細は [`daily-report-plan.md`](./daily-report-plan.md) を参照。
備品管理機能（蛍光ランプの入出庫・設置記録。**2026-08-12 に Phase 1 実装・デプロイ済み**）は [`equipment-plan.md`](./equipment-plan.md) を参照。

---

## 1. 現在の状態

- **本番 URL**: https://task-management.eiwa-public.workers.dev
- **稼働状況**: 全機能開通済み（ログイン → Gmail 取得 → Claude 分類 → カンバン登録 → 返信自動検知 → 5分ごとの Cron）。実メールでのタスク登録を確認済み
- **日報機能（2026-08-04〜）**: 同じアプリ内に `[ タスク ｜ 日報 ]` のセクション切替で統合済み（`/reports` 配下）。
  FileMaker で運用していた日報アプリ `koizumi-report` の統合で、**Phase 1〜3（作業記録・写真・自主検査表）が本番稼働中**。
  違反車両（Phase 4）は実装済み・実機確認待ち、**残留塩素等検査（Phase 5の一部）は2026-08-10に実装し、実機不具合の修正3ラウンドを経て「OKです」と確認済み**（運用面＝写真の判別しやすさと帳票の提出可否は未確認）。
  メンテナンス実績・FileMaker連携は未着手。詳細は設計書4-10〜4-14章、下記「経緯の要約」74番以降
- **ビルメン（ビルメンテナンス管理。2026-09-02〜）**: 現行 FileMaker「BKB-Mgt／作業管理」の移行。
  **Phase 1（作業マスタ・メンテナンス予定一覧／詳細・予定の自動作成・実績入力）・Phase 2（掲示PDF2種）・
  Phase 4 方式B（メール設定画面・テナントへの報知）を実装済み**（スキーマは本番へ適用済みで稼働中）。
  **作業予定連絡票のPDFは「従来版」「カード版」の2つから選んで出力する**（2026-09-14〜。
  載せる内容は同じで見た目だけが違う。選んだ版は次回の既定として記憶される）。
  **カレンダー反映（Phase 3）は2026-09-29に実装済み**（反映は2026年11月分から。現行の Claris Connect のフローは
  2026-10-05に停止済み。**本番からのカレンダーへの書き込みは2026-10-06に実機で確認済み**（299番。再反映・削除・月まとめの確認は6章の286番に残る））。**案内メール方式A（Phase 4'。Gmail下書き＋PDF自動添付）も
  2026-09-29に実装済み**で、メールソフト方式と併用して運用で評価中。**実施報告書ファイル・現行データのCSV移行（Phase 5）は未着手**。
  計画・フェーズ・実装内容は `docs/bilmen-plan.md` を参照（2026-10-02 更新）
- **勤怠管理 eWorks（2026-11-14〜）**: FileMaker「eWork2」の移行＋QR 打刻。入口は別 Worker `eworks`（`wrangler.works.jsonc`、画面は `works/`・`src/works/`）。
  **Phase 1〜4 は本番公開済み**（https://eworks.eiwa-public.workers.dev。2026-12-03 時点）。Phase 5 は交通費（日別）と出勤簿（入力用の印刷フォーム）を先行公開、月締めほかは未着手。
  役割 `field_staff`（現場スタッフ）はタスク管理にはログインできない。計画と進捗は `docs/eworks-plan.md`（14章。最新は 14-5）
- **廃棄物（廃棄物実測値管理。2026-09-03〜）**: BKBビル・一般廃棄物の日次重量計測。手入力・
  月別/年度別集計を実装済み（Phase 1〜3を一括実装。スキーマは本番へ適用済みで稼働中）。
  **紙シートの取込は当初Claude Visionでのスキャン読み取りだったが、実際の筆跡で読み取り失敗が
  続いたため2026-09-09にExcelアップロード方式へ変更**（AIチャット等でExcel化した実測値を
  ブラウザ内で直接読み取り、日×階の値だけをサーバーへ送る。Claudeは呼ばなくなった）。
  過去データ（2025年1月〜2026年8月分）も移行済み。役所提出書類そのものへの出力機能は無い
  （依頼元が年度合計値を見て手入力する運用）。計画・実装内容は `docs/waste-plan.md` を参照
- **UI標準（2026-08-11〜）**: 画面ごとの個別指示に頼らず統一UIを作れるよう、**トークン（`src/index.css`）・共通部品（`src/styles/ui.css`）・運用ルール（`docs/ui-standard.md`）の3点**で標準を構成している。
  **新しい画面を作るときは、まず `docs/ui-standard.md` を読むこと**（レシピ・部品の使い分け・禁止事項・チェックリストが書いてある）
- **リポジトリ**: `eiwapublic-admin/task_management`（デフォルトブランチ main。**2026-07-16 に非公開（Private）化**）
- **Cloudflare**: Worker 名 `task-management`（アカウントに残す Worker はこの1つだけ）
- **Supabase**: プロジェクト `Eiwapublic Project`（ref: `pfiogfdnbctunkhslmcp`, region: ap-southeast-2）。スキーマ・マイグレーション適用済み。**Storage バケット `report-photos`**（非公開・日報の写真保管用）も追加済み
- **Anthropic**: **会社アカウントの API キーで稼働**（モデル: claude-haiku-4-5）。2026-09-07 に依頼元個人の
  アカウントから会社アカウントへ移管し、**前払い・オートチャージOFF**で運用している（234番。5章の訂正も参照）。
  キーの有効期限は2027-09-07（6章の要確認）。※ 2026-09-04 に個人アカウント側のクレジットが219番の課金障害で枯渇した経緯がある
- **AI利用コストの安全機構（2026-09-04に3段構えで整備。219〜222番）**: ①**原因を塞ぐ** —
  業務外と判定したメールを `processed_messages` に記録し、二度とClaudeへ送らない（これが無いと
  巡回のたびに添付PDF・画像ごと再送信され、実際に平常の約20倍のコストが発生した）。
  ②**上限で止める** — `settings.daily_api_cost_limit_usd`（既定0.50ドル/日。**従量課金事項の画面**で
  変更可）に達したら、その日のAI処理（メール分類・違反車両）を自動停止
  （廃棄物は2026-09-09にExcel取込方式へ変更しClaudeを呼ばなくなったため対象外）。
  ③**気づける** — 停止時はダッシュボードにバナー＋**Web Push通知**、処理ログにも`error`種別（赤）で記録。
  詳細は「経緯の要約」219〜222番と `docs/ai-cost-and-alternatives.md` を参照
- **DBバックアップ（2026-08-27〜）**: `.github/workflows/backup.yml` が毎日 `pg_dump` を
  `eiwapublic-admin/task_management-backups`（別リポジトリ）へ自動push。**稼働中**（初回セットアップは
  2026-08-27 に完了、スケジュールでの自動実行も2026-08-29に確認済み。181・186番）。結果は操作ログにも
  `backup` 種別で残る。残るのは年1回の復元ドリル（`docs/disaster-recovery.md` 7章）。
  **Storage のファイル本体（写真・雛形ファイル・署名画像）はバックアップの対象外**（6章）

### Google カレンダー連携（開通済み）
- Gmail と同じ Google アカウント（eiwa.public@gmail.com）の「栄和共通」カレンダー（＝このアカウントのメインカレンダー）の**当日イベント**を、毎回の取得時にタスク化（未処理）する。イベントのタイトル・詳細をそのまま登録し、詳細に「担当：〜」（「担当者：」も可）があればその担当者を割り当てる。ステータス進行は手動
- 取得対象は settings の `calendar_name`。現在は**カレンダーID `eiwa.public@gmail.com` を直接指定**している（`@` を含む値は ID として直接使う。表示名でも指定可だが下記の経緯によりID指定が確実）
- **設定に必要だった前提（再構築時の参考）**:
  1. **OAuth スコープ**: リフレッシュトークンに `calendar.readonly` が必要。OAuth Playground で「Use your own OAuth credentials」に自社の Client ID/Secret を入れ、gmail.readonly と calendar.readonly の両方を選んで認可 → 発行された Refresh token（`1//`始まり）を `GMAIL_REFRESH_TOKEN` に更新 → Deploy
  2. **Google Cloud プロジェクトで Calendar API を有効化**（Gmail API とは別に有効化が必要）
  3. **カレンダーIDの特定**: 「栄和共通」は副カレンダーではなくメインカレンダーの表示名だったため、ID はメールアドレス `eiwa.public@gmail.com`。表示名「栄和共通」では calendarList から解決できず、ID 直接指定で解決した。カレンダーIDはカレンダー設定の「カレンダーの統合」で確認できる
- カレンダーが見つからない場合、操作ログに「利用可能なカレンダー: …」と購読中カレンダー名の一覧が出るので、名前の食い違い/未共有の切り分けに使える
- **書き込み（2026-09-29〜）**: ビルメンのメンテナンス予定を同じカレンダーへ登録・更新・削除する（スコープ `calendar.events`。
  `docs/bilmen-plan.md` 7-2-1）。書き込み先は `calendar_name` の ID をそのまま使い、表示名からは引かない。
  登録したイベントも、その日になると上記の仕組みでタスク化される（現行の Claris Connect のイベントと同じ扱い）。
  トークンのスコープは現在5つ（`gmail.readonly`・`gmail.compose`・`calendar.readonly`・`calendar.events`・`drive.readonly`。
  `docs/google-oauth-scope-update.md`）

### 経緯の要約

1. 当初 Netlify で構築予定 → Netlify 側 AI 機能で無料枠を消費し中断
2. Cloudflare Workers に移行（Supabase・フロントエンドはそのまま流用、Netlify Functions は `worker/` に移植）
3. Gmail リフレッシュトークンを再発行し全機能開通（OAuth アプリは「本番」公開済み）
4. UI 刷新（ロゴ・グリーンヘッダー・カンバン配色・設定画面2カラム等）と機能追加（稼働時間帯・送信元表示・API 利用量表示）
5. タスク詳細に「メール参照」（Gmail を開く）「返信」（mailto、TO=返信先 / CC=if@eiwa-up.jp 固定・元メール引用付き）を追加
6. 操作ログ（activity_logs テーブル + /logs 画面）を追加。メール取得結果とステータス変更を実行者付きで記録
7. 返信検知を2方式に拡張（件名ベース + スレッドベース、自社ドメイン `company_domains` 発も検知）。返信検知時はタスク本文を返信内容で置き換え、判定理由に追記。誤検知ガード（元メッセージ自体・元差出人の追加送信は除外）も導入済み
8. UI・運用の改善（2026-07-09）: 「対応中」列を薄い黄色に / 画面の自動更新（5分間隔 + タブ復帰時。バックエンド取り込み後の再読込を明示操作なしで反映）/ 自社→社外への新規送信メールは初めから「返信済み」で登録 / 担当者を特定できない場合は先頭担当者ではなく「（担当未設定）」にしてオレンジ警告表示
9. 機能追加（2026-07-09）: タスクの手動登録（未処理列の「＋」ボタン）/ 自動登録分を含む担当者・期限の編集（詳細画面）/ 「留意事項」フィールド（`tasks.remarks`）を詳細画面で入力可能に
10. セッション期限切れ対応（2026-07-14）: JWT の有効期限を 7日→**30日**に延長。API が 401 を返したら自動でログアウトしてログイン画面へ誘導（`/login?expired=1` で案内表示）。従来は「認証が必要です」で行き止まりだった
11. 詳細画面の視認性向上（2026-07-14）: モーダルを拡大（幅 560→820px）し文字を全体的に大きく。未処理列の新規追加「＋」ボタンを青地＋白文字に
12. 添付ファイル対応（2026-07-14）: タスク詳細で元メールの添付ファイルを一覧表示（「📎 添付あり」バッジ）し、その場でダウンロード可能に。Worker が共有アカウントの認証情報で Gmail から取得するため、担当者が Gmail に未ログインでも取得できる。**DB 変更なし**（詳細を開くたび Gmail から取得する方式で既存タスクにも対応）
13. PWA 対応（2026-07-14）: アプリ更新の自動通知バナー / ロゴタップでの明示的な最新化 / ヘッダーのビルド時刻表示（`ver.…`）。キャッシュしない最小 Service Worker（別プロジェクトのスキル `pwa-auto-update` を移植。詳細は下記「アプリの更新（PWA）」）
14. モバイル対応（2026-07-15）: スマートフォン幅でヘッダーの操作ボタンを右上の**3本線（ハンバーガー）メニュー**に畳む（外側クリック/Escで閉じる）。タスク詳細モーダルの1カラム化・長いアドレスの折り返し、操作ログの横スクロール、入力欄を16px化して iOS のフォーカス時ズームを抑止。デスクトップの見た目は不変（PR #35）
15. 返信済みタスクの本文上書き（2026-07-15）: 一度「返信済み」になったタスクにさらに新しい返信が来たら、本文を最新の返信で上書きする。冪等化のため `tasks.last_reply_message_id` 列を追加（取り込んだ返信の message id を記録）。スレッド検知は「スレッドの絶対的な最新」ではなく**スレッド内で最も新しい"自社発"メッセージ**を採用し、顧客が受領返信を最後に送っていても担当者の更新返信を拾える。**自社発信由来のタスク**（自社→社外送信で「返信済み」登録＝sender が自社）にも対応し、顧客(counterpart)を「受信由来=送信者／自社発信由来=元メールの宛先の非自社」で特定（PR #36 / #37 / #39）
16. タスク本文の改行保持・全文表示（2026-07-15）: HTMLメール抽出で改行が失われる問題を修正（ブロック要素を改行に変換し横方向の空白のみ圧縮）。`body_preview` の 500字打ち切りを **20000字**（`MAX_BODY_PREVIEW`）に拡大し、返信に連なる過去のやり取り（初回発信メールまで）を全文保持（PR #40）
17. 添付ファイルのスレッド集約と顧客絞り込み（2026-07-15）: 詳細画面の添付を、返信で本文が上書きされても最初・途中の添付が消えないよう**スレッド全体から集約**。ただし同一件名で複数顧客が1スレッドにまとまる場合に別顧客宛の添付が混ざるため、**対象タスクの顧客が参加しているメッセージの添付だけ**に絞り込む。アドレス判定・counterpart 特定は `worker/lib/mail-utils.js` に共通化（PR #38 / #39 / #41）
18. タスク詳細のレイアウト調整・返信の宛名・発信元表示（2026-07-15）:
    - 詳細画面の1行目に**担当者・受信日時・期限を横並び**表示。**ステータス行は省略**（フッタのステータス変更ボタンと重複のため）。**送信者の右隣に発信元の宛名**（`contact`）を表示（PR #43 / #44）
    - **返信メールの本文先頭に先方の宛名（会社・氏名＋様）を挿入**し、そのあと2行の空行を空ける（`src/lib/mail.js`）。`contact` を優先し、無ければ `sender_display`＋「様」で補う
    - `contact`（敬称付き宛名。例:「株式会社大屋設備 青山みつき 様」）は分類プロンプトに追加して**新規取得メールから自動生成**（`sender_display`+様 でフォールバック）。既存タスク（生成前で `contact`=null）でも、表示・返信の宛名は `sender_display`+様 でフォールバックされる。列 `tasks.contact` は本番に既存（マイグレーション不要。schema.sql に追記済み）
19. FAX・PDF添付の読み取り分類（2026-07-16）: 複合機からのFAX転送メール（本文がほぼ無く内容がPDF/画像）や注文書・見積書・請求書などのPDF添付を、他のメールと同等に処理対象化。対応形式のPDF・画像（PDF・PNG・JPEG・GIF・WebP。TIFF非対応）を Claude に読ませ、業務判定・担当割り当てに加えて内容要約（`document_summary`＝顧客・資料の件名・要点）を `body_preview` に反映する（PR #47。詳細は設計書 4-7）。**注意**: メーリングリスト経由で届くFAXはGmail APIの取得対象に入らないため、共有アカウント宛への直接転送（PDF形式）に設定変更する必要がある（→ 2026-07-18 に対応済み。下記33番）
20. セキュリティ強化（2026-07-16）: 外部セキュリティ審査（2026-07-15実施）の指摘を全件是正。
    - **C1（致命的）**: anon(publishable) キーによる匿名アクセスを全廃。tasks/settings/activity_logs/api_usage への読み書きを Worker(`/api/*`・service role・JWT必須) 経由に統一し、Supabase側でanon/authenticatedのGRANTを全剥奪（PR #47）
    - **C2**: リポジトリをPrivate化、公開されていたpublishableキーを削除、GitHub Secret Protection/Push protectionを有効化（確認）
    - **H1**: ログインのレート制限（Cloudflare KV `LOGIN_ATTEMPTS`、8回失敗で15分ロックアウト）
    - **H2**: JWT失効機構（`users.token_version` 追加。ログイン時に `tv` を埋め込み毎リクエストDB突合。パスワード変更等で `token_version` をインクリメントすれば即時全トークン失効可能）
    - **H3**: 添付/メール取得APIを `thread_id` 必須・タスク所属チェックに限定（タスク化されていない共有メールの任意メッセージを引けなくした）
    - **N1・N2**: クライアントへのエラー詳細非露出（汎用メッセージ化）、セキュリティヘッダ/CSP付与
    （PR #47〜#49。詳細は設計書 8章。N3〜N7は運用ルール整備が中心で未着手）
21. UI追加（2026-07-16〜17）:
    - ヘッダーを画面幅によらず**常時ハンバーガーメニュー**化。ログ画面名を「操作ログ」→「処理ログ」に変更（PR #51）
    - タスクの**情報源アイコン**（📧メール/🌐フォーム/📅カレンダー/📠FAX/✏️手入力）をカード・詳細のタイトル先頭に表示。`tasks.channel` 列を追加（Claude が email/form/fax を判定、calendar/manual は登録時に設定。旧データは source から補完）。`src/lib/channel.js`（PR #53）
    - ハンバーガーメニューに**「このシステムについて」**を追加。`public/system-overview.png`（構成図）を表示するモーダル（PR #54）
    - メニュー内の配色統一（全て白）、タスク詳細の「保存」ボタンを期限行右端へ・「ダウンロード」「返信」を黒背景に（PR #52）
22. FAX添付の混線修正（2026-07-17）: FAXは件名「Attached Image」共通でGmailが複数FAXを1スレッドにまとめ、送信元も共通で counterpart 絞り込みが効かず別FAXの添付が混ざる不具合。**`channel='fax'` は単一メッセージの添付だけ**表示するよう修正（PR #55）。※FAX読取のハルシネーション対策（上位モデル化）はトークン消費増のため保留（来週相談）
23. 完了タスクのアーカイブ機能（2026-07-17）: 「完了」から設定日数（既定30・0で無効）を超えたタスクを自動アーカイブし、専用画面（`/archive`）で担当者・情報源・フリーワード検索して参照。`tasks.completed_at`/`archived_at` 列を追加（PR #56。詳細は設計書 4-8）
24. レイアウト改善・従量課金画面（2026-07-17）:
    - メイン画面: ログインユーザー名をヘッダー（ハンバーガー左）へ移動。ツールバー右端に**「アーカイブ」ボタン（グレー）**を配置
    - 設定画面: フォントを少し大きく。冗長な説明文を削除。「アーカイブまでの日数（0で無効）」を更新頻度の下に配置。担当者入力を改行区切りの1テキストエリアに（DBは配列のまま）
    - **新画面「従量課金事項」（`/usage`）**: 設定画面下部にあった「今月のAnthropic API 利用状況」を独立画面へ移設（縦並び・値のタブ位置揃え）。ヘッダーにあった「Anthropic API 支払設定」ボタンもこの画面末尾へ移動。メニューは「設定」の下
25. ヘッダー共通化・情報源アイコンの画像化（2026-07-17〜18）: 各画面で個別実装していたヘッダーを `AppHeader.jsx` に共通化（メイン/設定/従量課金事項/処理ログ/アーカイブ）。ハンバーガーメニューを メイン/アーカイブ/設定/従量課金事項/処理ログ/このシステムについて/ログアウト に整理。情報源アイコンを絵文字から実画像（`public/icons/*.png`、`channelIconSrc()`）表示に変更。カードのアイコンは14→20pxに拡大し詳細画面と統一（PR #58 / #59）
26. PWA更新検知の不具合修正（2026-07-18）: 「更新バナーが出ない・ロゴタップでも更新されない」という報告を調査し、Service Workerの更新チェックがブラウザ/中間キャッシュの影響を受けうる既知の不具合と判明。`register()` に `updateViaCache: "none"` を指定し、加えてサーバー側で `/sw.js` に `Cache-Control: no-store, no-cache, must-revalidate` を明示付与する二重対策で修正（PR #58。設計書4-6・下記「アプリの更新（PWA）」）
27. 問い合わせフォームのchannel誤判定修正（2026-07-18）: 「ランプシェード張替え見積り依頼」ほか、問い合わせフォーム経由メールが `channel: "email"` に誤判定される事例を調査。フォームの自動送信メールは件名・本文冒頭の定型文が固定のため、Claudeの判定によらず定型文一致で確実に `"form"` と判定するよう修正。既存の該当3件のタスクもDB上で修正済み（PR #59）
28. 処理ログ画面の表示幅修正（2026-07-18）: `.logs-container` の `max-width: 1100px` を撤廃し、右側に余白を残したまま折り返される問題を解消（PR #60）
29. デプロイのVersion History表示対応（2026-07-18）: Cloudflare の Workers & Pages → Version History にコミットメッセージが表示されるよう `wrangler deploy --message` を追加。試行錯誤の末（`wrangler-action` の `command:` はシェルを介さず変数展開されないと判明→`wrangler` CLIを`run:`で直接実行に変更、マージコミットの定型文がPRタイトルより先に表示される問題も解消）、最終的にシークレット同期も`--secrets-file`で同一コマンドに一本化し、デプロイのたびに「Manually deployed」という余分な版が増える問題も解消した（PR #61〜#63。設計書7章）
30. 従量課金事項にFAX内訳を追加（2026-07-18）: FAX分類は通常メールより入出力トークンが多く、将来的にFAXのみ上位モデルへ切り替える場合に単価を分けて試算できるよう、`api_usage` に `fax_calls`/`fax_input_tokens`/`fax_output_tokens` を追加。「分類したメール」（FAXを除く件数）と「分類したFAX」を分けて表示（PR #64。実際のモデル切り替えは未実施・保留中）
31. DB関数の権限漏れ是正（2026-07-18）: 上記30番のマイグレーションで `add_api_usage()` を引数7個版に変更した際、PostgreSQLの関数識別はシグネチャ単位のため既存の4引数版を置き換えず別オーバーロードとして追加されてしまい、新オーバーロードがデフォルトのPUBLIC権限のまま `anon`/`authenticated` からも実行可能になっていた（C1是正の方針に反する回帰）。旧4引数版を削除し新版を `service_role` 限定に是正（マイグレーション `fix_add_api_usage_overload_grants`）。**関数の引数を増減する変更をした際は必ず `pg_proc.proacl` で権限を確認すること**（設計書5章に教訓を記載）
32. 設定画面のレイアウト調整（2026-07-18）: 左カラム（更新頻度と時間帯／完了タスクのアーカイブ／担当者名／業務判定キーワード）の上下間隔をCSS Gridの行スパンからflex縦積みに変更して詰めた。見出し「業務判定のキーワードヒント」→「**業務関連であると判定するワード**」に変更。「業務の背景・振り分けルール」欄を画面の残り幅・高さいっぱいに伸縮させ、画面全体をウインドウ高さに収めてページ全体の縦スクロールバーを解消（収まらない場合は左カラムのみ内部スクロール。900px以下は従来どおり1カラム・ページスクロール）。左カラムの各入力欄を担当者名欄と同じ横幅に統一（`width: 100%`）（PR #66）
33. FAXの転送経路を直接転送に変更（2026-07-18）: 上記19番・22番で残課題としていた「複合機からのFAX転送メールがメーリングリスト形式のエイリアス `if@eiwa-up.jp` 経由で届いており、Gmail APIの取得対象に入らない（または複数FAXの混線の一因になる）」件について、**FAXの転送先を共有アカウント `eiwa.public@gmail.com` への直接転送に変更**（社内側の設定変更。コード変更なし）。今後の着信FAXで取り込み精度を確認する（下記「残タスク・改善候補」参照）
34. FAX読み取り失敗時のハルシネーション対策（2026-07-21）: FAXの判読に失敗しているにもかかわらず、実在しない顧客名・内容などが創作されてタスク登録される事例が発生したことを受け対応。分類プロンプトに `document_readable`（自信を持って明確に判読できたときのみtrue）／`document_read_issue`（false時の理由）を追加し、`channel='fax'` かつ `document_readable=false` のときはタイトルを「**（FAX内容の読み取り失敗）**」に固定、添付由来の情報（sender_display/contact/due_date/document_summary等）は一切使わず、本文に読み取り失敗の理由を記載。担当者は「（担当未設定）」にして人が添付を直接確認するよう促す。`is_business_task` の判定によらず必ずタスク化し、添付ファイルは既存の詳細画面から確認できる（新規の保存機構は追加していない）。**注意**: これはAIの自己申告に基づく緩和策であり、ハルシネーションの完全な防止を保証するものではない。実運用での効果を見ながら、FAX読み取りのみ上位モデル（Sonnet等）へ切り替えるかどうかを別途検討する（トークン単価上昇のため保留中。設計書4-7・9章）
35. スクロールバーがヘッダーに食い込む問題を修正（2026-07-21）: Windows/macOSのデスクトップブラウザ既定のオーバーレイ型スクロールバーは、ページのスタッキング（sticky固定ヘッダー等）と無関係にOS/ブラウザのUI層に描画されるため、sticky固定のヘッダーに重なって見えることがあった。`src/index.css` に常時表示の細いスクロールバーを自前描画するCSSを追加し、通常のスタッキング順に従わせて解消（全画面共通。設計書4-3章）
36. フォームタスクの返信検知を顧客メールアドレス一致に拡張（2026-07-21）: 問い合わせフォーム経由（`channel='form'`）の未処理タスクは、フォームの自動送信メールの件名が全顧客共通の定型文のため、既存の件名ベース返信検知が機能しなかった（新しい件名・新しいスレッドで担当者が顧客に返信すると、既存タスクではなく別の新規タスクとして登録されてしまう）。対応として、自社からフォーム本文記載の顧客の実メールアドレス（`sender_email`）宛に送られたメールを返信とみなす検知方式を追加。同じ顧客に複数の未処理フォームタスクがある場合は、タイトルのキーワード（カタカナ・漢字・英数字の塊。「見積」等の定型語は除外）とメール内容の一致で1件に絞り込み、絞り込めなければ自動判定を見送る（誤って別件に結び付けない）。設計書4-1・6章
37. 「更新ボタン/ロゴタップを押しても画面が変わらない」不具合の是正（2026-07-21）: 上記35・36番のデプロイ後にユーザーから報告があり調査。`wrangler.jsonc` の `assets.run_worker_first` が `["/api/*"]` のみだったため、`/sw.js` や `/settings` 等それ以外のパスは**Cloudflareの静的アセット配信層がWorkerを経由せず直接応答**しており、2026-07-18に追加したはずの `worker/index.js` 側のCache-Control上書き（PWA更新検知のため）が実際には一度も実行されていなかった（デバッグヘッダーを仕込んで確認し発覚）。**index.html（SPAシェル）がキャッシュされ得る状態**だったため、Service Worker自体は更新されても、リロード後に読み込まれるHTMLが古いままでJS/CSSバンドルの参照も古く、見た目が変わらない不具合につながっていた。`run_worker_first` を `true`（全パスをWorker経由）に変更して是正（ハッシュ付きJS/CSS/画像等は素通しするため通常のキャッシュ挙動・性能は変えていない）。**教訓**: `run_worker_first` で対象パスを絞っている場合、対象外パスではWorker内のコードが実行されない。`wrangler dev` で実際のレスポンスヘッダーを確認して初めて検証したことになる（ビルド・lint通過だけでは不十分）。設計書4-6章
38. タスクカードの「件名を表示」開閉トグルを削除し留意事項の常時表示に変更（2026-07-21）: カード下部にあった「件名を表示 ▼」の開閉トグルを削除し、代わりに `remarks`（留意事項）があれば青字で常時表示するようにした（開閉操作なし。`TaskCard.jsx` / `KanbanBoard.css`）
39. （番外）スクロールバーがヘッダーに重なる件、Safari固有の挙動と判明: 上記35番のCSS対策後もユーザー環境（macOS Safari、スクロールバー表示設定「常に表示」）で解消しなかったため追加調査。Safariはメインページのスクロールを`::-webkit-scrollbar`等のCSSではなくOS統合の表示（NSScroller）で描画する傾向が強く、Chrome/Edgeと異なりページ側CSSでの制御が効きにくい。業務に支障が無いため、ユーザー了承のもと**対応を保留**（Safari/macOSのプラットフォーム挙動であり、当システム固有の不具合ではない可能性が高い）
40. iPhoneでタスク詳細モーダルの上部が見切れてスクロールもできない不具合を修正（2026-07-21）: iOS Safariはアドレスバーの表示/非表示で`vh`単位の基準（実際に見えている高さ）が変わり、`position: fixed`のオーバーレイがアドレスバー分だけ実際の可視範囲より高く計算され、タイトル・×ボタンが画面外にはみ出すことがあった。① モーダルの`max-height`を`vh`に加えて`dvh`（動的ビューポート高さ）でも指定、② オーバーレイ自体にも`overflow-y: auto`を付与し、はみ出した場合でも必ずスクロールで到達できる保険を追加、③ モバイル時のオーバーレイ上端に`env(safe-area-inset-top)`分の余白を追加しノッチ/ステータスバーとの重なりを回避。設計書4-3章
41. `pwa-auto-update`スキルへの知見反映（2026-07-21）: 上記37番の不具合（`run_worker_first`の範囲指定漏れでCache-Control上書きコードが実行されていなかった件）を、このリポジトリ外で個別管理している移植元スキル`pwa-auto-update`のSKILL.mdにも追記し、他プロジェクトでの再発を防止できるようにした
42. iPhoneのメイン画面でヘッダーのタイトルが見えなくなる不具合への対策（2026-07-21）: ヘッダー（`.dashboard-header`）に`env(safe-area-inset-top)`分の上余白が無く、`viewport-fit=cover`＋ホーム画面追加（PWAスタンドアロン表示）時にノッチ/ステータスバー領域とヘッダーの内容が重なっていた可能性を想定し、`src/pages/Dashboard.css`のヘッダー上パディングに`env(safe-area-inset-top)`を追加（`TaskDetail`のオーバーレイ・`ReloadPrompt.jsx`で既に採用済みの対策と同種）。**注意**: 手元のPlaywright（Chromium）では実機の症状を再現できず、安全域の余白追加を模擬パディングで構造確認したのみで、実機での解消は未確認。ユーザーの実機での再確認が必要
43. ハンバーガーメニューへ「今すぐ取得」ボタンを移動（2026-07-21）: 画面上部ツールバーにあった「今すぐ取得」ボタンを廃止し、ハンバーガーメニュー内の「処理ログ」の下（区切り線あり）に移動。`AppHeader.jsx`に取得処理を内包し、完了後は`window.location.assign('/')`でトップへ強制遷移してタスク一覧を再取得させる（`AppHeader`は各ページで個別にマウントされ、Dashboardのローカル状態に直接アクセスできないため）。この変更に伴い、取得完了時に表示していた件数内訳の通知バナー（`dashboard-notice`）は廃止（メニュー操作の完了は画面遷移そのもので分かるため）。設計書4-3章
44. デプロイワークフローの `wrangler deploy --message` 引数解析エラーを修正（2026-07-21）: 上記43番のPR（#73）をマージ後、自動デプロイが失敗。squashマージのコミット本文が `- ` で始まる箇条書き（Markdownリスト）だったため、`npx wrangler deploy --message "$DEPLOY_MESSAGE" ...`（空白区切り）だと wrangler(yargs) がその値をオプションの値ではなく新しいフラグの開始と誤認し「Not enough arguments following: message」で失敗した。`--message="$DEPLOY_MESSAGE"`（=形式、1トークン化）に変更して解消（`--secrets-file` も同様に統一）。**教訓**: コミットメッセージ本文がハイフンで始まり得るCLIフラグへの値渡しは、空白区切りではなく `--flag=value` 形式にする。`.github/workflows/deploy.yml`
45. 新規タスク登録時のWeb Push通知を追加（2026-07-21）: メール/フォーム/FAX/Googleカレンダーから**自動登録**されたタスクについて、購読中のブラウザ/端末へ通知を送る機能を新規追加（手動登録は対象外）。RFC 8291（`aes128gcm`）準拠のゼロ依存パッケージ `web-push-browser`（Cloudflare Workers対応・WebCrypto APIのみ）を採用。VAPID鍵を生成し `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`/`VAPID_SUBJECT` としてSecrets化、購読情報は新テーブル `push_subscriptions` に保存（他テーブルと同じくanon/authenticatedは一切アクセス不可）。新API3本（`/api/push/public-key`・`/api/push/subscribe`・`/api/push/unsubscribe`）、ハンバーガーメニューに「通知をオン/オフにする」を追加（🔔は通知オン時のみ表示。下記46番参照）。`public/sw.js`（`scripts/generate-sw.mjs`）に`push`/`notificationclick`ハンドラを追加。**注意**: iPhoneは**ホーム画面に追加したPWAからのみ**通知を受け取れる（Safariのタブで開いているだけでは不可）。**未検証事項**: このサンドボックス環境では実際のプッシュ配信（購読作成〜送信〜端末での表示）を検証できていない（Chromiumのシークレット相当モードではPush API自体が使えない環境制約のため）。エンドポイントの疎通・エラーハンドリング・UIの状態遷移（購読済み/未購読/未対応/ブロック済み）は確認済み。GitHub Secretsへの `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`/`VAPID_SUBJECT` の追加・反映用の再デプロイは完了済み（2026-07-21）。設計書4-9・5・6章
46. 通知メニューの🔔表示を「オン時のみ」に変更（2026-07-22）: 「通知をオン/オフにする」の文言だけではオン/オフの切り替わりに気付きにくいとの指摘を受け、🔔絵文字は通知が有効（オフにする＝オン状態）のときだけ付けるように変更（オフ/未対応/ブロック時は絵文字なし）。`AppHeader.jsx`
47. FAXの`is_business_task=false`誤判定によるタスク見落としを是正（2026-07-22）: 本日08:51着のFAX（`document_readable`は true＝読み取り自体は失敗していない）が `is_business_task=false` と判定され、タスクにも操作ログにも痕跡を残さず静かに破棄されていた事象を発見。上記34番のハルシネーション対策（`document_readable=false`時は判定によらず必ずタスク化）と同じ考え方で、**FAXは`is_business_task`の判定によらず必ずタスク化**するよう拡張した（`isFaxNonBusinessOverride`）。判定が業務外だった場合はその旨を留意事項に記載し、担当者が内容を見て不要なら完了にできるようにする。FAXは件数が少なく誤検知（無関係なタスクが1件増える）の実害が小さい一方、見落とし（顧客対応漏れ）の実害が大きいため、通常メールとは異なる方針とした。`worker/lib/pipeline.js`
48. タスクカードに「新着」マークを追加（2026-07-22）: 取得（新規登録）または更新（返信検知・手動編集・ステータス変更等）から24時間以内のタスクカード右上に「新着」バッジを表示。`tasks.updated_at`（登録時・更新時のいずれでも自動更新される列）を基準に判定するため、新規追加の判定ロジックは不要（`src/components/TaskCard.jsx`）
49. 上記47番の動作確認（2026-07-22）: `settings.last_fetch_at`を一時的に巻き戻し、本日08:51着のFAX（実際の仕入れ先モノタロウからの15%OFFキャンペーン案内）を再取り込みさせて実際のタスク内容を確認した。読み取り自体は正確（会社名・商品名・価格まで正しく抽出）で、留意事項にも「AIは業務外の可能性があると判定しましたが、FAXは見落とし防止のため必ずタスク化しています」＋判定理由が記載され、意図通り動作していることを確認。ただし**タイトルが「Attached Image」（FAX共通の定型件名）のままになる**問題が判明（`is_business_task=false`のときClaudeがtitleを埋めていなかった）。
50. FAX等でtitleが元の件名のままになる問題を修正（2026-07-22）: 上記49番の発見を受け、①分類プロンプト（`worker/lib/anthropic.js`）に「`is_business_task`がfalseでも、内容が読み取れているならtitleは必ず具体的に埋める（元の件名をそのまま使い回さない）」よう明記し、②保険として`worker/lib/pipeline.js`にコード側のフォールバックを追加（Claudeのtitleが空の場合、`document_summary`の最初の文から代替タイトルを自動生成。それも無ければ従来どおりemail.subjectにフォールバック）。設計書4-7章
51. FAXタスクの本文からFAX受信情報のノイズを除去（2026-07-22）: FAXゲートウェイの本文は`FROM=/TO=/DATE=/TIME=/TIMEZONE=/FCODE=/RJOBNUM=`という受信情報のみで、業務内容を含まない（上記モノタロウFAXの例で確認）。このうち**RJOBNUM（受信ジョブ番号。複合機側で受信書類を特定する際に使う）だけは残す価値がある**とのご指摘を受け、FAXタスクの本文（`body_preview`）はFROM/TO/DATE/TIME/TIMEZONE/FCODEの行を表示せず、RJOBNUMの行＋添付の自動読取要約だけを表示するよう変更。`worker/lib/pipeline.js`
52. ロゴタップでの最新化後の遷移先をトップページ固定に変更（2026-07-22）: ロゴタップで最新化（`reloadApp.js`）した際、従来は`window.location.reload()`でその時点のページ（設定画面・処理ログ等）をそのまま再読み込みしていたが、必ずトップページ（`/`）へ遷移するよう変更（`window.location.assign('/')`）。上記43番の「今すぐ取得」のメニュー移動時と同じ考え方（どの画面からタップしても確実にメイン画面へ戻す）。`src/pwa/reloadApp.js`
53. 實守紙業「数量報告」メールの見落としを是正（2026-07-22）: 本日13:52着の實守紙業からの定期報告メール「数量報告」が`is_business_task=false`と誤判定され、タスク化されず見落とされていたとの報告を受け調査。`org_context`には「實守紙業の数量報告は西川が担当」という明示ルールがあり、実際に過去数週分（6/23・6/30・7/14）は正しくタスク化されていたが、**同じ送信元・同じ件名の定期メールにもかかわらず7/7・7/22の2回は誤って業務外判定され見落とされていた**ことが判明（本文がほぼ定型文のみのメールでClaudeの業務判定が安定しないと見られる）。既にorg_contextで運用ルールとして明記されている既知の取引先・件名パターンのため、問い合わせフォーム判定（`isFormSubmission`）と同じ考え方で、送信元アドレスに`jitsumori.co.jp`を含み件名に「数量報告」を含むメールは`is_business_task`の判定によらず確実に業務タスク化するよう変更（`isJitsumoriQuantityReport`）。担当者もClaudeが正しく割り当てられなかった場合は西川にフォールバックする。`worker/lib/pipeline.js`
54. 「メール取得が全く動かない」との疑いを調査 → **不具合なしと確認**（2026-07-22）: 上記53番の後、「今すぐ取得を押しても何も変わらない」「8時間以上新規タスク0件」との報告を受け、メール取得の仕組み自体が壊れている疑いで調査した。Cloudflareの実行ログが確認しづらかったため、診断情報をSupabaseの`settings._gmail_diag`行にJSONで一時記録する方式で切り分けた（`getProfile`でトークンの参照先メールボックス、`in:inbox newer_than:2d`のプローブ件数、実クエリと件数）。結果、**Workerは正しく`eiwa.public@gmail.com`を参照（総メッセージ2481件）しており、`in:inbox after:<timestamp>`検索も正常動作**していることを確認（`last_fetch_at`を巻き戻すと過去メールを正しく取得できた）。実態は「旧コードで一度業務外と誤破棄された（53番で修正済み）後、`last_fetch_at`がそのメールより先に進んでいたため以降の取得対象外になっていた＝正常動作」であり、システムの不具合ではなかった。診断コードは撤去済み（PR #82）。**教訓/運用手順**: 「今すぐ取得を押しても出てこない」は多くの場合バグではなく、対象メールが既に`last_fetch_at`より過去にあるだけ。**過去に取りこぼした特定メールを後から取り込みたい場合は、Supabaseの`settings.last_fetch_at`を対象メール到着時刻の直前に巻き戻してから取得を実行する**（取り込み後は`last_fetch_at`が現在時刻に自動更新され通常運用に復帰する。既存タスクはスレッド単位で重複排除されるため巻き戻しても二重登録されない）。
55. 本文に直接貼り付けた写真がダウンロードできない不具合を修正（2026-07-22）: 「旧本社通用扉のノブに付けられた器具の報告」タスク（西川からの社内メール、iPhoneで撮影した写真を本文に直接貼り付けて送信）で、添付一覧に写真が出てこない事象を確認。原因は、iPhone等のメールアプリで本文に直接貼り付けられた写真が`<img src="cid:...">`参照の**インライン画像**として送信されており、既存の「署名等のインライン画像除外」ロジック（`Content-Disposition: inline`のimage/*を一律除外）に該当してしまっていたため。ダウンロード対応自体はPDF限定ではなく元々どの形式のファイルも対象だったが、この除外条件が真の添付写真まで巻き込んでいた。署名ロゴ画像（数KB程度）と本文貼り付け写真（数百KB〜数MB）はサイズで明確に区別できるため、`INLINE_LOGO_MAX_BYTES`（20KB）を超えるインライン画像は除外しないよう`worker/lib/gmail.js`の`collectAttachments`を調整。設計書4-5章
56. 添付ファイル（画像・PDF）のアプリ内プレビュー機能を追加（2026-07-22）: 情報閲覧中にダウンロードせずさっと内容を確認したいとの要望を受け、添付一覧に「プレビュー」ボタンを追加（画像・PDFのみ。他形式は従来通りダウンロードのみ）。クリックすると、既存のダウンロードと同じ認証付き取得（`fetchAttachmentBlob`。`downloadAttachment`と共通化）でBlobを取得し、モーダル（`AttachmentPreview.jsx`）内で画像は`<img>`、PDFはブラウザ内蔵のPDFビューアを使う`<iframe>`で表示する。タスク詳細モーダルの上に重ねて表示するため、背景クリック・Escapeキーでの閉じる操作がタスク詳細モーダル自体を閉じてしまわないよう伝播を止める実装にした（プレビュー表示中はタスク詳細側のEscape/Tab処理も無効化）。Blob URLはプレビューを閉じる・タスク切り替え時に確実に解放する。**既知の制限**: モバイルSafari（iPhone）ではPDFの`<iframe>`表示が機種・OSバージョンによってはうまく効かず、結局ダウンロードに落ちることがある（デスクトップブラウザは概ね安定）。設計書4-5章
57. プレビューの画像・PDFが表示されない不具合を修正、画像のズーム機能を追加（2026-07-22）: 上記56番のデプロイ後、「写真のファイル名がうっすら見えるだけで表示されない」「PDFも真っ白」との報告を受け調査。原因は`worker/lib/http.js`のContent-Security-Policyで、`img-src`が`'self' data:`のみ・`frame-src`の指定が無く`default-src 'self'`にフォールバックしていたため、プレビューが使う`blob:`スキームのURLが両方ともブロックされていた（ブラウザのコンソールに`Refused to load the image 'blob:...' because it violates ... "img-src 'self' data:"`と出ることをPlaywrightで実際のCSPヘッダーを付与して再現・確認した）。`img-src`に`blob:`を追加、`frame-src 'self' blob:`を新設して解消。あわせて、画像のプレビューにピンチ/ホイールでの拡大縮小・ドラッグでの移動・ダブルクリックでのズーム・リセットボタンを追加した（外部ライブラリ不要。PDFはブラウザ内蔵のPDFビューア自体のズーム機能を利用するため対象外）。`AttachmentPreview.jsx`
58. PDFプレビューがSafariで真っ白になる問題を修正（2026-07-22）: 上記57番のCSP修正後、画像プレビューはMac/iPhoneとも正常化・ズームも動作確認できたが、**PDFはSafari（Mac・iPhoneとも）でのみ真っ白のまま**（Chromeでは正常表示）との報告を受け調査。原因は、SafariがBlob URL（`URL.createObjectURL()`で生成する一時URL）のPDFを`<iframe>`内に正しく描画できないという、WebKitの長年の既知の問題（iOS8以降で報告され現在も未解消）と判明。画像のBlob URLはSafariでも問題なく表示できるため、この問題はPDF固有。対策として、PDFのプレビューだけBlob URLをやめ、`POST /api/attachment/preview-token`で発行する**短時間（120秒）だけ有効な直接アクセスURL**へ`<iframe>`をナビゲーションさせる方式に変更した（`worker/lib/jwt.js`の既存のHS256署名の仕組みを流用。対象のthread_id/message_id/attachment_idに紐付けて署名するため他の添付には転用できない。`GET /api/attachment`はこのトークンを通常のBearer認証の代わりとして受け付け、`Content-Disposition: inline`で返す）。画像は従来通りBlob URLのまま（Safariでも問題ないため変更不要）。設計書4-5章
59. 上記58番のPDF直接URL方式が、今度はChromeで「接続が拒否されました」になる問題を修正（2026-07-23）: 58番で`<iframe>`をBlob URLから実URL（`GET /api/attachment?...&preview_token=...`）へ切り替えた結果、全レスポンス共通の`withSecurityHeaders`（`worker/lib/http.js`）が付与する`X-Frame-Options: DENY`とCSP`frame-ancestors 'none'`に引っかかり、**同一オリジンのプレビューiframeでもフレーム埋め込みが拒否**されてChromeが「接続が拒否されました」を表示していた（Blob URLはクライアント生成でこれらのヘッダを持たないため58番以前は表示できていた）。対策として、`handleDownloadAttachment`が**preview_token経由のレスポンスのときだけ**`X-Frame-Options: SAMEORIGIN`とCSP`frame-ancestors 'self'`を先に設定し、`withSecurityHeaders`側は既存の`X-Frame-Options`を上書きしないよう変更（自オリジン限定に緩めるだけなので、他サイトからのクリックジャッキングは引き続き防止）。通常のダウンロード（`Content-Disposition: attachment`）は従来通り`DENY`で全面禁止のまま。※58・59番とも、テストに使う`vite preview`が本番のセキュリティヘッダ（CSP・X-Frame-Options）を付与しないため、ローカルのPlaywright/Chromiumでは再現せず実機報告で初めて判明した経緯。設計書4-5章・8章
60. 添付プレビュー（画像・PDF）のマルチ環境対応が一段落（2026-07-23）: 実機で **iOS Safari・Mac Safari・Mac Chrome の3環境でPDF・画像とも表示OKを確認**。**Windowsも実機で表示OKを確認済み（2026-08-03）**。**Android（Chrome）のみ未検証**（残タスクに記載）。57〜59番で踏んだブラウザ別の罠（CSPの`img-src`/`frame-src`に`blob:`が要る／SafariはBlob URLのPDFを`<iframe>`で描画できない／実URL方式にするとChromeが`X-Frame-Options`でフレーム拒否／dev・previewサーバは本番ヘッダを付けないためローカルで再現しない、等）を汎用の知見としてプロジェクトスキル `.claude/skills/multi-env-attachment-preview/`（`SKILL.md` + `references/browser-matrix.md`）に登録した。今後、別環境で類似のプレビュー機能を作る／不具合を直す際はこのスキルを参照する。未検証環境で不具合報告が来たらスキルのマトリクスに追記して育てる方針。
61. FAXが同一スレッドに束ねられて2通目以降がタスク化されない問題を修正（2026-07-23）: 2026-07-23 14:42着のFAXがタスクにも操作ログにも残らず見落とされていた事象を調査。原因は、FAXが全て同じ送信元（`mimi@eiwa-up.com`）・同じ定型件名（「Attached Image」）で届くためGmailが連続するFAXを1つの会話（スレッド）に束ね、取り込みパイプライン（`worker/lib/pipeline.js`）の重複判定が**スレッド単位**（既にそのスレッドからタスクを作っていればスキップ）だったため、束ねられた2通目以降のFAX（例では先着のエデレッドFAXと同一スレッド）が「処理済みスレッド」と誤判定され、Claude分類にも回されず静かに破棄されていた。※このスレッド束ねは添付**表示**側では対処済み（経緯の要約 line 274・設計書4-7、2026-07-17。`channel='fax'`はスレッド集約せず単一メッセージの添付のみ表示）だったが、**取り込み側の重複判定**は未対処だった。対策として、FAXゲートウェイ受信メール（本文が行頭に`RJOBNUM=`を持つことで分類前に判定）は**スレッド単位ではなくメッセージ単位で重複判定**するよう変更（`existingMessages`/`processedMessages`を追加）。通常メールは従来通りスレッド単位。FAXは送信元が自社ドメイン外のため件名/フォームの返信検知には元々掛からず、この変更の影響は受けない。**注意**: 手動「今すぐ取得」も`after:last_fetch_at`の窓を使う（forceはインターバル/稼働時間ゲートを外すだけ）ため、既に取りこぼした特定のFAXを戻すには`last_fetch_at`を該当着信直前へ巻き戻して再取得する必要がある。設計書4-7章
62. 61番のFAX検知を堅牢化（2026-07-23）: 61番の修正後、14:42着FAXを再取得しようとしたが依然タスク化されなかった。調査の結果、FAX判定 `isFaxGatewayEmail` を本文の**行頭一致** `/^RJOBNUM=/m` にしていたが、メール本文の抽出結果は経路（text/plain / HTMLからのタグ除去 / snippetフォールバック）により改行が保たれず**1行に潰れる**ことがあり、その場合に行頭一致が外れてFAXを取りこぼしていた（該当FAXの本文がこれに該当）。対策として、(1) 判定を行構造に依存しない **`/RJOBNUM=/i`（本文中どこでも一致）** に変更（RJOBNUMは複合機固有トークンで誤検知の恐れは無い）、(2) さらに `isFaxGatewayEmail` が真なら **channel を決定的に `fax` に固定**（`isFormSubmission` が `form` を固定するのと同型）。これによりClaudeのchannel判定に依らず「FAXは業務外でも必ずタスク化」の保護が確実に効く（従来はchannel判定がClaude依存だったため、広告的FAXがchannel≠fax・業務外と判定されると静かに捨てられ得た）。faxJobNumberLine の抽出も同様に1行本文でも拾えるよう `/RJOBNUM=\S+/i` に変更。※手動「今すぐ取得」は取得後 last_fetch_at を前進させるため、再取得のたびに窓を巻き戻す必要がある点も再確認。設計書4-7章
63. 62番でもFAXが取り込めず、FAX判定を送信元ベースに変更（2026-07-23）: 62番の `/RJOBNUM=/i`（本文どこでも一致）をデプロイ後も、14:42着FAXは依然タスク化されなかった（デプロイ済みバンドルに新正規表現があることは確認済み、かつ本文抽出結果に「RJOBNUM=」が含まれていれば必ず一致するはずなのに、実行結果は「取得3/新規0/業務外1」でFAXはdedup段階でスキップ＝isFaxGatewayEmailがfalse）。これは **worker が取得する `email.body` に想定と異なり「RJOBNUM=」が含まれていない**ことを意味し、メール本文の抽出（`extractText`：text/plain優先→HTMLタグ除去→snippetフォールバック）が経路によりRJOBNUM文字列を落とすケースがあると判断。**本文依存の判定は脆い**ため、判定を**送信元ベース**（FAXゲートウェイの固定アドレス `mimi@eiwa-up.com` からの受信、`email.from` に含まれるか）を主にし、本文RJOBNUMをフォールバックに残す方式へ変更した（Fromヘッダは本文抽出処理の影響を受けない。全FAX（5496/5497/5498）が同アドレスから届くことをGmailで確認済み）。設計書4-7章
64. FAX取りこぼしの真因は `gmail_thread_id` のUNIQUE制約だった（2026-07-24）: 61〜63番のコード修正（メッセージ単位dedup・送信元判定・channel固定）を全てデプロイしてもFAXがタスク化されず、本番に一時診断ログを仕込んで計測した結果、**コードは正しく `isFaxGatewayEmail=true` を返しinsertまで到達していたが、`tasks` テーブルの `gmail_thread_id` へのUNIQUE制約（`tasks_gmail_thread_id_key`）がinsertを弾いていた**ことが判明。FAXは同一件名「Attached Image」・同一送信元 `mimi@eiwa-up.com` のためGmailが複数を1スレッドに束ね、各スレッドの1通目（5497エデレッド/5499キッチン）だけがタスク化され、2通目以降（5498/5500/5501）はスレッド重複でinsert失敗（サマリに新規0・エラー無しで現れ極めて見えにくかった）。**根本対策として一意性の基準をスレッド→メッセージへ移行**：`tasks_gmail_thread_id_key` を削除し `gmail_message_id` にUNIQUE制約を追加（マイグレーション `tasks_unique_message_id_instead_of_thread_id`。既存データに重複message_idが無いことを確認済み）。`gmail_message_id` は全チャネルで一意なので真の重複（同一メールから複数タスク）は引き続き防止でき、かつ1スレッド複数FAXを許容できる。`supabase/schema.sql` も同様に更新。コード（PR #90〜92）は元々正しかったため変更不要（一時診断コードは除去）。※教訓: 「新規0・エラー無し」でも実際にはinsertがDB制約で黙って失敗していることがある。設計書4-7章・スキーマ
65. 64番の副作用で添付一覧が「対象が見つかりません」になる問題を修正（2026-07-24）: 64番でスレッド一意制約を外した結果、同一スレッドに複数FAXタスクが並ぶようになったが、添付一覧・ダウンロード・プレビューの各エンドポイントが使う `findTaskByThreadId` が `.maybeSingle()`（一致行が2件以上だとエラーになりnullを返す）でタスクを引いていたため、複数FAXが束ねられたスレッドで「対象が見つかりません」になっていた（読み取り内容＝分類時のdocument_summaryは本文に出るが、詳細画面の添付欄で発生）。対策として、(1) `findTaskByThreadId` を `.maybeSingle()` から先頭1件取得（`.limit(1)`）に変更し複数行でも壊れないようにし、(2) 一意キーになった `gmail_message_id` でタスクを引く `findTaskByMessageId` を追加、(3) 添付一覧APIは `message_id` も受け取り、FAXのように1スレッドに複数タスクがある場合でも対象メッセージを一意に特定できるようにした（フロントの `listAttachments(threadId, messageId)` も message_id を送るよう変更）。設計書4-5章
66. Claude APIの単発エラーでメールが永久に取りこぼされる問題を修正（2026-07-28）: 7:52着FAX（RJOBNUM=5504）が取り込まれず、8:00の実行ログに「Claude API エラー (403): {"type":"forbidden","message":"Request not allowed"}」が1件記録されていた。同じ実行の他のメッセージ（前後のFAX含む）は正常処理されており、アカウント・権限レベルの恒久的な問題ではなく単発の一時的な現象と判断。原因は、分類（`classifyEmail`）でエラーが起きたメッセージは即座に諦められ（リトライ無し）、その後 `last_fetch_at` が実行完了時に前進するため、**このメッセージだけ二度と取得窓に入らず永久に失われる**設計になっていたこと（FAXのスレッド束ね起因の一連の問題とは別の、新しい種類の取りこぼし）。対策として、`worker/lib/anthropic.js` のClaude API呼び出しに、一時的とみなせるステータス（403/408/409/429/500/502/503/504/529）で最大3回まで短い間隔（0.8秒→2秒）でリトライする仕組みを追加した（クレジット不足=402や400の残高エラーは即時throwで従来通り）。復旧: `last_fetch_at` を5504着信直前（2026-07-27T22:52:00Z）へ巻き戻し再取得。設計書4-7章・9章
67. 顧客からの返信が反映されない問題を修正（2026-07-29）: 自社発信（岡田→栗田電機）で「返信済み」登録されたタスク（件名「Re: 見積依頼 見積書送付」）に対し、顧客から返信（8:11受信）が来ても一切反映されない事象を調査。原因は、スレッド走査による返信検知が**自社発メッセージのみ**を返信の候補としていたため（`if (!isCompanyAddress(from)) continue`）、顧客発のメッセージが常に除外されていたこと。自社発信由来のタスクでは「次に来るべき返信」は顧客からのものなので、この設計では顧客の返答を永久に取り込めない。対策として、スレッド内の最新の関連メッセージを差出人で分岐する方式に変更: **自社発なら従来通りの返信検知（未処理→返信済み）、顧客発なら新設の `incorporateCustomerReply` で本文を顧客の返信内容に置き換え、ステータスを「未処理」に戻す**（次に動くのは自社なので対応漏れを防ぐ。ユーザー要望どおりの挙動）。顧客発の判定は差出人がそのタスクの顧客（counterpart）本人であることを要件にし、同一スレッドに別顧客が混在した場合の誤反映を防ぐ。完了・対応中のタスクは人が意図して設定した状態なので対象外（未処理・返信済みのみ）。設計書4-6章
68. タスクIDを追加（2026-07-29）: 調査依頼・問い合わせでタスクを特定しやすくするため、短い連番の表示用ID（画面上は「T-123」）を追加した。主キーのUUIDは長く口頭・文面で扱いにくいため、`tasks.task_no`（bigint・unique・シーケンス採番）を新設（マイグレーション `add_tasks_task_no`。既存83件には作成順で1〜83を付与済み、以降は自動採番）。表示はカード（タイトル下に淡色・等幅）・詳細画面（タイトル前のバッジ）・アーカイブ一覧（専用列）。いずれも `user-select: all` でクリックだけでコピーできる。アーカイブのフリーワード検索は「T-123」「t-123」「123」のいずれでも該当タスクを引けるようにした（`task_no` は数値カラムのため ilike ではなく完全一致で条件追加）。フォーマットは `src/lib/taskId.js` の `formatTaskId()` に集約。設計書4-2章・4-4章・スキーマ
69. スパム機能の追加とUIの調整（2026-07-30）: 利用者からの要望4件に対応。
    - **期限表示の強調**: カードの期限フラグ（本日期限・あとN日・期限超過）が淡すぎて見落としやすかったため、彩度の高い背景＋濃い文字＋枠線に変更（期限超過は赤系、本日期限・間近は黄系）。ただし**完了タスクは対応済みで注意喚起が不要**なため、カードに `is-done` クラスを付けてグレーに落とす（期限フラグ・期限テキストとも）。
    - **スパム機能**: `tasks.is_spam`（boolean）を追加（マイグレーション `add_tasks_is_spam`）。カード下部の「スパム」ボタン→カード内で「スパムと判定してすぐにアーカイブへ移動します。〈移動〉〈キャンセル〉」を確認表示→「移動」でサーバー側が**スパムフラグ付与＋完了＋アーカイブ**を一括実行し、画面はアーカイブへ遷移する。誤操作でタスクが消えるのを防ぐためカード内に確認を挟む形にした。操作ログにも専用メッセージを残す。
    - **アーカイブからの解除・復帰**: アーカイブ一覧に「操作」列を追加し、スパム行には「スパム解除」ボタン、全行に「復帰…」セレクト（未処理／返信済み／対応中へ戻す）を配置。復帰時はサーバー側で `completed_at`・`archived_at` がクリアされカンバンへ戻る（スパム判定も同時に解除）。一覧の操作列はモバイルで横スクロールしないと届かないため、**タスク詳細モーダルにもスパムバッジ＋解除ボタン**を置いた（ステータス変更は既存のフッタボタンで可能）。
    - **ハンバーガーメニュー**: フォントサイズ 13px→15px、文字色を `--text-strong` に、項目の高さ 40px→36px・間隔 4px→1px に詰めた。表記を「通知をオフにする」→「通知をオフに」、「このシステムについて」→「当システムについて」に変更。
    設計書4-2章・4-3章・4-4章・スキーマ
70. 上記69番のUI微調整（2026-07-31）: 実機確認を受けて3点修正。(1) **スパムボタンをカードからタスク詳細へ移設**（メイン画面のカードには出さず、詳細画面の「保存」ボタンの左に配置。確認UI「スパムと判定してすぐにアーカイブへ移動します。〈移動〉〈キャンセル〉」もその場に表示する。スパム済み・アーカイブ済みのタスクには出さない）。(2) **モバイルで詳細画面のフッタ（メール参照・返信）が画面下にはみ出す問題を修正**（`.task-detail-overlay` の `padding-bottom` に `env(safe-area-inset-bottom)` を加え、`.task-detail-modal` の `max-height` をオーバーレイの上下パディング＋セーフエリアを差し引いた `calc(100dvh - ...)` にした。iPhoneのホームインジケータ領域が考慮されていなかったのが原因）。(3) **スパムラベルの配色をグレー系に変更**（アーカイブ一覧・タスク詳細とも。アーカイブ済み＝対応が終わった情報なので警告色は不要という判断）。設計書4-2章
71. 上記70番のさらなる調整（2026-07-31）: (1) **スパム判定後はアーカイブ画面へ遷移せずメイン画面に留まる**よう変更（続けて他のタスクを処理できるようにするため。対象カードはカンバンから消え、モーダルも閉じる）。(2) タスク詳細の1行目の受信日時表記を「受信日時 2026/07/29 05:58」の前置きから **「2026/07/29 05:58 受信」の後置き**に変更し、あわせて1行目の要素間の余白（gap 24px→12px）と期限の日付入力の幅（`width: auto`）を詰めて、**担当者・期限・受信日時・スパム・保存がPC幅で1行に収まる**ようにした（並びは2026-07-31に受信日時と期限を入れ替え、編集する項目=担当者・期限を左に寄せた）。設計書4-2章
72. 元メールと返信が逆転して取り込まれ、返信が反映されない問題を修正（2026-08-03）: T-88「本社４階空気清浄機の位置を変更しました」で、西川が15:58に返信済みなのにステータスが「未処理」のままという報告を受け調査。原因は**2つの問題の重なり**だった。(1) **取り込み順序**: Gmail APIは新しい順にメールを返すため、元メール（15:47・顧客発）と返信（15:58・西川）が**同じ取得サイクル**に入ると、新しい返信の方が先に処理されてタスク化され、後続の元メールは「同一スレッド処理済み」でdedupされる。結果、送信者が自社担当者・件名が「Re: 〜」のタスクができていた（`gmail_message_id`が返信のIDになる）。対策として、取得したメッセージを**古い順に処理**するよう変更（`messageRefs.reverse()`）。(2) **返信検知に時系列ガードが無い**: 67番で追加した顧客返信検知が「タスクの元メールより後に来たメッセージか」を確認しておらず、(1)で元メールより新しい返信がタスクになった状態では、**より古い**顧客の元メールを「顧客からの返信」と誤認し、`incorporateCustomerReply`でステータスを未処理へ戻していた（T-88の判定理由に「自社から社外への新規送信メールのため、初めから返信済みで登録」「【顧客からの返信】スレッドで顧客からの返信を検知」の両方が残っていたのが動かぬ証拠）。対策として、`getThreadMessages`が古い順に返すことを利用し、**タスクの元メールの位置より後ろのメッセージだけを返信候補にする**時系列ガードを追加（元メールがスレッドに見つからない場合は従来通り全件を候補にする）。既存タスクを全件確認したところ、この事象に該当するのはT-88のみ（他の自社発タスクはすべてスレッド先頭が元メールで正常）。T-88のデータは元メール基準（`gmail_message_id`・`sender`・`subject`・`received_at`）に直し、`last_reply_message_id`をクリアして、修正後の返信検知で正しく「返信済み」になるようにした。設計書4-1章
73. 「Anthropic API 利用状況」に期間切替（今月/先月/累計）と月別内訳を追加（2026-08-03）: 「先月時点の情報も見たい・累計でも見たい（最初の課金からどの程度消費したか確認したい）」との要望に対応。従来は今月分のみを `GET /api/usage?month=YYYY-MM` で1件取得して表示していた。`month` を省略した場合に**全期間の月別データを新しい順で返す**ようAPIを拡張し（既存の月指定は互換維持）、フロントは1回の取得で今月・先月・累計をクライアント側集計する。画面は見出しを「Anthropic API 利用状況」に変え、**「今月/先月/累計」の切替ボタン**と**月別内訳テーブル**（月・メール・FAX・入出力トークン・推定コスト＋累計行、今月行にバッジ）を追加。※実績値（2026-08-03時点）: 7月 $0.83（メール163件・FAX24件）、8月 $0.03、累計 $0.86（約133円）で、購入済み $5 に対する消費は約17%。設計書4-3・4-4章
74. **日報機能の統合を開始（2026-08-04）**: FileMaker で運用していた日報アプリ `koizumi-report`（作業記録・写真・自主検査表・不正駐車・残留塩素）を、別アプリではなく既存のタスク管理アプリ内に**セクション切替**（`[ タスク ｜ 日報 ]`）で統合する方針を決定（計画書 `docs/daily-report-plan.md`）。理由は認証・セキュリティヘッダ・PWA更新検知・Supabase連携基盤の流用、および「タスクの実績をそのまま日報へ転記」を同一システム内で実現するため。権限に `users.role`（`staff`/`owner`/`admin`）を追加し、オーナー（小泉産業様）は日報を全て閲覧できるが書き込みは一切できない仕組みにした（サーバー側でも403で拒否）。Phase 1として `daily_reports`/`report_entries`/`routine_templates` を追加し、日報一覧・日報詳細（作業記録の時刻＋内容、定型文サジェスト、前日/翌日移動）を実装（PR #107）
75. **日報の写真機能を追加（2026-08-04。Phase 2）**: Supabase Storage の非公開バケット `report-photos`（R2はカード登録必須のため見送り）を追加し、撮影・アップロード・表示・削除を実装。無料枠1GBを長く使うため、ブラウザ側でCanvas APIにより送信前に縮小（作業エビデンス720px）。「従量課金事項」画面に写真の保存枚数・使用量・無料枠に対する使用率も追加（PR #108）
76. **自主検査表を追加（2026-08-04。Phase 3）**: 紙で手書きしていた「自主検査表(日常)」をアプリに移植。紙の記入ルール（不備があれば項目に×・良好なら確認箇所一斉に○）をそのまま実装し、「異常なしで記録」1ボタンで完了、不備のある項目だけタップして×/◎に落とす方式に。DBには不備のある項目だけ保存（`fire_inspections.items` jsonb）。ハンバーガーメニューだけに導線を置いたところ「メニューが見つからない」との報告を受け、日報一覧画面に見える「自主検査表」ボタンを追加（PR #109・#110）
77. **日報UI/UXの標準化（2026-08-05・1回目）**: 「ボタン全般に小さな文字の小さなボタンが多く分かりにくい」との指摘を受け、既存のタスク管理側の配色・フォント慣習（"タスク管理標準"）を明文化し（`docs/daily-report-plan.md` 1-4章）、日報系画面のボタンを大きめ・アイコンベースの共通CSSクラス（`.btn-primary`/`.btn-plain`/`.icon-btn-add`/`.icon-btn-nav`/`.icon-btn-home`/`.icon-btn-delete`/`.icon-btn-close`）に統一。この過程で `.btn-primary` が全箇所で参照されているのに定義自体が無い（無スタイルで表示されていた）既存の潜在バグを発見・修正。あわせて、新規日報の作業者は入力者本人の名前を既定表示するよう変更し、自主検査表の日付列に曜日を追加（土曜=青、日曜・祝日=赤）。祝日データはCSP（`connect-src 'self'`）の制約でブラウザから直接取得できないため、Worker側で祝日API（`holidays-jp.github.io`）を取得・エッジキャッシュして中継する `GET /api/report/holidays` を新設。自主検査表に「休館日」フラグ（`fire_inspections.closed`）を追加し、右上の固定ボタンを廃止して各行に「＋」「休館日」ボタンを配置。自主検査表・定型文の設定の導線もハンバーガーメニューから日報一覧画面のツールバーへ移動（PR #111）
78. **日報UI/UXの追加調整（2026-08-05・2回目）**: 1回目の見直しで導入したアイコンが絵文字（🏠🗑📷等）だったため、「絵文字を使わずフラットデザインに」との追加指摘を受け、線画のSVGアイコン（`src/components/Icons.jsx`。外部アイコンライブラリは使わない方針のため自前で用意）に差し替え。ホームボタンはアイコンのみ・背景なしに、年月/日付移動の「‹」「›」も背景なしにしてアイコンを大きく変更。日報一覧の「自主検査表」「定型文の設定」ボタンは主要ボタンとサイズ・フォントを統一し、日付も自主検査表と同じ土曜=青/日曜・祝日=赤の色分けを追加。作業記録の追加ボタンは一覧の下（左端）へ移動し、定型文はチップからドロップダウン選択（選ぶと即追加）に変更。写真欄はドラッグ＆ドロップ対応の空枠＋ボタン方式に変更し、ボタンはモバイル幅（`matchMedia`判定）で「撮影して追加」に自動切替。**自主検査表は「＋/編集/休館日」の行内ボタンを全廃し、行タップで詳細モーダルを開く方式（追加と変更を区別しないUI）に統一**。休館日はモーダル下部のスイッチ（既定オフ）で切替、削除もモーダル内のボタンから行う。休館日の行背景は濃いめのグレーにしつつ日付自体の色は変えないよう修正。モーダル内はステータス表示を点検項目群の下へ移動し「点検箇所一斉に○」の文言を削除、不備内容欄はステータス表示の下に配置（PR #112）。**この一連のUI変更は、環境の制約によりこのセッションからは実機・実ブラウザでの動作確認ができていない**（ローカルでの静的プレビュー画像による目視確認のみ）。次回の運用確認で見た目・操作性に問題が無いか確認してもらう必要がある
79. **日報UIの5点修正・タスク→日報連携・削除確認ダイアログを追加（2026-08-05）**: ホームボタンを56px・アクセントカラーに拡大。「定型文の設定」を歯車アイコンのみのボタン（`.icon-btn-gear`）にして「本日の日報を開く」の右隣へ移動。作業記録の「＋」と定型文ドロップダウンを横並びに。日報の写真に縮小後のファイルサイズ・撮影/変更日時を表示。**タスク管理の詳細画面（一覧・アーカイブ双方）に「日報に追加」ボタンを追加**し、押すと当日の日報（未作成なら作成）にタスクのタイトルを内容とした作業記録を追加して日報画面へ遷移する。あわせて、**作業記録・写真・自主検査表の削除操作すべてに確認（削除／キャンセル）を追加**（共通コンポーネント`ConfirmDeleteButton`。タスク詳細の「スパム」確認と同じ見た目）。実装済みだったが前回セッションでPR化されず未反映だった分もまとめてこのタイミングで反映した（PR #114）
80. **違反車両（不正駐車）Phase 4に着手（2026-08-05）**: `parking_violations`テーブルを新設（`daily_reports`とは独立。日を跨る一覧のため）。日報詳細に「写真」と同じ流れ（空枠にドラッグ＆ドロップ/撮影）で登録する「違反車両」セクションを追加し、ナンバー・車種・所有会社・違反事項・補足を自動保存で編集できるようにした。日を跨って全期間を検索できる独立画面「違反車両一覧」（`/reports/parking`）を新設し「日付順/累計回数順」を切替可能に。日報一覧の各行右端に違反車両ありの日=車アイコン、写真ありの日=クリップアイコンを表示（`GET /api/reports`が`has_parking`/`has_photos`を返すよう拡張）。写真欄のコメントを2行のテキストエリアに拡大し、削除ボタンを拡大表示モーダルへ移動（PR #115）
81. **違反車両の写真を2枚対応・AI読み取り・リスト選択を追加（2026-08-05）**: 80番の初版は写真1枚のみだったが、「エビデンス写真と同様にファイルサイズ・撮影日時を表示、削除は拡大表示モーダルへ」「1件につき2枚まで」「撮影した写真からナンバー・車種を判定できるか」「地域/ナンバー/メーカー/車種/テナント名を既存レコードからリスト選択したい」との追加要望に対応。①違反車両の写真も作業写真と同じくファイルサイズ・撮影日時を表示し削除は拡大表示モーダルに統一、②`report_photos.parking_id`は元々1対多で設計していたため1件につき写真2枚まで対応（枠が空いていれば各カードに「＋」で追加）、③**Claude(vision)によるナンバープレート・車種の読み取り機能を新設**（`POST /api/report/parking/recognize`。拡大表示モーダルの「写真から読み取る」ボタンで手動トリガー。FAX読み取りと同じ方針で判読に自信が無い項目は創作せずnullを返す。空欄の項目にだけ反映し、既存の入力は上書きしない。利用量は既存の`api_usage`にそのまま加算しており専用の内訳列は設けていない）、④地域・ナンバー・メーカー・車種・テナント名は`<datalist>`で過去の全レコードの重複除去済み値を候補表示（自由入力も可能）。**実装時に、`<datalist>`をカードごとに描画するとid重複でブラウザの挙動が不安定になるバグを自己発見し、画面内で一度だけ描画する形に修正済み**（PR未作成。ドキュメント反映時点でコミット済み）
82. **違反車両のiPhoneレイアウト崩れ修正・ナンバー数字4桁化・ダウンロード対応・削除アイコン拡大（2026-08-05）**: 81番実装後の実機確認で「iPhoneで2枚目の写真とナンバー等の入力欄が画面からはみ出し、横スクロールもできない」との報告。原因は`.report-card`に黄色ヘッダー帯の演出用`overflow: hidden`が付いており、はみ出した子要素がスクロール可能にならず単純にクリップされていたため。`.parking-card-photos`をflexからCSS Grid（`repeat(auto-fill, minmax(120px, 1fr))`。作業写真一覧のモバイル時と同じ値）に変更し、`.parking-card`と`.parking-card-photo-wrap`に`min-width: 0`を追加してグリッド/フレックス子要素が確実に縮小されるようにした（Playwrightで375px幅の静的プレビューを作成し、横方向のオーバーフローが無くなったことを確認済み）。あわせて、①ナンバーは「-」を除去し数字4桁のみを保持するよう画面側（入力時に自動除去）・API側（`sanitizePlateNumber`）・AI読み取り結果の3箇所で統一、②違反車両の拡大表示モーダルの「写真から読み取る」ボタンとダウンロード・削除ボタンの間隔を空けるため、後者2つを`.photo-overlay-actions-right`（`margin-left: auto`）でモーダル右端に揃える構成に変更（エビデンス写真のモーダルも同じ構成に統一）、③エビデンス写真・違反車両写真どちらの拡大表示モーダルからも、既に取得済みのBlob URLを使ってダウンロードできるリンクを追加（読み取り専用時も表示。削除ボタンのみ読み取り専用時は非表示のまま）、④ゴミ箱アイコンの共通CSS `.icon-btn-delete` を34px→40pxに拡大し、各画面の`ConfirmDeleteButton`の`size`指定も合わせて引き上げ。**この一連の修正もこのセッションの環境からは実機・実ブラウザでの確認ができておらず**、静的プレビュー画像による目視確認のみのため、次回の運用確認でiPhoneでの見え方を確認してもらう必要がある（PR #117・マージ済み）
83. **写真ダウンロードのアイコン化・従量課金事項の一覧表への統合・見出しのメリハリ・タスク詳細の自動クローズ（2026-08-05）**: ①写真ダウンロードのリンクをテキストではなく一般的な「↓＋下線（トレイ）」の線画アイコン（`IconDownload`）に変更、②従量課金事項画面の「今月/先月/累計」の期間切替と詳細表示を廃止し、月別の内訳表だけに一本化（表に円換算金額概算の列を追加）、③違反車両写真のAI読み取り（`recognizeVehicle`）呼び出しを`api_usage.parking_calls`として独立集計し、内訳表に「車両画像」列を追加（`add_api_usage` RPCに`p_parking_calls`引数を追加。既存のfax_calls列と同じ考え方）、④ハンバーガーメニューの「従量課金事項」を日報表示中（`/reports`配下）でも開けるように追加（オーナーは対象外）、⑤「Anthropic API 支払設定」ボタンを「Anthropic API利用状況」枠の見出し行の右上へ移動し、背景色を赤から黒に変更、⑥「日報の写真ストレージ」を「Anthropic API利用状況」とは別のカードに分離し、両カードの見出し行にグレーの塗りつぶしバー（`.usage-panel-title`。`report-card-title`と同じ、カード上端いっぱいに広げる負マージンの手法）を敷いてメリハリを付けた、⑦タスク詳細で「保存」ボタンを押して保存に成功した時、およびステータスのボタンを押した時に詳細画面を自動的に閉じるようにした（`TaskDetail.jsx`の`handleSave`・ステータスボタンの`onClick`に`onClose()`を追加。Kanban・アーカイブどちらの詳細表示でも共通で効く）。①⑥⑦はPlaywrightで静的プレビューを作成し見た目を確認済み（PR #118・マージ済み）
84. **従量課金事項のグレー濃度・日報一覧ツールバーのiPhone収まり・作業者表記・「本日」バッジの拡大（2026-08-05）**: 83番の`.usage-panel-title`の塗りつぶし色が`var(--bg-subtle)`（ほぼ白）でメリハリが弱いとの指摘を受け、はっきり濃いグレー（`#d1d5db`）に変更。日報一覧のツールバーは、①「違反車両一覧」ボタンの文言を「違反車両」に短縮、②「本日の日報をつくる」ボタンを`.btn-primary`のテキストボタンから「＋」のみの`.icon-btn-add`に変更してツールバーの一番左端へ移動し、**本日分がまだ無いときだけ表示**（作成済みなら日報行から開けるため非表示）、③これでも「＋・自主検査表・違反車両・歯車」の4つが375px幅のiPhoneで折り返してしまったため、480px以下では`.btn-plain`の横パディングを詰める調整を追加（Playwrightで実測し、折り返し無く1行に収まることを確認）。あわせて、一覧行の作業者表記を「午前：○○　午後：○○」から「○○ | ○○」に簡略化し、「本日」バッジのフォントサイズを11px→13pxに拡大した（PR #119・マージ済み）
85. **従量課金事項の見出しグレーをさらに濃く（2026-08-05）**: 実機で確認した本番画面のスクリーンショットを見せてもらったところ、84番で変更した`#d1d5db`でもまだメリハリが弱いとのフィードバックを受け、`.usage-panel-title`の塗りつぶし色を一段濃い`#9ca3af`に再変更（PR #120・マージ済み）
86. **AI APIの従量課金に関する代替案の検討（2026-08-06）**: 「金額は低く収まっているが、従量課金であること自体が社長に納得してもらえない」との相談を受け、他社サービスで同等性能を実現できるかを調査した（検討結果は `docs/ai-cost-and-alternatives.md`）。まず`api_usage`の実データで規模を確定させたところ、**2026-07の丸1ヶ月で187件・$0.83（約¥128）、1件あたり約0.7円、年額換算で約1,500円**だった。調査の結論は「**乗り換えではなく支払い方式の変更で解決すべき**」。理由は、①Anthropic APIは元々クレジット前払い方式であり、コンソールでオートリロードをOFFにすれば購入額が文字通りの上限になる（＝青天井ではなくなる。会計上は消耗品の前払い購入と同じ扱いにできる）、②残高切れ時に警告バナーを出して自動分類だけを安全に停止する仕組みは既に実装済み（`isBillingError`／`api_credit_alert`）でコード変更が一切不要、③代替案はいずれも割に合わない — Cloudflare Workers AI（無料枠10,000 Neurons/日で使用量的には余裕だが、劣化が最も困る日本語FAXのOCR精度がオープンモデルでは明確に劣る。かつFAX/車両でClaudeを残す限りAnthropicの課金自体は消えないため目的を達成できない）、Gemini無料枠（品質・費用は魅力的だが**無料枠は送信内容がGoogleの製品改善に利用され得る**ため、顧客の会社名・金額・納期を含む帳票を流すことになり機密保持の方針と矛盾する。採用不可）、自前GPUホスティングや国産AI-OCRの定額プラン（月¥10,000〜30,000で現状の約80〜230倍）。なお**Batch APIの50%割引（年間約770円の節約）とプロンプトキャッシュも検討したが、前者は最大1時間の遅延に対して割に合わず、後者はHaiku 4.5のキャッシュ最小単位4,096トークンに対し当システムの平均入力が約3,170トークンで最小単位に届かず作動しない**ことを確認済み。次のアクションはコンソールでのオートリロード無効化と月間上限設定のみ（コード変更なし）
87. **實守紙業「数量報告」メールの新パターンの取りこぼしを発見・復旧（2026-08-06）**: 本日08:18頃（JST）着の實守紙業「数量報告」メールがタスク化されていないとの報告を受け調査。過去（経緯53番）に対策済みの「`is_business_task=false`と誤判定されて破棄される」パターンとは異なり、今回は取得クエリ（`in:inbox after:<前回取得時刻>`）の対象時間内に届いていたメールが、その回のGmail検索結果に**含まれず、取得自体がされていなかった**（同じ取得回で処理された直後の別メールは正常にタスク化されており、取り込み処理自体は正常動作。`isJitsumoriQuantityReport`の保護ロジックも今回は無関係で、そもそも分類器に渡る前の取得段階で漏れていた）。原因はGmail検索インデックスの反映遅延など外部要因の可能性があるが未確定（コード上の不具合は見つからず、今回はコード変更をしていない）。既存の復旧手順（経緯54番。`settings.last_fetch_at`を対象メール到着直前へ巻き戻す）で回収し、次回の定期取得（Cronは5分毎）で正常にタスク化されたことを確認した。巻き戻しに伴い間の約6時間分のメールも再取得されたが、`gmail_message_id`のUNIQUE制約（経緯64番）により重複タスクは作成されないことを実運用でも再確認できた。再発するようであれば、取得クエリの`after:`に数分程度のオーバーラップを持たせる等の追加対策を検討する（下記「残タスク」参照）
88. **日報一覧を月単位でトグル開閉できるように変更（2026-08-06）**: 日付が増えるほど一覧が縦に伸び続けるとの指摘を受け、日報一覧（`ReportList.jsx`）を月（`report_date`の`YYYY-MM`）ごとにグループ化し、見出し行をクリックすると開閉できるようにした。既存の`fetchReports()`は`report_date`降順で返るため、`Map`に挿入するだけで月の並び順（新しい月が上）はそのまま保たれる。デフォルトの開閉状態は**今月・先月（直近2ヶ月）だけ開き、それより古い月は畳んでおく**（`currentMonthJST()`/`shiftMonth()`を流用）。開閉状態はコンポーネントのstateのみで保持し、画面遷移すると初期状態に戻る（永続化はしていない）。見出し行のシェブロンアイコンは`IconChevronRight`を開いているときだけ90度回転させる、CSSの`transform`のみの実装（新規アイコンは追加していない）。Playwrightで静的プレビューを作成し、開/畳みそれぞれの見た目を確認済み
89. **他プロジェクト製の印刷/PDFダウンロード用スキルを導入（2026-08-06）**: 別プロジェクトで作成された知見集（印刷・PDFダウンロード機能の実装ノウハウ。iOS/iPadOSのホーム画面PWAでは`window.print()`が無反応になる問題、body class切替方式の印刷が空白の2ページ目を生む問題、`html2canvas`がTailwind v4の`oklch`色関数で例外を投げる問題、横スクロールする幅広テーブルのPDF化・複数ページへのキャンバス分割・グループ境界を跨がないページ分割、等）をZIPで受け取り、`.claude/skills/print-and-pdf-download/`（`SKILL.md` + `assets/`4ファイル）としてそのまま登録した（60番の`multi-env-attachment-preview`と同じ「プロジェクトスキル」の置き方）。**現時点でこのアプリに印刷/PDFダウンロード機能そのものは存在せず**、今回は知見の先行登録のみ。移植元は Next.js + Tailwind 前提のコード（`assets/*.tsx`）だが、本アプリは Vite + React・手書きCSS（Tailwind不使用）のため、SKILL.md冒頭に本プロジェクト向けの注意書き（Tailwind不使用ならGotcha 4/5のoklch対策は不要、`.tsx`は型注釈を外して`.jsx`へ移植、等）を追記した。今後この種の機能を作る際に参照する

90. **自主検査表を紙の様式のままPDFダウンロードできるようにした（2026-08-06）**: 提出・保管は従来どおり紙の様式で行いたいとの要望を受け、自主検査表（日常）画面に「PDF」ボタンを追加した。紙の様式（添付の実物）は「実施日時」の列が16しかないため、**半月＝1ページ**（1〜16日／17日〜末日）で必ず2ページに分けて出力する。実装は、A4縦ちょうど（210×297mm）で組んだ専用シート（`src/components/InspectionSheet.jsx` + `InspectionSheet.css`）を普段は`display:none`にしておき、PDF作成中だけ画面外（`left:-10000px`）に描画して`html2canvas`で1枚ずつ撮り、`jsPDF`の`addImage`で1枚＝1ページとして並べる方式（`src/pages/Inspections.jsx`の`handleDownloadPdf`。プロジェクトスキル`print-and-pdf-download`＝経緯89番の手順どおり）。**キャンバスの分割（スライス）はしていない**: ページ割りを紙の様式に合わせて先に決めているので、シート自体が必ず1ページに収まるため。画面の表（日付を縦に並べた一覧）はそのまま残し、PDFだけ紙の体裁にしている。日報アプリはiPhoneのホーム画面アプリ（PWA）として使うため`window.print()`が無反応になる（スキルのGotcha 1）ことから、印刷ボタンは設けずPDFダウンロードのみとした。**記入ルール**: 記録のある日は紙の記入例に合わせて全項目に○を入れ、不備のある項目だけ×／◎にする。「点検箇所一斉」は全項目良好の日のみ○。休館日は点検自体をしていないため「休」を置いて未入力（空欄）と区別する（凡例にも追記）。定期点検（6月・12月）と防火管理者確認の欄は月に1つしかないため、その月の記録から拾って両ページに同じ値を出す。`html2canvas`と`jspdf`は動的`import()`にしてあり、この画面でPDFを作るまで読み込まれない（初期バンドルは増えていない）。※`jsPDF`の`addImage`は圧縮指定を省くと画像が無圧縮で埋め込まれ2ページで約48MBになるため`'FAST'`を必ず渡すこと（約0.9MB。可逆圧縮のため劣化なし。スキルのGotcha 7として追記済み）。設計書4-12章
91. **90番のPDFの見出し・罫線を微調整（2026-08-06）**: 確認いただいた結果を受けた2点の改良。(1) 見出しの月表示を`（ 8 月）`から`（ 2026 年 8 月）`に変更（`InspectionSheet.jsx`）。(2) 表の罫線について、外枠（`.ins-sheet-table`自体の`border`）は0.3mmのまま、内側のセル罫線（`th`/`td`の`border`）だけ半分の0.15mmに変更（`InspectionSheet.css`）。`border-collapse: collapse`では隣接する罫線のうち太い方が採用されるため、table要素とセルそれぞれに異なる太さを指定するだけで「外枠は太く・内側は細く」を実現できた（新たな要素・クラスは増やしていない）。Playwrightで実際に`html2canvas`を通した画像を生成し、外枠と内側の太さの差を目視確認済み
92. **宛先に担当者名が明記されているのに担当者が割り当てられない不具合を修正（2026-08-06）**: T-111（日本スリーナック株式会社からのFAX見積書）が、FAXの宛先欄に「橋口和矢」と明記されているにもかかわらず担当者未設定になっていた事象を調査。`org_context`には元々「宛名に特定の担当者名が明示されていればその担当者を主担当にする」というルール自体は存在していたが、`classification_note`を見ると、AIはこれを認識しつつも、その後に書かれた個別の製品カテゴリルール（「リニューアルプレート」「調光器」等）に製品が一致しないことを理由に「振り分けルール上で明確に判断できない」と誤って判断し null にしていた（宛先優先ルールより個別ルールを優先してしまっていた）。対策として、(1) `worker/lib/anthropic.js`の`buildSystemPrompt`に【担当者(assignee)の決め方（優先順位）】を新設し、「宛先・宛名に担当者名が明記されていれば、個別ルールに一致するかどうかに関わらず最優先でその人物にする」ことをコード側で明示（個別ルールは宛先に誰も明記されていないときの補助的な判断材料である旨を明記）、(2) `settings.org_context`（Supabase）の【振り分けルール】も「上から順に優先」の形に並び替え、宛先優先ルールを先頭に移動して同じ内容を強化（プロンプトとオペレーターが編集する運用データの両方に同じ優先順位を持たせる二重の対策）。T-111自体はSupabaseで直接`assignee='橋口'`に修正済み。次回以降の同様のケースで実際に正しく割り当てられるかは、このセッションからは実メールでの再現確認ができないため、運用の中で見ていただきたい
93. **違反車両の写真読み取り完了時に拡大表示を自動で閉じるようにした（2026-08-06）**: 「写真から読み取る」ボタンを押した後、従来は読み取り結果のメッセージを表示したまま拡大表示（モーダル）が開いたままだったため、反映されたナンバー・車種を確認するには手動で閉じる必要があった。読み取りが正常に完了した時点で自動的に拡大表示を閉じ、背後のカードに反映された値がそのまま見えるように変更（`ReportParkingViolations.jsx`の`ParkingPhotoPreview`内`handleRecognizeClick`）。読み取り自体が失敗（例外）した場合は従来どおりモーダルを開いたままエラーメッセージを表示する（再試行できるように）
94. **日報一覧を自主検査表と同じページ構成にし、休館日をプロジェクト共通情報にした（2026-08-07）**: 利用者からの改造依頼3件に対応。
    - **日報一覧の構成変更**: 前日（経緯93番の前、2026-08-06）に実装した「月ごとのトグル開閉」を撤去し、自主検査表画面（`Inspections.jsx`）と同じ「表示中の月は1つだけ・`‹`/`›`で月移動・その月の1日〜末日を必ず全て表示し、日報の無い日は『未入力』と表示する」構成に置き換えた（`ReportList.jsx`）。`GET /api/reports`は従来どおり全期間を一度に取得し、表示中の月でクライアント側にフィルタする（サーバー側の月フィルタは追加していない）。
    - **休館日をプロジェクト共通情報にした（アーキテクチャ変更）**: 従来、休館日は自主検査表専用のフラグ（`fire_inspections.closed`）だったが、日報一覧からも同じ休館日を扱えるようにするため、**建物にも点検の有無にも紐付かない独立したテーブル`closed_days`（`closed_on` date主キー）に切り出した**（マイグレーション`add_closed_days_shared_table`。既存の休館日マーカー行は1件のみで、移行後に`fire_inspections`から削除・`closed`列も削除済み）。専用API `GET/POST/DELETE /api/report/closed-days`を新設し、日報一覧の「未入力」の日の行右端の「休館日」ボタン、および自主検査表モーダルの休館日スイッチの両方がこのAPIを呼ぶ。POSTは①その日に**既に日報が登録されていれば400で拒否**（休館日と日報は両立しない運用のため）、②自主検査表の記録があれば（休館日は点検データを持たないため）削除してから登録する、という2つのサーバー側ガードを持つ。
    - **自主検査表モーダルの共通化**: 上記に伴い、自主検査表の入力モーダル（旧`Inspections.jsx`内の`InspectionForm`）を`src/components/InspectionForm.jsx`へ切り出し、日報一覧・自主検査表画面の両方から使えるようにした。
    - **「自主検査入力」ショートカット**: 日報一覧のツールバー右上に追加。押すと当日分の`InspectionForm`をこの画面から直接開ける（`/reports/inspections`へ移動しなくてよい）。開く前に当日の既存記録・休館日状態を取得してからモーダルを表示する。owner（読み取り専用ロール）には表示しない。
    - Playwrightで日報一覧の静的プレビュー（記録あり・未入力・休館日・未来日の4状態）を作成し、レイアウト・配色を確認済み。実機・実データでの動作確認はこのセッションからはできていない。設計書4-10・4-12章
95. **94番の直後に修正依頼を受けて再調整（2026-08-07）**: 動作確認いただいた結果を受けた6件の改造。
    - **「自主検査入力」ボタンを日報一覧→日報詳細画面へ移動**: 「該当の日」の入力という性質上、一覧より詳細画面のヘッダの方が自然と判断。表示中の日付（`useParams`の`date`。当日固定ではない）の既存記録・休館日状態を取得してから`InspectionForm`を開く
    - **日報詳細画面のヘッダを再構成**: 従来`justify-content: space-between`で3要素を並べていたため画面幅により日付がホームボタンから離れて見えることがあった。**左（ホーム・前日/翌日・日付）と右（保存状態・自主検査入力・削除）の2グループに分け、右だけ`margin-left:auto`**にして日付を常にホームの右隣に固定した（`.report-detail-head-left`/`.report-head-right`）
    - **日報詳細画面に削除ボタンを追加**: ヘッダ右端に日報1件を丸ごと削除するボタンを追加。バックエンドに`DELETE /api/report?id=…`を新設した（明細・写真・違反車両はDB側のcascadeで消えるが、写真のStorage実体は削除前に控えて個別に消す。`photo-delete`/`parking-delete`と同じ順序）。自主検査入力ボタンとは`.report-head-delete`のmarginで少し間隔を空けている
    - **作業記録を常に時刻順に表示**: 従来は追加順（`sort_order`）のままだったが、`entry_time`昇順（未入力は末尾）で並べ替えて表示するよう変更（`ReportDetail.jsx`の`sortedEntries`。保存順自体＝新規追加の挿入位置は変更していない、表示専用の並び替え）
    - **「作業者・時間」欄に「休館日」ボタンを追加**: 一覧の行タップで誤って（または休館日と知らずに）日報を作成してしまった場合の受け皿。確認を挟んだうえで**この日の日報を削除し、休館日として登録してから一覧へ戻る**（`CloseDayButton`。休館日は日報を持たない日という前提のため）
    - **月見出しのフォントをタイトルと同じ大きさに（`.inspection-month-label` 16px→20px）**。日報一覧・自主検査表で共通のクラスのため1箇所の変更で両方に反映される
    - **日報一覧: 当日を枠の左端の色で強調**: `.report-row.is-today`と同じ緑の左枠を、記録の無い日の行（`.report-day-row`）にも適用し、状態によらず当日が一目で分かるようにした
    - **日報一覧: 上部の「＋」ボタンを廃止し、未入力の行タップで新規作成する方式に変更**: 未入力・未来日でない日の行全体をタップすると、その日の日報を新規作成してそのまま詳細画面を開く（過去日でも作成できるようになった）。行は休館日ボタンを内包するため`role="button"`の`<div>`にし、内側のボタンは`stopPropagation()`で行タップと衝突しないようにした。**ロールバック**: 詳細画面で何も入力せず（作業記録・写真・違反車両のいずれも無いまま）ホームボタンで戻ると、自動作成された空の日報を削除する（`ReportDetail.jsx`の`handleGoHome()`。前日・翌日への移動や、ブラウザの戻る操作では発動しない）
    - Playwrightで日報詳細画面の静的プレビュー（ヘッダの左右配置・休館日ボタン・時刻ソート）と日報一覧（当日の左枠強調・タップ可能行）を確認済み。実機・実データでの確認はこのセッションからはできていない。設計書4-10・4-12章
96. **95番の直後にさらに3件の改造依頼を受けて対応（2026-08-07）**:
    - **当日の左枠をさらに太く**: `.report-row.is-today`/`.report-day-row.is-today`の`border-left`を3px→8px（93番で新設した直後の依頼で、8pxはこのセッションで一度も試していない値だが「大胆に太く」という指示に沿って明確に太くした）
    - **「自主検査入力」ボタンの状態別表示**: この日の自主検査の記録が**未記載のときは「自主点検登録」（`.btn-primary`＝青地・白字）、記載済みのときは「自主点検修正」（`.btn-plain`＝従来の見た目のまま）**に変える。開く前から状態を出し分けられるよう、モーダルを開くタイミングではなく**画面表示時（`date`が変わるたび）に先読みする**方式に変更した（`ReportDetail.jsx`の`loadInspectionStatus()`。保存・削除後にも呼び直してボタン表示を更新する）。**用語について**: 依頼文では終始「自主点検」という表記だったため、このボタンのラベル（登録/修正）はその表記に合わせた。一方、画面タイトルや他のボタン（「自主検査表」等）は元々「自主検査」表記のままで、依頼にも変更の指示が無かったため据え置いている（同一機能で用語が2通りある状態。将来的に統一するなら要検討）
    - **日報一覧の行アイコンに自主点検の実施有無を追加**: 依頼文は「日報詳細の明細行右端のアイコン」という表現だったが、比較対象として挙げられた「違反車両」「添付画像」の2アイコンは元々**日報一覧（`ReportList.jsx`）の各行**（`report-row-icons`）にあるもので、日報詳細画面には行アイコンの仕組み自体が存在しない。文脈上、一覧の行アイコン群を指していると判断し、そちらに3つ目のアイコン（自主点検の実施有無。○にレ点のチェックマーク＝新設の`IconCheckCircle`）を追加した。**もし本来の意図が日報詳細画面側だった場合は、あらためて対象画面を指定して伝えてほしい**。実装内容: (1) 3つのアイコン（違反車両→添付画像→自主点検の順）を**常に固定位置**で表示し、該当しないものは`visibility:hidden`で場所だけ残す（2026-08-05時点は該当するものだけ出し入れしていたため、無いアイコンの分だけ位置がずれていた）。(2) 自主点検アイコンは、実施済みなら緑（`.is-done`）、**当日以前で未実施のときだけ**黄色い丸背景（`.is-pending`。`--reports-header-bg`/`--reports-header-ink`を流用）で目立たせる。未来日で未実施の場合は目立たせない（自主検査表・日報一覧の「休館日」ボタンの未来日制限と同じ考え方）。(3) 3アイコンすべてに`title`属性でホバー時のツールチップ（「違反車両あり」「添付画像あり」「自主点検実施済み」「自主点検未実施」）を付けた。既存の添付画像アイコンのツールチップも依頼文の表記に合わせて「写真あり」→「添付画像あり」に変更。判定用データは月別に`GET /api/report/inspections?month=`を追加取得して構築（`inspectedDates`）
    - Playwrightで左枠の太さ・アイコンの固定位置と黄色バッジ・ボタンの色分けを確認済み。実機・実データでの確認はこのセッションからはできていない
97. **96番の行アイコンの解釈（日報一覧に実装）はOKと確認いただいた。続けてモバイル画面のヘッダー・ツールバーのレイアウト修正（2026-08-07）**: 実機（iPhone）のスクリーンショットを元に2件対応。
    - **共通ヘッダーの2行目**: 従来、狭幅で折り返した2行目には「西川さん＋ハンバーガー」だけが残り、`.dashboard-header`の`justify-content: space-between`は要素が1つしか無いと左端に置くため、ハンバーガーが右端まで寄らず中途半端な位置になっていた。**タスク/日報の切替ボタンをモバイル専用にもう1つ複製し**（`AppHeader.jsx`。`.app-switch-mobile`。768px以下でのみ表示、通常の`.app-switch`は768px以下で非表示にする）、2行目に「切替（左端）」「西川さん＋ハンバーガー（右端）」の2要素を並べることで、space-betweenが自然に両端へ振り分けるようにした。
    - **踏んだ罠（同名クラスとの詳細度の衝突）**: `.app-switch-mobile`要素は表示制御を`.app-switch-mobile`セレクタで書いたが、この要素は共有クラス`.app-switch`も持つため、**無条件の`.app-switch { display:flex; margin-left:... }`（既存の共通スタイル）と常に同じ詳細度で衝突し、ファイル内での定義順によって意図せず上書きされる**（実際に「モバイル幅でも表示されない」「768px超でも表示されたままになる」の両方を順番に踏んだ）。対策として、モバイル専用ボタンの表示制御は`.app-switch.app-switch-mobile`という複合セレクタに統一し、詳細度で確実に勝つようにした。**教訓**: 同じ要素に複数のクラスを持たせて片方だけを狭い条件で上書きしたい場合、単純なクラスセレクタ同士は詳細度が同じでファイルの定義順に左右されるため、意図した側が常に勝つよう複合セレクタ（またはそれ以上の詳細度）にする
    - **日報一覧のツールバーボタン**: 自主検査表・違反車両・歯車のボタン群が2行目に折り返ったとき、同じ理由（space-betweenは単独要素を左端に置く）で左寄りになっていたため、`.reports-toolbar-actions { margin-left: auto; }`（768px以下）で右端に寄せた。こちらは複合セレクタの問題は無い（`.reports-toolbar-actions`は他の無条件ルールと衝突しないため）
    - Playwrightで390px（実機相当）・700px・800px・1100px（デスクトップ）の各幅で表示・位置・デスクトップの見た目が変わっていないことを確認済み
98. **97番デプロイ後、日報ツールバーの右寄せは効いたが共通ヘッダーの2行目は変化なしとの報告（2026-08-07。100・101番で解消済み）**: `AppHeader.jsx`・CSSを再度精読し、Playwrightで実データと同じマークアップ（実際のタイトル文字列・バージョン表記込み）を使って390px/700px/800px/1100pxで再検証したが、コード上は意図通り（2行目が「切替＝左端」「ユーザー名＋ハンバーガー＝右端」に分かれる）にしか見えず、原因を特定できなかった。当時の実装はflex-wrapの自然な折り返しに依存しており、折り返し位置が実データの文字幅次第で変わりうる構造だったこと自体が実機で再現しなかった原因だった可能性がある（→100番でgrid-template-areasによる確定的なレイアウトに置き換え、101番で実機確認済み）
99. **モバイル（iPhone・ホーム画面アプリ）で自主検査表PDFを閉じると画面が真っ白になる不具合を修正（2026-08-07）**: `jsPDF`の`pdf.save()`は内部で`<a download>`をクリックさせて保存するが、**iOS Safari（特にホーム画面追加のstandalone表示）は`download`属性を無視し、blob URLへそのままナビゲートしてPDFを表示する**。standalone表示にはタブの概念が無く単一のWebViewしか無いため、PDFビューアの「×」で戻ろうとしても復帰先が無く画面が真っ白になっていた（プロジェクトスキル`print-and-pdf-download`のGotcha 1＝`window.print()`がstandaloneで無反応、と同根の問題）。対策として、**Web Share API（`navigator.share`にファイルを渡す）が使える環境ではそちらを使い、ページ遷移を一切発生させないようにした**（`Inspections.jsx`の`handleDownloadPdf`）。`navigator.canShare({files:[file]})`による機能検出で分岐しており、UAスニッフィングはしていない（対応していないブラウザ＝主にデスクトップChrome/Firefoxは、これまで動作確認済みの`pdf.save()`のまま・無変更）。共有シートをユーザーが閉じただけ（`AbortError`）なら何もせず、それ以外の失敗時のみ`pdf.save()`にフォールバックする。**このスキルにGotcha 8として詳細を追記した**（`.claude/skills/print-and-pdf-download/SKILL.md`）。実機での再確認はこのセッションからはできていない
100. **共通ヘッダーのモバイル整列をgrid-template-areasで確定的にし、自主検査表PDFを共有シート自動起動ではなくアプリ内プレビュー方式に変更（2026-08-07。98・99番の続き）**:
    - **共通ヘッダー**: 98番の実機報告（「日報ツールバー側は直ったのに共通ヘッダー側だけ変化なし」）を受けてユーザーから改めて仕様の要望があった：「1行目はタイトルのみ、2行目にタスク/日報切替を左端、ハンバーガーを右端」。97〜98番の実装はflex-wrapの自然な折り返しに依存しており、折り返し位置が実際のタイトル文字幅・端末のフォント設定次第で変わりうる構造だった（これが実機で再現しなかった実質的な原因だった可能性がある）。`Dashboard.css`の768px以下のブレークポイントを`display:flex + flex-wrap`から**`display:grid; grid-template-areas: 'title title' / 'switch menu'`**へ書き換え、`.dashboard-header-left`＝title、`.app-switch-mobile`＝switch（`justify-self:start`）、`.dashboard-header-right`＝menu（`justify-self:end`）に明示的に割り当てた。owner（タスク/日報切替が無いロール）でもswitchの領域が単に空になるだけで崩れないことを確認済み。`npx vite`実サーバ+Playwrightで390/700/800/1100px・staff/ownerの両ロールで再検証し、意図通りの配置になることを確認した
    - **自主検査表PDF**: 99番のWeb Share API方式について「iPhoneで押すと共有メニューが自動で出てしまう。スキル提供元のアプリのように、共有メニューを出さずプレビュー表示され×で元画面に戻れるようにしてほしい」との要望。既存の添付ファイルプレビュー機構（`worker/index.js`の`handleAttachmentPreviewToken`/`handleDownloadAttachment`、`src/components/AttachmentPreview.jsx`）と同じ「短時間有効な署名トークン＋実URLへの`<iframe>`ナビゲーション」方式（実機で動作確認済みのパターン。`multi-env-attachment-preview`スキル参照。SafariはblobのPDFを`<iframe>`に描画できないため、blobではなく実URLにする必要がある）を自主検査表PDFにも適用した。生成したPDF本体を`POST /api/report/inspection-pdf-preview`でSupabase Storage（`report-photos`バケット、ユーザーごとに固定キーでupsert＝溜め込まない）に一時保存→短時間（180秒）トークンを発行→`AttachmentPreview`をアプリ内モーダルとして表示。共有シートは自動起動せず、モーダル内の「共有 / 保存」ボタンを明示的に押したときだけ`navigator.share`（不可なら通常ダウンロード）を実行する。`AttachmentPreview`に`headerAction`propを追加（既存の添付ファイル用途は無変更）。Playwrightで（`/api/report/*`をモックして）PDF生成→アプリ内プレビュー表示→iframeのURL形式確認→×での正常クローズまで一通り動作することを確認済み。**実機（iOS Safari standalone）での最終確認はこのセッションからはできていない**
101. **100番のデプロイ後、共通ヘッダーのgrid整列・自主検査表PDFのアプリ内プレビューとも実機で問題なしと確認済み（2026-08-07）**: ユーザーから「OKです」との報告。98番で未解決としていた「共通ヘッダー側だけ実機で反映されない」問題は解消し、両方とも意図通り動作している。プロジェクトスキル`print-and-pdf-download`のGotcha 8を「Web Share APIのみで自動共有」から「アプリ内`<iframe>`プレビュー＋明示操作時のみ共有」の最終形に書き直し、`multi-env-attachment-preview`スキルにも「サーバー保存済みファイルだけでなく、クライアント生成ファイルのアップロード→トークン発行→プレビューにも同じ型が応用できる」旨のセクションを追記した（自主検査表PDFの参照実装へのポインタ付き）
102. **日報一覧にカレンダー型の表示を追加（2026-08-07。PC/iPad専用）**: 従来のリスト型に加え、横軸が日曜〜土曜の7列のマス目で1か月を見渡せるカレンダー型を追加し、ツールバーのボタンで切り替えられるようにした（設計書4-10参照）。マス目の中身はリスト型と原則同じ（日付・本日バッジ・作業者・作業記録の抜粋・アイコン3種・休館日）で、判定ロジック（`dayState()`）とアイコン・休館日ボタンの描画は両表示で共用しているため、片方だけ挙動がずれることが無い。**スマートフォン幅（768px未満）では1列が狭すぎて実用にならないため、切替ボタン自体を出さず常にリスト型にする**（`window.matchMedia`で判定。CSSで隠すだけだと狭い幅でもカレンダーが描画されてしまう。`view` stateは保持するのでiPadの回転では選択が失われない）。カレンダー型のときだけ`.reports-container`の`max-width:900px`を外して画面幅いっぱいに広げる。**踏んだ点**: アイコン3種をリスト型と同じ大きさのまま置くと、iPad縦（1列≒100px）でマス目から溢れて3つ目が欠けたため、カレンダー型では20px・間隔2pxに縮小し、1024px以下ではセルの余白・文字サイズも詰めた。Playwrightで1440/1024/768/390pxの表示と、記録ありセル→詳細遷移／未入力セル→新規作成＋遷移／休館日ボタンが`stopPropagation`でセルのクリックを誤発火しないこと／幅を狭めるとリストへ退避し広げると戻ること／ownerでは休館日ボタンが出ず記録ありセルのみクリック可能なこと、を確認済み。**1マスに出す作業記録の行数（`CALENDAR_PREVIEW_LINES`。暫定3行）は画面を見ながら調整する予定**（ユーザーからその旨の申し送りあり。→103番で「全件表示」に決着）
103. **作業記録を全件表示にし、日報詳細を一覧の上のモーダルに変更（2026-08-07。102番の続き）**:
    - **全件表示**: 102番で保留していた「1マス／1行に出す作業記録の分量」について、**件数で打ち切らず枠の高さを伸縮させて全件出す**方針に決定（リスト型・カレンダー型とも）。`PREVIEW_LINES`／`CALENDAR_PREVIEW_LINES`と「ほか N 件」の表示を廃止した。カレンダー型ではその週の行だけが高くなり、他の週は`min-height`のまま。**併せて一覧の並び順を詳細画面と揃えた**: `GET /api/reports`は`sort_order`順で返すため、全件出すと詳細（時刻順）と並びが食い違って見えてしまう。共通の`sortEntriesByTime()`（`src/lib/reports.js`）に切り出し、詳細・一覧の両方から使うようにした
    - **詳細をモーダル化**: 日報詳細を別画面から**一覧の上に重ねるモーダル**に変更し、ホームボタンと前日/翌日の移動ボタンを廃止して右上の「×」だけで閉じるようにした（背景クリック・Escapeでも閉じる）。**URL `/reports/:date` は残したまま、そのURLでも`ReportList`を描画して`:date`があるときだけモーダルを重ねる方式**にしたので、違反車両一覧・タスク側の「本日の日報」などからのリンクとブラウザの戻るボタンが従来どおり動く。閉じたら`/reports`へ戻して一覧を読み直す（モーダル内での編集・削除・休館日指定を反映するため）。副次的に、一覧の月・表示形式（リスト/カレンダー）がモーダルの裏に保持されるので、閉じると元の見え方にそのまま戻る
    - **踏んだ点（入れ子のモーダル）**: 自主点検の入力モーダルを詳細モーダルのオーバーレイの内側に置くと、自主点検側の背景クリックが詳細側にも伝播して両方閉じてしまうため、**オーバーレイの外側**に描画している。Escapeも`stopPropagation`では同じ`window`の別リスナを止められないため、詳細側は`inspectionOpenRef`を見て自主点検が開いている間は早期returnする（`TaskDetail`の`previewOpenRef`と同じ方式）。**空の日報のロールバック**（一覧タップで自動作成された日報を、何も入力しないまま離れたら削除する）は従来ホームボタンに付いていたので、「×で閉じる」側へ移した
    - Playwrightで、8件の日報が一覧・カレンダー・詳細のいずれでも全件・時刻順で出ること／カレンダーの週の行が伸びること／モーダルが一覧の上に出てホーム・前日翌日ボタンが無く×があること／×・Escape・背景クリックで閉じてURLが`/reports`に戻ること／URL直接アクセスでもモーダルが開くこと／未入力タップで作成してモーダルが開くこと／空のまま閉じるとDELETEが飛ぶこと／自主点検モーダルが上に出てEscapeでそれだけ閉じること／カレンダー型から開いて閉じてもカレンダー型のままであること／iPhone・iPad縦で横スクロールが出ないこと、を確認済み
104. **カレンダー未入力日の新規作成を再確認、自主検査PDFボタンへの変更、表示選択の永続化（2026-08-07。103番へのフィードバック）**:
    - **カレンダー型の過去未入力日クリック**: 「リスト表示と同様に本日以前の未入力の日をクリックしたら詳細（新規レコード）を開いてほしい」との依頼を受けて確認したところ、**コードは102番の時点から既にこの通り動作していた**（`renderCalendar()`の`onOpen`は記録が無く`clickable`なら`handleCreateAndOpen`を呼ぶ）。マウスクリック・タッチタップ・複数の日付・本日そのもの、いずれもPlaywrightで再現できず、コード変更はしていない。実機での見え方の問題（Service Workerのキャッシュ等）だった可能性があるため、改めてお試しいただき、直っていなければ現象を詳しく伺いたい
    - **「自主検査表」ボタン→「自主検査PDF」ボタンに変更**: 日報一覧（リスト型・カレンダー型で共通のツールバー）の「自主検査表」ボタンは、押すと自主検査表の一覧画面（`/reports/inspections`）へ遷移するだけだったが、**その場でPDFを作成してアプリ内プレビュー表示する**ボタンに変更した（アイコンも自主検査表画面のPDFボタンと同じ`IconDownload`に統一。ラベルは「自主検査PDF」）。これにより一覧画面への通常の遷移導線は無くなったが、**画面自体は依頼により削除せず残している**（様子見）。PDF生成（html2canvas＋jsPDFでの撮影・アプリ内プレビュー・共有ボタン）は元々`Inspections.jsx`に直接書かれていたが、`src/hooks/useInspectionPdfExport.jsx`という汎用フックに切り出し、自主検査表画面・日報一覧の両方で使うようにした。呼び出し元が既に読み込んでいるデータには依存させず、ボタンが押された時点でフック自身が対象月のデータを取得する設計にしたため、日報一覧の通常表示（PDFを使わないとき）は重くならない。Playwrightで、リスト型・カレンダー型のどちらからもPDFプレビューが開くこと、自主検査表画面でも従来通り動くこと（リファクタによる退行が無いこと）を確認済み
    - **リスト/カレンダーの表示選択が画面遷移で消える不具合を修正**: 「違反車両画面からホームボタンで日報に戻るとき、カレンダーかリストか元の状態のままにしてほしい」との依頼。`view`はReact stateのみで持っていたため、違反車両一覧・自主検査表画面などのホームボタンで`/reports`に戻ると`ReportList`が作り直されて選択が失われ、常にリスト型に戻ってしまっていた。`sessionStorage`（キー`reports_view`）に選択を退避し、初期化時に読み直すよう修正。違反車両画面に限らず、`/reports`へ戻るホームボタンを持つどの画面からでも選択が保持される。Playwrightで、カレンダーに切り替え→違反車両画面→ホームで戻る、を経てもカレンダー型のままであることを確認済み
105. **104番の3点とも実機で確認OK（2026-08-08）**: 「再確認すると①は正しく動作しました。他もOKです。」との報告。カレンダー型の過去未入力日クリック（コード変更なし。実機の見え方の問題だった可能性が高いが再現条件は不明のまま）・「自主検査PDF」ボタンでのアプリ内プレビュー・リスト/カレンダーの表示選択の永続化、いずれも実機で問題なし
106. **「自主検査PDF」ボタンのキャプションを「自主検査」に短縮し、作業記録の全文検索を追加（2026-08-08）**:
    - **ボタンのキャプション短縮**: 104番で「自主検査表」→「自主検査PDF」に変更したボタンを、依頼により「自主検査」に短縮した（アイコン・挙動は変更なし）
    - **作業記録の検索**: ツールバーの「自主検査」ボタンの左に虫眼鏡アイコン（`IconSearch`。新規追加）を配置し、押すと検索欄（`.reports-search-bar`）が開閉する。検索対象は依頼どおり**作業記録のテキスト内容（`report_entries.content`）のみ**（担当者名・日付等は対象外）。1文字でも入力すると、通常のリスト型／カレンダー型の代わりに検索結果（`renderSearchResults()`）を表示する
    - **全期間対象**: 「日報全般の検索」という依頼のため、**表示中の月に限らず一覧が既に保持している全期間分（`GET /api/reports`は元々全期間・上限400件を一度に取得している）から探す**。追加のAPI呼び出しは無く、クライアント側の`Array.filter`のみ（新規のエンドポイントは作っていない）。ヒットした日報を日付の新しい順に、一致した明細だけを`<mark>`でハイライトして一覧型のカードで表示する。カレンダー型で検索した場合も、結果表示中だけは900px幅のリスト型レイアウトに戻す（`is-calendar`クラスを外す）。ヒット無しのときは「（検索語）に一致する作業記録は見つかりませんでした。」と表示
    - **踏んだ点**: `<input type="search">` にはChromium等のブラウザ標準の×（クリアボタン）が自動で付くため、独自に用意した×ボタン（`.reports-search-clear`）と二重表示になった。`::-webkit-search-cancel-button { display: none; }`で標準側を消して解消
    - Playwrightで、キャプションが「自主検査」になっていること／検索欄の開閉／異なる月をまたいだ検索結果とハイライト／該当なしメッセージ／検索を閉じると元の表示に戻ること／カレンダー型から検索してもリスト幅になり結果クリックで詳細モーダルが開くこと／モバイル幅でも表示崩れが無いこと、を確認済み
107. **日報に「残留塩素等検査」の入力画面と帳票PDF出力を追加（2026-08-10。Phase 5 の残留塩素分）**: 現行アプリ（FileMaker）の4画面（TOP・検査一覧・記録・帳票）のスクリーンショットを参考に、BKB・小泉本社などで週1回行う残留塩素濃度の測定記録と、年単位・建物別の「残留塩素等検査実施記録表」PDF出力を実装した（設計書4-14、`docs/daily-report-plan.md` Phase 5）。
    - **画面（`/reports/chlorine`）**: 現行アプリのTOP・一覧・帳票出力を1画面にまとめた。日報一覧のツールバーに「残留塩素」ボタン（水滴アイコン`IconDroplet`）を追加して遷移する。一覧は測定日ごとの見出しの下に 施設名・測定時刻・測定値・測定場所・検査者 を並べ、**行タップで入力モーダル**（自主検査表と同じく追加と変更を区別しないUI）。基準値（遊離残留塩素 0.1mg/L）未満の測定値は赤字、色/濁り/臭気/味にNGがあればバッジを出す
    - **入力モーダル（`ChlorineForm.jsx`）**: 現行アプリの入力画面の並びに合わせ、測定施設 → 測定場所・検査者 → 測定写真 → 測定日時 → 残留塩素濃度 → 色/濁り/臭気/味のOK・NG → 備考。OK/NGは同じボタンをもう一度押すと未選択に戻せる（`true`=OK / `false`=NG / `null`=未選択の3値。未選択は帳票でも空欄にして記入漏れが分かるようにした）。濃度が基準値未満のときはその場で警告を出す
    - **測定写真（検査薬の色変化）**: `report_photos` に `category='chlorine'` ＋新設の `chlorine_id` で紐付ける（違反車両の`parking_id`と同じ扱い）。**新規登録では「記録する」を押して初めて検査レコードを作り、選んでおいた写真をそのあとアップロードする**方式にした（先にレコードを作る方式だと、キャンセルしたときに空のレコード・写真・日報が残ってしまうため）
    - **日報との紐付け**: 一覧は日を跨るため`chlorine_tests`は`daily_reports`と独立した行として持つが、写真が日報に属する設計（`report_photos.report_id`はNOT NULL）のため、**測定日（JST）の日報に紐付け、その日の日報が無ければAPI側で作成する**（測定はその日の作業実績のため）。測定日を別の日に変更した場合は紐づく写真の`report_id`も付け替える。日報一覧の行アイコンに4つ目（水滴＝その日に測定あり）を追加し、測定だけがある日に「記録なし」の日報が並んでも理由が分かるようにした（`GET /api/reports`の`has_chlorine`）
    - **帳票PDF**: 自主検査表PDFと同じ方式（画面外に組んだA4縦のシートを`html2canvas`で撮り`jsPDF`で1枚＝1ページ、短時間トークンでアプリ内プレビュー）。年間52件前後は1枚に収まらないため**38行ごとに改ページ**し、2ページ目以降にも見出しと表ヘッダを繰り返す。プレビュー用APIは自主検査表用の`/api/report/inspection-pdf-preview`をそのまま使う（保存内容はPDF本体だけで種類を問わないため、フロントの関数名だけ`getReportPdfPreviewUrl`に改名）
    - **測定施設**: `BKB` / `小泉本社` の2つ。現行アプリのTOP画面には「スイングビル」の入力ボタンもあったが、実際に測定するのはこの2施設のみと確認いただいたため対象外にした（2026-08-10）
    - **帳票の文言**: 現行帳票の副題が「水道水室基準：優里残留塩素濃度として 0.1mg/L以上」と読めるが、これはFileMaker上の変換ミスと判断し、**「水道水質基準：遊離残留塩素濃度として 0.1mg/L以上」**（法令上の表記）に訂正した（2026-08-10にユーザー確認済み）
    - **DB**: マイグレーション`add_chlorine_tests_phase5`（`chlorine_tests`の新設と`report_photos.chlorine_id`の追加）。他テーブルと同様に`anon`/`authenticated`の権限は無い状態を`information_schema`で確認済み
    - Playwrightで、①帳票PDFの実生成（52件＝2ページ・A4縦595.28×841.89pt・約1.2MB・`pdf-capture-mode`の後始末までを含む）、②生成された各ページの見た目が現行帳票と同等であること、③一覧画面・入力モーダルのPC/iPhone幅での表示（横スクロールが出ないこと）、を確認済み。**実機・実データでの確認は未実施**
108. **107番の実機フィードバックを受けて6件の修正依頼に対応（2026-08-10）**:
    - **残留塩素等検査一覧の絞り込み簡素化**: 「測定施設（一覧）」の絞り込みを廃止し、一覧は常に全施設をまとめて表示するようにした。「帳票の出力」の見出しラベルも省略し、出力ボタンを`IconDownload`のみのアイコンボタン（`.icon-btn-download`）にした。対象年・帳票の出力対象施設・出力ボタンを1行にまとめ、iPhone幅（375px）でも折り返さないことを確認（`Chlorine.jsx`）
    - **残留塩素の入力欄を改良**: 測定施設をドロップダウンから**BKB／小泉本社の択一ボタン**（`.chlorine-building-toggle`）に変更。測定場所は、新規登録時に**その施設で最後に記録した場所名**を自動取得して既定表示する（`GET /api/report/chlorine?building=`で最新1件を引く。ユーザーが一度でも手で書き換えたら以後は上書きしない）。残留塩素濃度は自由入力の数値欄に加え、よく使う値（0.05〜0.50）を選べる小さなドロップダウンを横に並べた（選択すると数値欄に反映され、ドロップダウン自体は選択直後に空へ戻る。定型文ドロップダウンと同じ操作感）
    - **日報詳細に「残留塩素」ボタンを追加**: 自主点検ボタンと同じ配置・考え方で、その日の残留塩素記録の有無を見て「残留塩素登録」（青地）／「残留塩素修正」（控えめ）を出し分ける。`GET /api/report/chlorine`に`report_id`絞り込みを追加して判定に使う。複数施設を同日に記録した場合、この画面から編集できるのは最新の1件のみ（他は残留塩素等検査画面から）。新規登録時、測定日時の既定値が「今」のままだと過去日の日報を開いて記録したのに別日（今日）の記録になってしまうため、`ChlorineForm`に`defaultDate`を追加し**表示中の日付＋現在時刻**を既定値にした
    - **日報一覧のアイコンを2段表示に変更**: 4種（添付写真・自主点検・違反車両・残留塩素）を1段に並べると窮屈だったため、**上段＝添付写真・自主点検／下段＝違反車両・残留塩素**の2段（`renderIconsRow1`/`renderIconsRow2`。旧`renderIcons`を分割）にした。リスト型は右端に縦積み（`.report-row-icons-stack`）、カレンダー型は上段を日付と同じ行、**下段を担当者名と同じ行**（`.report-calendar-workers-row`）に配置。検索結果でも同じ2段表示を使う
    - **日報ツールバーの歯車ボタンをハンバーガーメニューへ移動**: 「定型文の設定」への歯車アイコンボタンを日報一覧のツールバーから削除し、ハンバーガーメニューに「作業定型文の設定」として追加（`AppHeader.jsx`。オーナーには出さない）。あわせて、虫眼鏡・自主検査・違反車両・残留塩素の4ボタンがiPhone幅（375px）で1行に収まるよう、**iPhone幅では文字ラベルを隠しアイコンのみの40×40正方形ボタン**にした（`.btn-plain-label`をCSSで`display:none`。ラベルは`title`属性で引き続き参照できる。デスクトップ幅では従来どおり文字付き）。歯車移動だけでは幅が足りず（実測で container 341px に対し必要幅 382px）、アイコン化まで行って収めた
    - **違反車両一覧に「＋」ボタンを追加**: ヘッダー右端に`.icon-btn-add`（既存の「+」ボタン標準）を追加。押すと**本日の日報**を取得/作成し（`createReport`は冪等）、日報詳細に埋め込んでいるのと同じ`ReportParkingViolations`コンポーネントをモーダルで開く。写真撮影→レコード自動作成→ナンバー等入力→AI読み取り、という既存の一連の流れをそのまま再利用でき、実装を重複させていない。閉じると一覧を読み直して今登録した分を反映する。日を跨る画面のため、他日分の追加は従来どおり日報詳細から行う（オーナーには「＋」を出さない）
    - Playwrightで、①iPhone幅（375px）で日報一覧のツールバー4ボタンが1行に収まること・横スクロールが出ないこと、②残留塩素一覧の絞り込み簡素化後のレイアウト、③入力モーダルの施設トグル・場所の自動反映・濃度ドロップダウン、④カレンダー型で下段アイコンが担当者名と同じ行に来ること、⑤違反車両一覧の「＋」からモーダルが開き既存の記録・追加導線が表示されること、を確認済み。**実機・実データでの確認は未実施**
109. **108番の実機フィードバックを受けて5件の修正依頼に対応（2026-08-10）**:
    - **日報詳細ヘッダーのiPhone幅はみ出しを修正**: 「自主点検登録/修正」「残留塩素登録/修正」ボタンからアイコンを外し、専用クラス`.report-head-btn`（`.report-head-right`との組み合わせで詳細度を確保し、共通ボタン標準`.btn-primary`/`.btn-plain`より確実に上書きされるようにした）でパディング・フォントサイズを詰めた。あわせて`.report-head-right`に`flex-wrap: wrap; justify-content: flex-end;`を付け、それでも幅が足りない場合は折り返して×・削除ボタンが画面外へ出ないようにする安全策も追加（`ReportDetail.jsx`）。**色について**: 自主点検・残留塩素の両ボタンは元々`dateInspection`/`dateChlorine`の有無で`btn-primary`（未記載・青地）/`btn-plain`（記載済み・控えめ）を切り替える**全く同じ分岐ロジック**を使っており、コード上の色の相違は無かった。ユーザーが見ていた画面は「自主点検は記載済み・残留塩素は未記載」等、日によって記録の有無が異なる状態を指していた可能性が高い（意図した仕様）。念のためクラス定義を再確認し、意図しない上書きが無いことも確認済み
    - **PDF作成中のブロッキングオーバーレイを追加**: 「↓」ボタンを押してからPDFの生成・アップロードが終わるまで数秒かかるが、ボタン自体の`disabled`だけでは他の操作（画面遷移・別のPDFボタン等）を防げず「反応が無い」ように感じられていた。新規`PdfBusyOverlay.jsx`（スピナー＋「PDFを作成しています…」の全画面オーバーレイ、z-index:200）を追加し、`useInspectionPdfExport`/`useChlorinePdfExport`の両フックが`busyOverlay`を返すようにして、自主検査表・残留塩素等検査のPDF出力どちらも生成中は他の操作を受け付けないようにした
    - **PDFプレビューの保存キーを種類ごとに分離（実質的なバグ修正）**: 上記オーバーレイの調査中に判明。自主検査表PDF・残留塩素等検査PDFのプレビューは同じ`/api/report/inspection-pdf-preview`エンドポイントを共有しており、保存先もユーザーごとに単一の固定キー（`inspection-pdf-preview/${userId}.pdf`）だった。オーバーレイが無かった旧UIでは、片方のPDF生成（数秒かかる非同期処理）が終わる前に別画面へ移動してもう片方のPDFを生成することができてしまい、**後から書き込みが完了した方の内容で上書きされる**競合が起き得た（「残留塩素の帳票を開いたのに自主点検の表が出る」という報告と一致）。`POST /api/report/inspection-pdf-preview`に`kind=inspection|chlorine`のクエリを必須化し、保存キーを`inspection-pdf-preview/${kind}/${userId}.pdf`という種類ごとに分けることで、二つが物理的に衝突しないようにした（`worker/lib/reports.js`の`pdfPreviewKey`・`VALID_PDF_KINDS`、`src/lib/reports.js`の`getReportPdfPreviewUrl(pdfBlob, filename, kind)`）
    - **日報一覧の「自主検査」PDFボタンを右端へ移動**: ツールバーの並びを [表示切替][虫眼鏡][違反車両][残留塩素][自主検査↓] に変更（`ReportList.jsx`）
    - **残留塩素画面の「対象年」ラベルを「表示対象年」に変更**（`Chlorine.jsx`）。「測定施設」は元々一覧の絞り込みには使っておらず帳票の出力対象専用（108番で確認済み）のため、ラベル自体は変更していない
    - **違反車両カードの背景色を濃くして区切りを明確化**: `.parking-card`（日報詳細・クイック登録モーダルの1件分の枠）・`.parking-list-row`（違反車両一覧の1行）とも、背景を`var(--bg-surface)`（白）から`#e8ebef`（はっきりしたグレー）に、枠線も`var(--border)`から`#c7ccd4`に変更した。枠内の入力欄・テキストエリアは元々白背景のままのため、枠の濃いグレーとのコントラストで項目自体も見やすくなった
    - Playwrightで、①iPhone幅（375px）で日報詳細ヘッダーの×・削除ボタンが画面内に収まること（1行に収まらない場合は折り返して2行になり、それでもはみ出さないこと）、②PDF作成中に全画面オーバーレイが表示され背後のボタンを受け付けないこと、③日報一覧の自主検査ボタンが右端にあること、④残留塩素画面のラベル表示、⑤違反車両カード・行の背景色が明確に区別できること、を確認済み。**実機・実データでの確認は未実施**
110. **109番を実機で確認いただき「OKです」と回答（2026-08-10）**: 日報詳細ヘッダーのはみ出し・PDF作成中の無反応感・残留塩素の帳票取り違え（保存キー競合）・自主検査ボタンの位置・対象年ラベル・違反車両カードの区切り、いずれも解消を確認済み。下記「残タスク・改善候補」の該当項目を解消済みとして整理した。**なお、残留塩素等検査の帳票PDFが実際に小泉産業様へ提出できる体裁か、検査薬の色変化が写真（長辺720px）で判別できるかは、この回答時点でまだ個別に言及が無く未確認のまま**（引き続き残タスクに残す）
111. **UI/UX標準化（2026-08-11）**: 「これまで画面ごとに個別指示してきたフォント・色を整理し、今後の新画面を個別指示なしに統一感のあるUIで作れるようにしたい」との依頼への対応。**トークン（`src/index.css`）・共通部品（`src/styles/ui.css`）・運用ルール（`docs/ui-standard.md`）の3点で「標準」を構成する**形にまとめた。
    - **色の役割を2軸に確定**: 画面を分かりにくくしていた最大の原因は、グリーンとブルーが両方「押せそうに」見えることだった。**ブランドgreen＝「いま自分がどこにいるか／何が選ばれているか」（ヘッダー帯・選択中のタブ・本日マーカー）、アクションblue＝「押すと何かが起きる」（主要ボタン・リンク・フォーカスリング）**と役割を切り分け、この境界を標準の第一原則に据えた。赤も `#dc2626` と `#c81021` の2種類が混在していたのを1色に統一した
    - **トークンの整備**: 色・文字サイズ（8段階）・余白（4pxベース）・角丸・影・コントロール高さ・ページ幅・重なり順（z-index）を `index.css` に集約。**CSSに生値を書かない**を原則にし、実際に残っていた生値（`#fdf6cf` `#1f2937` `#92400e` 等）もトークン化した（`--status-progress-surface` / `--surface-inverse` を新設）
    - **共通部品の整備**: ページ骨格（`.ui-page` / `.ui-container` / `.ui-toolbar` / `.ui-page-title`）・ボタン3種・セグメント切替・入力欄・カード・表・バッジ・モーダル・空状態を `ui.css` に用意。**新画面はこれをコピーするだけで余白・幅・タイトルの大きさ・ボタン高さが他画面と揃う**
    - **重複の解消**: 同じ役割のクラスが3つ（`.ui-page` / `.dashboard-page` / `.reports-page`）あったのを `.ui-page` に統一（`.reports-page` は `.ui-page` と完全に同一定義だった）。入力モーダルの骨格も `.inspection-overlay` / `.inspection-modal` という日報専用の名前で二重に持っていたため `.ui-overlay` / `.ui-modal` へ統合し、自主点検・残留塩素・違反車両クイック登録の3モーダルを標準部品で組み直した（縦積みフォーム用に `.ui-modal-body.is-stacked` を新設）
    - **二重管理の解消**: iOS Safari のフォーカス時ズーム対策（入力欄16px以上）が6ファイルに散らばっていたのを `ui.css` の1箇所に集約。あわせて、`input[type='text']` のような type 列挙だと **type属性を書き忘れた入力が静かに漏れる**ため、素の `input, select, textarea` を対象にして取りこぼしが起きない形にした
    - **掃除**: CSS定義が存在しないのにJSXから参照されていたクラス（`.sort-toggle` `.report-view-switch` `.inspections-container` `.archive-table` `.logs-message` `.task-detail-attachment-icon`）を全て除去し、**未定義クラス0件**の状態にした。うち3件は `ui-*` への置き換え時に残った名前、3件は以前からの残骸
    - **踏んだ点（調査の教訓）**: 当初「CSS定義が消えているのに参照が残っている＝画面が壊れている」と判断しかけたが、実際は `class="ui-segmented sort-toggle"` のように**新クラスが効いていて古い名前が併記されているだけ**で実害は無かった。CSSの静的解析だけで壊れていると結論づけず、必ず実際に描画して確かめること
    - Playwrightで7画面（日報一覧・残留塩素・違反車両・自主検査表・カンバン・処理ログ・従量課金）をPC(1280px)/iPhone(375px)幅で描画し、**横スクロールなし・JSエラーなし**を確認。自主点検・残留塩素の入力モーダルも実際に開いて表示崩れが無いことを確認済み。**実機・実データでの確認は未実施**

112. **モーダルの見出しが画面上端の外へ隠れる不具合の修正（2026-08-11）**: 実機（iPhone）で「日報一覧から詳細を開くと、詳細の上部が画面の上に隠れて表示され、下にスワイプすると出てくる」との報告への対応。
    - **原因**: モーダルの高さを `max-height: calc(100dvh - 余白 - セーフエリア)` と**画面の高さから逆算**していたこと。`vh` / `dvh` / `lvh` は iOS では `position: fixed` 要素の実際の枠と一致しないことがあり、計算値が枠より大きくなるとモーダルが枠からはみ出す。オーバーレイ側は `overflow-y: auto`（はみ出したときの保険）なので、はみ出した分だけスクロール可能になり、**見出しが上端の外に押し出されて、下にスワイプしないと出てこない**状態になっていた。日報詳細（`.report-detail-modal`）はさらに `100dvh` の一行しか無く、`dvh` 非対応環境では `max-height` 自体が無効になる状態でもあった
    - **対処**: 高さの基準を**画面ではなくオーバーレイの内側**に変えた（`max-height: 100%`）。オーバーレイの余白にセーフエリアが入っているため、ノッチ・ホームインジケータも自動で避けられる。**枠と一致することが構造的に保証される**ので、この症状は起こり得なくなる。同じ書き方をしていたタスク詳細（`.task-detail-modal`。`90vh` / `90dvh`）も同時に直した
    - **あわせて**: 日報詳細を共通部品（`.ui-overlay.is-top` / `.ui-modal` / `.ui-modal-head` / `.ui-modal-body`）へ統合し、独自定義していた骨格CSSを削除。モーダルを開いている間に裏のページが動かないよう `useBodyScrollLock()`（`src/lib/`）を新設して日報詳細・自主点検・残留塩素へ適用し、既に同じことを個別に書いていたタスク詳細・タスク登録もこのフックへ寄せた（**入れ子のモーダルでもロック数を数える**ので、内側を閉じても外側のロックは外れない）。オーバーレイには `overscroll-behavior: contain` を付け、モーダル内のスクロールが裏の一覧へ伝わらないようにした
    - **標準への反映**: `docs/ui-standard.md` に「モーダルの高さを `vh` / `dvh` で計算しない」「`useBodyScrollLock()` を呼ぶ」を**禁止事項とチェックリストの両方**に追記した
    - Playwrightで日報詳細・自主点検・残留塩素・タスク詳細の4モーダルを iPhone(390px)/PC(1280px) で開き、**見出しが常に画面内にある・オーバーレイがスクロール状態にならない・横スクロールなし・JSエラーなし**、および入れ子を閉じても外側のロックが残ることを確認。**この検証はChromiumによるエミュレーションで、実機のWebKit/iOS Safariでの確認ではない**
    - **訂正（2026-08-11）**: 直後のユーザー返答（「OKです。設計書・引き継ぎ書への反映がまだの場合はお願いします」）を「実機で再テストしてOKだった」と記録したが、これは早合点。文面は**ドキュメント反映の依頼**であり、実機での再テストが行われたとは限らない。**実機での確認は依然として未了のまま**として扱う

113. **カンバン・アーカイブのヘッダー固定化（PR #149）が原因の表示崩れを修正（2026-08-11）**: 「iPhoneでタスクのカンバンを見るとステータスの表示位置がおかしい（見出しが列の下の方にずれて表示される）」との実機報告への対応。
    - **原因**: `overflow-x: auto` を持つ要素は、CSSの仕様上 `overflow-y` も自動的に `visible` から `auto` へ変わる（`overflow-y: visible` を明示しても上書きできない）。カンバンの列コンテナ（`.kanban-columns`。狭幅で横スクロールするため `overflow-x: auto`）とアーカイブ表の親コンテナ（`.logs-container`。同じ理由）がこれに該当し、意図せず縦のスクロールコンテナになっていた。`position: sticky` の固定位置は「最も近い祖先のスクロールコンテナ」を基準に計算されるため、本来ページ基準で固定するはずだった列見出し（`.ui-sticky-head-2`）の基準がこれらの要素にすり替わり、見出しが列・表の下の方にずれて表示されていた（カンバンでは列の下端付近、アーカイブでは表の上に大きな空白ができる形で顕在化）
    - **対処**: カンバンは狭幅（`max-width: 768px`）で列見出し（`.kanban-column-header`）を `position: static` に戻し、固定表示自体を諦めた（列が短く1列ずつスワイプ表示なので実害は小さいと判断）。アーカイブ・処理ログは、横スクロールの対象を表自身を包む専用ラッパー（`.logs-table-wrap`）に絞り込み、`.logs-container`（タイトル・絞り込みの固定表示 `.ui-sticky-head` を含む）自体からは `overflow-x` を外した。これによりタイトル・絞り込みの固定表示は保ったまま、列見出しの固定表示だけを狭幅で諦める形にした（表ラッパーの中も同じ理由で影響を受けるため）
    - **標準への反映**: `docs/ui-standard.md` に「固定表示ヘッダー」の項を新設し、`overflow-x: auto` な要素の中で `.ui-sticky-head` 系を使わないこと・横スクロールの対象は専用ラッパーに絞ることを明記した
    - Playwrightでカンバン（iPhone/PC）・アーカイブ（iPhone/PC）を描画し、見出しが正しい位置に表示されること、PC幅では列見出し・アーカイブの列見出しとも固定表示が機能すること、横スクロールなし・JSエラーなしを確認。**実機での確認は未実施**

114. **カンバンの列見出しをスマホ幅でも実際に固定表示させる（2026-08-11）**: 113番でスマホ幅は「固定表示を諦めて通常位置に戻す」対応にしたが、ユーザーから「スクロールしてもステータスの行を常時見せたいのが目的」と、それでは不十分との指摘。**ページ全体ではなく列ごとに縦スクロールさせる設計に変更**して対応した
    - `.kanban-column` に高さの上限（`height`）と `overflow-y: auto` を持たせ、列そのものを独立した縦スクロールコンテナにする。列見出し（`.kanban-column-header`）は `top: 0` でその列の中に固定表示する。ページ自体はスクロールしない設計にすることで、`.kanban-columns`（横スクロール用に `overflow-x: auto` を持ち、CSSの仕様上 `overflow-y` も `auto` になってしまう）が固定位置の基準を乗っ取る問題を、そもそも「列の中で完結させる」ことで回避した
    - 高さの計算式は `calc(100dvh - var(--app-header-h) - var(--sticky2-h, 0px) - var(--space-4) - env(safe-area-inset-bottom) - var(--space-3) * 3 - var(--space-2))`。列の開始位置（AppHeader・ツールバーの実測高さ・隙間・`.kanban-board`の上下パディング・`.kanban-columns`の下パディング）を差し引き、画面の残り高さぴったりに収める
    - **踏んだ点**: 基本ルールの `.kanban-column { min-height: 400px }`（カードが少ない列を寂しく見せない用途）が、算出した `height` を下から突き上げて無効化していたため、狭幅では `min-height: 0` で解除する必要があった。計算式を何度直しても実測値が変わらず、原因はこの `min-height` の競合だった（`height` と `min-height` が競合すると `min-height` が勝つ、というCSSの基本を見落としていた）
    - Playwrightで列の中身をスクロールし、①列自身が `scrollTop` を進める、②見出しの画面上の位置は動かない、③ページ全体は動かない（`window.scrollY` が0のまま）、④縦横ともに余分なスクロールが発生しない（`document.documentElement.scrollHeight` が画面の高さと一致）ことを確認。空の列（ドロップ枠）でも正しく列の高さいっぱいに表示されることも確認済み。**実機での確認は未実施**
    - **追加修正（同日）**: 実機で「スクロールすると見出しの少し上に隙間があり、そこにスクロール中のカードが透けて見える」との報告。原因は `.kanban-column` 自身の `padding-top`（12px）——これはスクロールコンテナの「予約された空きスペース」であって背景として塗られているわけではないため、下のカードがそこまでスクロールでせり上がってくると、見出し（`top: 0` で貼り付く位置はそのまま）より上の隙間にカードがそのまま表示されてしまっていた。**対処**: `padding-top` を列自身からは外し（`0`）、同じ分（`var(--space-1) + var(--space-3)`）を列見出し自身の `padding-top` に付け替えた。見出しは不透明な背景を持つため、この領域も見出しの中に取り込まれて覆われる形になる。Playwrightで、スクロール位置を10px刻みで0〜400pxまで動かしながら列の上端付近（旧パディング帯にあたる座標）に何が描画されているか（`document.elementFromPoint`）を確認し、修正前は `task-card` 系の要素がヒットしていたのに対し、修正後は常に `kanban-column-header` がヒットする（＝カードが透けて見える瞬間が無い）ことを確認した。角丸との干渉（見出しが列の丸い角からはみ出さないか）も確認済み。**実機での確認は未実施**

115. **PR #149 で実際に追加された機能（遡って記録。2026-08-11）**: 113〜114番は PR #149 が原因の不具合とその修正の記録だが、PR #149 自体はこのセッションの別ターンで実装された次の機能追加が本題だった。不具合の記録に紛れて機能そのものの記録が漏れていたため、ここで補う。
    - **違反車両一覧に詳細モーダルを追加**（`ParkingViolationDetail.jsx` 新設）: それまで一覧はナンバー等を見るのに記録元の日報まで辿る必要があったが、明細クリックでその場に開ける単票の閲覧・編集モーダルにした（写真・AI読み取りを含む、日報詳細の登録フォームと同等の内容。詳細は設計書4-13章）
    - **違反車両一覧の明細フォーマットを残留塩素一覧に合わせて統一**: 日付・車種・テナント名を太字にし、日付から時刻表示を除いた
    - **残留塩素の写真削除ボタンをサムネイルの右へ移動**、**PC幅では備考欄を判定欄の右の余白に配置**（詳細は設計書4-14章）
    - **主要画面のヘッダー固定表示**: 日報一覧・カレンダー・違反車両一覧・残留塩素一覧・カンバン・アーカイブで、縦スクロールしてもタイトル・絞り込み・列見出しが画面上部に残るようにした（`useStickyHeightVar()` / `.ui-sticky-head` / `.ui-sticky-head-2`。標準化して `docs/ui-standard.md` に反映済み）。**この機能自体が113〜114番の不具合の発生源になった**が、修正後は正しく機能している
    - 日報カレンダーの曜日行の文字サイズを縮小（詳細は設計書4-3章のカレンダー節）
    - これらの実機確認はまだ行われていない

116. **横スクロール×position:stickyの罠をプロジェクトスキルとして記録（2026-08-11）**: 113〜114番で3回連続、根っこが同じCSS仕様（`overflow-x: auto` が `overflow-y` も強制的に `auto` にし、`position: sticky` の基準をページからその要素にすり替える）に起因する不具合を踏んだ。今後同じ調査を繰り返さないよう、原因・2つの対処方針（横スクロール対象を専用ラッパーに閉じ込める／sticky要素自身を独立スクロールコンテナにする）・実際に効いたデバッグ技法（`document.elementFromPoint`によるスクロール位置スイープ）を `.claude/skills/sticky-header-overflow-trap/` にまとめた。`docs/ui-standard.md` の「固定表示ヘッダー」節から参照するようにしている

117. **備品管理機能の開発計画を策定（2026-08-11。実装は未着手）**: 現行 FileMaker アプリ「備品管理」（蛍光ランプの入出庫・在庫管理）を、タスク・日報と同じアプリ内の第3のセクションとして移行する計画を `docs/equipment-plan.md` にまとめた。画面ショット7枚（入出庫記録・入庫登録・出庫/設置記録（テナント・共用部）・備品情報・カテゴリマスタ・テナントマスタ）から現行仕様を起こし、UI標準（`docs/ui-standard.md`）準拠の画面案・DBスキーマ案・API設計・移行手順・6フェーズの開発計画・確認事項12件を記載している。主な論点は、①テナントマスタを FileMaker Data API から取得する（Pull）ために FileMaker Server の外部到達性が必要になる点（**Cloudflare Tunnel を推奨**。日報計画6-2で方式Bの弱点として挙げていた「Workersの送信元IPが固定でないためIP制限がかけられない」問題への対策）、②テナント設置時の手書き署名（canvas + Pointer Events。外部ライブラリなし）はiOS実機での確認が必須、③FileMaker側から設置実績を年月指定で取得する公開API（APIキー＋IP制限＋レート制限）が **JWTの外側に開く初めての口**になる点。**日報計画8章で「備品入出庫は保留（移行対象外）」としていた判断を、移行する方向に変更**している

118. **備品管理 Phase 1 を実装し、実機フィードバック2ラウンドを即日反映（2026-08-12）**: 前日策定した計画（117番）に基づき、DBスキーマ（`equipment_categories/items/tenants/transactions`＋集計ビュー）・Worker API（`worker/lib/equipment.js`）・在庫一覧／備品履歴／備品・カテゴリマスタ画面／入庫・出庫モーダルを実装し main へマージ・デプロイ。カテゴリ7件・備品22件・テナント52件は実CSVから、入出庫は動作確認用に一部投入。続けて実機（iPad・iPhone）フィードバックを2ラウンド受け、都度即日反映した。**第1ラウンド**: ①在庫一覧を「備品名タップで別画面へ」から「その場に明細を展開表示」する構成に変更し、期間フィルタ（3ヶ月/1年/全期間）を一覧上部に統合、②入出庫モーダルの `.ui-modal-body` に `overflow-x: hidden` を追加し iOS の横方向ラバーバンド揺れを解消、③**テナント設置・署名機能を Phase 2 から前倒しで実装**（テナント検索選択・`<canvas>`+Pointer Eventsの署名パッド・`POST /api/equipment/signature` による同時/後付け登録の一本化）。**第2ラウンド**（実機で判明した不具合）: ①**`<input list>` + `<datalist>` が Safari（iPad/iPhone）で実質機能しない**（候補が数件しか出ない・iPhoneでは候補自体が出ない）ことが判明し、自前の候補リストを描画する `Combobox.jsx` に全面置き換え（設置先テナント・設置場所・担当者・調達先）。**同じ `<datalist>` 方式を使う `ParkingViolations.jsx`（違反車両一覧）も同じ不具合を抱えている可能性が高く、未確認・未修正のまま残っている**（残タスク参照）。②Mac Safari で数量入力のスピンボタンの挙動が不安定に見えるとの指摘を受け、`.ui-input[type=number]` にCSSでスピンボタン非表示を適用（ui.css）。③受領サインの枠を強調（枠を太く・内側に凹んだ影・ラベルを太字化。テナント様に「ここに書く」と伝わるように）。④出庫理由の見出しを「設置先／出庫理由」に変更し、ラベルをテナント／共用部／不良品／新規入替の短縮表記に統一してiPhone幅で1行に収め、**これに合わせて新規入替（`reason='replace'`）も選択肢として解禁**。⑤明細表で理由欄が1文字ずつ縦に折り返る不具合を `white-space: nowrap` ＋横スクロール化で修正し、日付表示から時刻を省き、横スクロール時も日付列だけ `position: sticky` で固定表示されるようにした。ローカルの Vite dev server + Chromium（`playwright-core`、`headless_shell`実行ファイル使用）でモーダルの横スクロール有無・Comboboxの候補選択・テナントのデフォルト備品自動反映・署名パッドへの描画を機械的に検証してから反映した
119. **備品管理の実機フィードバック第3ラウンド＋アプリ全体の標準化2点を反映（2026-08-12）**: 備品在庫一覧について①明細表の日付表示に曜日を追加（`yyyy/mm/dd(曜)`）、②列順を「日付・設置先・出庫・入庫・残・理由・担当」に変更（理由と設置先、出庫と入庫を入れ替え）、③出庫／入庫ボタンを両方 `.btn-primary`（青）にし表示順も出庫→入庫に統一（`docs/ui-standard.md`の「1画面に主要ボタンは1つ」の原則に対する明示的な例外として同文書に記載済み）、④備品名バナーの背景を `--bg-muted` に濃くして区切りを見やすくした（後日120番で再調整）。あわせて2件のアプリ全体の不具合に対応: ⑤**ハンバーガーメニューのドロップダウンが、カンバンの担当者選択行・日報一覧の年月行の下に隠れる不具合を修正**。原因は1段目ヘッダー（`--z-header`=10）と2段目・3段目の固定ヘッダー（`.ui-sticky-head`/`-2`。担当者選択行・年月行が該当）が同じ `--z-header` を使っており、DOM順で後にある2段目側が同値の重なり順勝負に勝っていたため。`--z-header-2`（9）を新設し2段目・3段目側だけ下げることで解消（`docs/ui-standard.md` の z-index 表に追記済み）。⑥**候補リスト付き入力欄（`Combobox.jsx`）の右端に×クリアボタンを追加**。一度入力すると候補が絞り込まれて選び直しにくくなるとの指摘に対応（現在この部品を使っているのは備品の出庫・入庫モーダルのみ。同じ`<datalist>`の不具合を抱える違反車両一覧は118番の残課題のまま未着手）。⑦**画面全体のピンチ拡大を禁止**（`viewport`メタタグに`maximum-scale=1.0, user-scalable=no`）。意図せず一覧画面が拡大されたままレイアウトがはみ出す事象への対応。写真・PDFの拡大表示（`AttachmentPreview.jsx`）は独自JS実装のpinch/wheelズームのため影響を受けない。Playwright（`headless_shell`、APIをモックしてログイン後の画面を再現）で在庫一覧・カンバン・日報一覧・出庫モーダルのComboboxを目視確認してから反映した
120. **備品名バナーの背景色を2段階で再調整し、実機で「ここまでOK」の回答を得た（2026-08-12。119番④の続き）**: 119番で `--bg-muted` にした後、「まだ目立たない」との指摘を受けてまずカンバンの「完了」ステータス色そのもの（`--status-done` = `#16a34a`）を塗ったが、続けて「彩度が高くてけばしい。使ってほしいのはこの背景色（完了カードの淡い背景）の方」とスクリーンショット付きで指摘があり、**カンバンの列背景が実際に使っている `color-mix(in srgb, var(--status-done) 12%, var(--bg-muted))`** に変更した（`.kanban-column` と全く同じ式。`KanbanBoard.css`）。地の明るさが `--bg-muted` の頃とほぼ同じ淡さに戻るため、文字色の上書きは不要（119番④の白文字化は撤回）。「ここまでOK」の回答を得たため、備品在庫一覧まわりの実機フィードバックはこの回で区切りとした
121. **画面構成を「アプリヘッダ／機能ヘッダ／本体」の3層に定義し直し、ダッシュボード（ポータル）を新設（2026-08-12）**: 画面ごとにツールバーの作りがばらついていたのを、全画面共通の3層構成に揃えた。**①ダッシュボード 兼 ポータル（`/portal`・`Portal.jsx`）を新設**: 機能ごとに象徴的な統計値を載せたカードを並べ、押すとその機能へ移動する（タスク＝未処理件数／日報＝当月の記録日数／備品＝在庫わずかの品目数／自主検査＝当月の実施日数／違反車両＝当月の件数／残留塩素＝当年の測定件数）。対応が要る数字（期限超過・在庫わずか・本日の日報が未入力）は赤で示す。統計を出すほどではない画面（アーカイブ・処理ログ・備品マスタ・作業定型文・従量課金事項・設定）はカード下のピル型ボタンに集約。統計は `Promise.allSettled` で束ね、一部が失敗しても他のカードは数字を出す（失敗したカードだけ「—」）。**起動時の既定表示はカンバン（`/`）のまま**で、カンバン以外はまだ正式リリースではないためルートは置き換えていない。**②アプリヘッダ**: 「栄和　タスク管理システム」の文字表示を廃止してその幅をセクション切替に回し（→122番でさらに機能名タイトルへ置き換え）、ロゴの役割を「各機能画面＝ダッシュボードへ移動／ダッシュボード＝アプリの更新・再表示」に変更（`reloadApp` に遷移先 `to` を追加）。ユーザー名は狭幅ではドロップダウンの先頭に、ビルド時刻はメニュー末尾に移動。**③機能ヘッダ（`FeatureHeader.jsx`・新規）**: 左＝年月/日付選択・表示切替・絞り込み（検索を含む）、右＝機能ボタン。AppHeader の下への固定表示と高さの実測（`--sticky2-h`）を一手に引き受けるので、各画面が `useStickyHeightVar` を呼ぶ必要がなくなった。狭幅では左＝1行目・右＝2行目の右端に**固定で**分ける（折り返し位置を幅任せにせず、実機だけ結果が変わる不具合を作らない）。カンバン・日報・備品・アーカイブ・自主検査表・違反車両・残留塩素・処理ログ・従量課金事項・設定・備品マスタ・定型文の全画面を移行し、画面ごとのツールバー定義（`.reports-toolbar` / `.inspection-toolbar` / `.parking-list-controls` / `.chlorine-controls` / `.settings-toolbar`）を廃止した。`docs/ui-standard.md` 2章と設計書4-3に反映済み
122. **アプリヘッダのセクション切替を廃止し、機能名を大きなタイトルとして表示（2026-08-12。121番の直後）**: 「アプリの選択はダッシュボードから選ぶこととするので、機能の選択ボタンである必要はない。単に機能名をタイトルとして大きく表示してほしい」との指示による。ヘッダー左は `[ロゴ][機能名]` の形になり、機能間の移動は**ロゴ（＝ダッシュボードへ戻る）とメニュー先頭の「ダッシュボード」に一本化**された（切替を消しても行き止まりにならないことを確認済み）。タイトルの文言はパス→機能名の対応表 `FEATURE_TITLES`（`AppHeader.jsx`）が持ち、ダッシュボードのカード・リンクの名前と揃えている。**ルートを追加したらこの表にも1行足すこと**（表に無いパスはタイトル無しで描画されるだけで、誤った機能名は出ない）。`/equipment/items`（備品マスタ）だけは完全一致で判定している——前方一致にすると `/equipment/items/:itemNo`（個別備品の履歴）まで「備品マスタ」と表示されてしまうため（この画面は「備品」＋機能ヘッダに備品名が出る）。**あわせて各画面が `FeatureHeader` に渡していた `title` を削除した**（同じ名前がヘッダーと画面の2箇所に出てしまうため）。`title` が残るのは対象がデータで決まる備品履歴画面（＝備品名）のみで、タイトル専用に `FeatureHeader` を置いていた `Logs.jsx` / `Usage.jsx` は部品ごと削除した。全13ルートについて、ヘッダーのタイトルが期待どおりか・機能ヘッダ側に重複した見出しが出ていないか・横スクロールが発生していないかを Playwright で機械的に確認済み（狭幅390px／広幅1280px）
123. **自主検査・違反車両・残留塩素の3画面を実機フィードバックに基づき改修（2026-08-13）**: 3画面とも機能ヘッダの**ホームボタンを廃止**（機能間の移動はダッシュボード経由に一本化済み。121・122番参照）。**①自主検査表**: 機能ヘッダを「年月・＋・↓」の順で1行に収まる構成に変更（`FeatureHeader`の`actions`は狭幅で2行目に分かれる仕様のため、3つとも`filters`側にまとめた）。「＋」は本日分をワンタップで記録するショートカットで、表示中の月が当月とずれている場合は当月のデータを取り直してから開く（`handleQuickAdd()`。ずれたまま開くと当日の既存記録を取りこぼして上書きしてしまう事故を避けるため）。PDF出力ボタンは文字ラベル付きから`.icon-btn-download`のアイコンのみに変更。**②違反車両**: ホームボタンの廃止のみ（検索欄・並び順切替・「＋」による本日分クイック登録は既存のまま。年月フィルタやPDF出力の追加は「自主検査と同じ並びにするか」をユーザーに確認したところ「既存の検索・並び順はそのまま、＋だけ調整」との回答だったため対象外とした）。**③残留塩素等検査**: 最も大きく変更。表示対象年・測定施設の絞り込みを廃止して常に全件を取得し、**年月（YYYY-MM）でグループ化してトグル開閉**する一覧に作り替えた（今月・前月は既定で開き、それより古い月は既定で閉じる。日付の純粋な比較で開閉既定を決めているため非同期取得のタイミングに左右されない）。年月見出しは備品在庫一覧と同じ淡いグリーン（`color-mix(in srgb, var(--status-done) 12%, var(--bg-muted))`。120番のカンバン「完了」列と同じ式）。一覧明細は**日付・施設・塩素濃度の3項目のみ**に簡素化（時刻・場所・検査員・官能検査NGバッジは一覧から除いたが、入力モーダルでは引き続き記録・編集できる）。「測定を記録」ボタンはキャプションを「＋」に変え機能ヘッダ右端に移動。**帳票PDFの出力は各年月グループ見出しの「↓」から起動**する方式に変更し、押すと「PDFダウンロードする施設を選択して下さい」ダイアログ（BKB／小泉本社の択一＋キャンセル／ダウンロード）を開く。帳票そのものは年単位・施設別の紙様式のため、どの月の「↓」を押してもその月が属する年の年間分をまとめて出力する（対象施設だけをダイアログで選ぶ）。これに伴い`useChlorinePdfExport`を「フック呼び出し時に対象年・施設を固定」から「`download(year, building)`の呼び出し時引数で受け取る」形に変更した。3画面とも、Playwright（APIをモックしてログイン後の画面を再現）でヘッダー構成・グループの開閉・PDFダイアログの表示とファイル名（対象年・施設が正しく渡っているか）・owner（読み取り専用）ロールでの「＋」非表示を確認済み。設計書4-12・4-13・4-14に反映済み
124. **タスク・日報・違反車両・備品の5画面を実機フィードバックに基づき追加改修（2026-08-13。123番の直後）**: **①タスク（カンバン）**: 機能ヘッダ`actions`にあった「最終取得」タイムスタンプを**アプリヘッダのハンバーガーメニュー左隣**へ移設した（`AppHeader.jsx`に新設の`lastFetchAt`プロップ。カンバン画面（`Dashboard.jsx`）だけが`settings.last_fetch_at`を渡すため他画面には出ない）。狭幅（≤768px）ではユーザー名と同じく隠れるため、ハンバーガーメニュー内・「今すぐ取得」の直前にも同じ表示（`.app-menu-lastfetch`）を出しモバイルでも確認できるようにした。アーカイブボタンは文字ラベル付き`.btn-plain`から常時アイコンのみの`.icon-btn-archive`（新設。`margin-left:auto`で自身の行の右端に寄る）に変え、`actions`（狭幅で2行目に分かれる）から`filters`（担当者チップと同じ1行目）へ移動——これによりモバイルでも機能ヘッダ1行目の右端に常に収まる。**②日報一覧**: ツールバーの「違反車両」「残留塩素」「自主検査（PDF）」の3ボタンを削除（各専用画面へはダッシュボード経由で行く運用に一本化済みのため）。`useInspectionPdfExport`フックの呼び出し・関連JSX（`pdf.error`／`pdf.sheetsPortal`等）・`IconDownload` importを削除（`IconCar`/`IconDroplet`は日付行のアイコン表示に使うため残置）。**③日報詳細**: ヘッダの「自主点検登録/修正」「残留塩素登録/修正」ショートカットボタンを削除し、状態取得（`loadInspectionStatus`/`loadChlorineStatus`）・開閉ハンドラ・`InspectionForm`/`ChlorineForm`の描画を丸ごと削除した（記録は各専用画面から行う運用に一本化）。残った「保存しました」表示・削除（ゴミ箱）・×は、狭幅での折り返し対策として入れていた`flex-wrap:wrap`が不要になったため外し、**常に日付と同じ行（トップ）に収まる**ようにした。**④違反車両**: 検索欄を常設の`.parking-search`テキスト入力から、**日報一覧と同じ「虫眼鏡タップで開閉」方式**（`.icon-btn-search`＋`.reports-search-bar`）に変更（`handleToggleSearch()`を`ReportList.jsx`と同じ実装で追加）。機能ヘッダ1行目は左から「日付順／累計回数順 → 虫眼鏡」の順（`filters`）、「＋」は`actions`のまま。**⑤備品**: 表示期間（3ヶ月/1年/全期間）をセグメント切替から`<select>`（`.equipment-period-select`）に変更して幅を節約、「無効な備品も表示」を「無効品込み」に短縮、出庫・入庫ボタンも専用クラス（`.equipment-header-btn`。左右パディングを24px→12pxに詰める）にして、期間選択・絞り込み・出庫・入庫の4つを`filters`側にまとめモバイル（390px）でも1行に収まることをPlaywrightの`getBoundingClientRect()`で実測確認した（最終的に4要素すべて同じ`top`座標）。5画面とも、Playwright（APIモック）でヘッダー構成・要素の表示/非表示・owner（読み取り専用）ロールでのボタン非表示を確認済み。設計書4-3・4-10・4-13、equipment-plan.md 5-1に反映済み
125. **最終取得の表示調整・違反車両の「＋」・残留塩素のペア記録対応（2026-08-13。124番の直後）**: **①最終取得タイムスタンプ**: 124番で「最終取得: 2026/08/13 01:23」の書式・ユーザー名とハンバーガーの間の位置にしたが、実機フィードバックで3点の指摘を受け再調整した——(a) 書式を「最終取得: 」の前置きから「2026/08/13 01:23 取得」の後置きに変更、(b) 表示位置をユーザー名の**右**から**左**へ変更（DOM順を「最終取得→ユーザー名→ハンバーガー」に入れ替え、`margin-right`で間隔を追加）、(c) モバイルで見えなくなっていたため**狭幅（≤768px）で隠す`display:none`ルールを撤廃し常時表示に変更**（ユーザー名は引き続き狭幅で隠す）。これによりハンバーガーメニュー内の重複表示（`.app-menu-lastfetch`。狭幅対策として124番で追加していたもの）が不要になったため削除した。**②違反車両**: 機能ヘッダの「＋」ボタンが`actions`（狭幅で2行目に分かれる仕様）に残ったままだったため、モバイルで「ソート順・虫眼鏡」の1行目に収まらず2行目に落ちていた。「＋」も`filters`側へ移し、狭幅でも「ソート順→虫眼鏡→＋」が必ず1行目に収まるようにした。**③残留塩素等検査（最も実質的な変更）**: 「BKB・小泉本社は1日にペアで実施する運用なのに、現状だと片方しか入力できない」との指摘。原因はUI側の設計（技術的なDB制約は無い）——「＋」を押すたびに`defaultBuilding`が前回保存した施設のままで、切り替えを忘れると同じ施設を重ねて記録してしまっていた。`Chlorine.jsx`に`pickBuildingFor(date, list)`（その日まだ記録の無い施設を返す）を追加し、(a)「＋」を押した時点でその日未記録の施設を自動選択、(b)**新規保存が成功した直後、同じ日にもう片方が未記録ならモーダルを閉じずにそのまま続けて開く**（ブランド緑の案内バナー`.chlorine-pair-hint`＝「◯◯を記録しました。続けて◯◯も記録してください。」を表示）ようにした。継続表示のたびに`ChlorineForm`の`key`を`new-${対象施設}`に変えて内部状態を確実にリセットしている（`key`が変わらないと前の入力値がそのまま残ってしまう）。両方記録済みになった時点・既存レコードの編集時は通常どおり閉じる。Playwrightで実際にBKB→小泉本社の連続保存フロー（案内バナーの表示・施設の自動切替・2件とも一覧に反映されること）と、既に両方記録済みの日に「＋」を押すと通常のBKB既定で開く（無限ループしない）ことを確認済み。設計書4-3・4-13・4-14に反映済み
126. **残留塩素の「追加登録が保存中のまま固まる」不具合を修正（2026-08-13。125番の直後）**: ユーザーからスクリーンショット付きで報告。原因は2つ重なっていた——(a) `uploadPhoto()`（`src/lib/reports.js`。日報・違反車両・残留塩素の写真アップロードで共通利用）の`fetch`にタイムアウトが無く、通信が途切れると`await`が永久に返らなかった、(b) `ChlorineForm.jsx`の`handleSave()`が保存成功時に`saving`を`false`へ戻していなかった（従来は保存成功→呼び出し元がモーダルを閉じる、で見えなくなっていたバグだが、125番のペア記録継続でモーダルを閉じずに使い回すケースが増え表面化した）。対応: `uploadPhoto()`に`AbortController`で**45秒のタイムアウト**を追加（切れたら明確なエラーメッセージ）、`ChlorineForm.handleSave()`は`finally`で`saving`を必ず戻すよう修正。**調査の過程で二次的な不具合も発見・修正**: 写真アップロード失敗後に再試行すると、検査レコード自体は既に作成済み（`createChlorineTest`は先に成功済み）にもかかわらず`existing`が`null`のままのため、再試行のたびに新規作成を呼び直し**重複レコードを作ってしまう**問題があった。作成済みレコードを`createdRecord`として覚えておき、以後の再試行は`updateChlorineTest`に切り替えて解消。Playwrightで①応答を返さないルートで本物のハングを再現し45秒後にタイムアウト・ボタンが操作可能に戻ること、②一時的な500エラー→再試行で正常に更新扱いになり重複が作られないこと（create呼び出し1回・update呼び出し1回を確認）の両方を実際に検証済み。設計書4-14に反映済み
127. **ダッシュボードの指標値・違反車両一覧・残留塩素PDFヘッダをユーザー指示に基づき修正（2026-08-14）**: 3件の修正依頼に対応。**①ダッシュボード（`Portal.jsx`）の指標値を「対応が必要かどうかが一目で分かる値」に変更**: 日報・自主検査は「当月の記録日数」から**「昨日までの未起票日数（休館日を除く）」**に変更し、0件超で赤字（`countUnfiledDays()`を新設。当月1日から前日までを走査し、休館日 `fetchClosedDays` を除いて記録の無い日を数える）。備品は「在庫わずかの品目数」から**「在庫数が最も少ない機種の在庫数」**に変更し、その品目の在庫数が警告本数以下のときだけ赤字（品目名はサブ表示に出す）。違反車両は「当月の件数」から**「過去30日間（当日含む）の件数」**に変更。残留塩素は「当年の測定件数」から**「過去10日間（当日含む）で規定値未満（0.1mg/L未満）の検出件数」**に変更し、0件超で赤字（年またぎを考慮し`fetchChlorineTests()`を年指定無し＝全期間取得に変更）。**②違反車両一覧（`ParkingViolations.jsx`）**: (a) PC表示（768px以上）で明細の余白が目立ちすぎるとの指摘を受け、`.parking-list`を3列グリッド表示に変更（スマートフォン幅は従来どおり1列）、(b) 明細2行目の表示順・文字色を**テナント名（所有会社。青太字）→メーカー（黒）→車種（黒）**の固定順に変更（従来はメーカー＋車種を1つにまとめた「車種」表示が先、テナント名が後だった）。テナント名を青字にする点は「押せる要素＝青」というUI標準の原則1の例外にあたるため、ユーザーの明示指示による例外として理由を`docs/ui-standard.md`に追記した、(c)「yyyy/mm/dd の日報を見る」の文字リンクを日報アイコン（`IconClipboard`）1つのボタンに変更（`aria-label`/`title`で読み上げ・ツールチップは維持）。**③残留塩素等検査実施記録表PDF（`ChlorineSheet.jsx`）のヘッダ部を左右入れ替え**: 特定建築物名と対象年月を左端、「週1回検査」「水道水質基準：…」の注記を右端にグレー文字（`#666`）で表示するよう変更（従来は左右が逆で、右側の年月表示も「年」のみだった）。年月表示は`{year}年{month}月`とし、`month`は一覧側で「↓」を押した年月グループ（`Chlorine.jsx`の`pdfDialog`state。従来`pdfDialogYear`のみだったのを`{year, month}`に拡張）から渡す（帳票自体は従来どおり年単位でデータを取得・出力する仕様は変えていない）。3件とも、Playwright（`playwright-core`をスクラッチ領域に一時インストールし、APIをモックしてログイン後の画面を再現。残留塩素PDFのヘッダは実際のCSS・DOM構造を再現した静的HTMLで確認）で見た目・計算結果（未起票日数・過去30日/10日の絞り込み・赤字判定）を検証済み
128. **カンバンにフリーワードでのタスク絞り込みを追加、アーカイブボタンにPC幅の文字ラベルを追加（2026-08-14）**: 調査依頼1件と修正依頼2件に対応。**調査（後に誤りと判明。訂正は本項冒頭を参照）**: 8/13 14:43頃受信の`r-kuhara@secom.co.jp`様（セコム株式会社 久原様）からのメールがタスク化されているかを、Supabase MCPで`tasks`テーブルを直接照会して確認。該当メールはtask_no 127「備後町コイズミビル10月給排水点検（汚水槽）の日程調整」として正しくタスク化されていた（受信時刻は`received_at`で05:49:27 UTC=JST 14:49:27。ご指摘の14:43と数分のずれがあるが、同送信元での8/13分の該当メールがこの1件のみ、かつ同時刻帯のフェッチログ（`activity_logs`）が「取得1件/新規タスク1件」と一致するため同一メールと判断）。**修正①フリーワード検索**: `KanbanBoard.jsx`に虫眼鏡アイコン（`.icon-btn-search`。日報一覧・違反車両一覧と同じ「押すと下に検索欄が開く」挙動）を追加し、タイトル・送信元・宛名・留意事項・本文抜粋・件名を対象にクライアント側で絞り込む（カンバンは既にタスク全件を保持しているためAPI呼び出しは追加していない）。タスクID（「T-123」等）にも対応し、アーカイブ画面のフリーワード検索と同じ正規表現・対象フィールドに揃えた。担当者チップの絞り込みと組み合わせ可能（AND）。**修正②アーカイブボタンのPCキャプション**: PC幅（769px以上）だけ「アーカイブ」の文字ラベルを表示するようにした（`.icon-btn-archive-label`。狭幅は従来どおりアイコンのみ）。検索・アーカイブの2ボタンは担当者チップの数によらず常に隣接して行の右端に来てほしいため、個々のボタンではなく`<span className="kanban-header-trailing">`という薄いラップに`margin-left: auto`を持たせる形に変更（従来`.icon-btn-archive`自身が持っていた`margin-left: auto`は削除）。Playwrightで、PC幅・モバイル幅とも検索が担当者フィルタと組み合わせて正しく列の件数バッジまで絞り込むこと、タスクID検索、検索クリアで全件に戻ること、アーカイブラベルがPCでのみ表示されることを確認済み。設計書4-3章に反映済み
**【訂正（2026-08-17。129番参照）】上記調査は誤りだった**: ユーザーから改めて「メールの件名は『備後町コイズミビル様　2026年8月設備点検日程のご連絡』」と具体的な指摘を受け再調査した結果、T-127は**別件**（同じ久原様から10分弱ずれた時刻に届いた「10月給排水点検について」）であり、ご指摘の実際のメール（内容は9月分の点検日程）は本当にタスク化されていなかったことが判明した。時刻の近さ・同一送信者という表面的な一致だけで「同一メールだろう」と判断したのが誤りの原因。詳細は129番
129. **メール取りこぼしの再調査から、通常メールのスレッド単位重複判定の構造的な不具合を発見・修正（2026-08-17）**: 128番の調査が誤りだったとのご指摘を受けて再調査したところ、1日で3件の取りこぼしが見つかった。いずれも `Supabase MCP`（`tasks`/`activity_logs`/`settings`テーブルを直接照会）と `Gmail MCP`（`eiwa.public@gmail.com`の実メールを直接検索・全文取得。ユーザーのメールアドレスと一致する接続先だったため使用）を組み合わせて特定した。
    - **①セコム様9月点検日程の案内（8/13 14:42受信）**: T-127（10月給排水点検の件）とは無関係の**別スレッド**で、かつ該当スレッドには既存タスクが1件も無かった。原因は取得クエリ`in:inbox after:<epoch秒>`に対するGmail検索インデックスの反映遅延と判断（既知パターン。経緯87番と同種）。`settings.last_fetch_at`を該当メール受信直前（2026-08-13T05:41:00Z）へ巻き戻し、次回の自動フェッチ（Cronは5分間隔）で正規のAI分類パイプラインを通してT-134として正しく回収された（`gmail_message_id`のUNIQUE制約によりT-127は重複作成されないことも確認済み）。
    - **②巻き戻し後、`last_fetch_at`が更新されずに固まっていた不具合を発見・修正**: 上記①の回収フェッチ（`取得13件/新規タスク1件/業務外6件`のログが記録された）が正常終了したにもかかわらず、その後も`settings.last_fetch_at`が巻き戻した値のまま進んでいないことに気付いた。パイプラインは実行完了時に無条件で`last_fetch_at`を現在時刻へ更新する設計（`worker/lib/pipeline.js`の最終ステップ）のため、放置すると毎回同じ広い期間を再スキャンし続ける状態になるところだった。原因は未特定（該当フェッチの実行時間が長引き、最終ステップに到達する前にWorkerの実行時間予算を使い切った可能性が高いと推測）だが、緊急対応として`last_fetch_at`を現在時刻へ直接補正した。**再発する場合は運用上の注意点として残タスクに追記**（下記参照）。
    - **③自社（西川）から吉田様へ送った作業日程確認表（8/12 10:49送信）**: 同じ件名「作業日程確認表送付の件[2026年9月]」で**複数の異なる外部宛先**（西尾造園様・吉田様 等）へ別々に送信したメール群がGmail側で1スレッドに束ねられており、西尾造園様宛の1通目が既にT-125としてタスク化済みだったため、吉田様宛の本文はスレッド単位の重複判定でスキップされていた。このケースはスレッドに**進行中（未処理）**のタスクがあったため、後述のコード修正でも解消しない残課題と判断し、内容をSQLで直接`tasks`へ挿入してT-137として手動復旧した。
    - **④小泉産業 福井様からの転送メール（8/17 8:44受信、「Fwd: 備後町コイズミビル様　10月給排水点検について」）**: T-127（10月給排水点検の件。**既に「完了」でクローズ済み**）と同じスレッドに束ねられており、スレッド単位の重複判定でスキップされていた。内容は「セコムから相談が来ているので日程調整のうえ返事してほしい」という**新たな対応依頼**で、T-127の完了後に発生した別件。T-138として手動復旧した（担当は橋口。T-127の分類根拠「建築物管理にかかわるため橋口」を踏襲）。
    - **手動復旧（③④）した2件はいずれも`INSERT`時にGmailの実メッセージID・スレッドID・受信日時をそのまま使い、`classification_note`に手動回収である旨と原因を明記した**（自動分類と見分けが付くように。`created_by`等の追加フィールドは無し、既存スキーマのまま）。あわせて`activity_logs`にも`log_type='status_change'`・`actor='システム（手動復旧）'`で記録し、処理ログ画面から辿れるようにした。
    - **恒久対策（コード修正。③④のうち④のパターンに対応）**: `worker/lib/pipeline.js`の重複判定を見直した。`existingThreads`（スレッド単位でスキップする対象）を**「進行中（未処理・返信済み）のタスクを持つスレッドのみ」に限定**し、完了・アーカイブ済みのタスクしか無いスレッドは「進行中の会話ではない」とみなして後続メールを独立した用件として分類し直せるようにした。一方、進行中のタスクがあるスレッドは従来どおりスキップを維持（③のパターンは意図的に対象外——件名一致の返信検知をすり抜けた「普通の返信メール」まで拾ってしまうと、今度はスプリアスな新規タスクが量産される恐れがあるため、全面的なメッセージ単位判定への切替は見送った）。あわせて、どのチャネルでも「そのメッセージ自体が既にタスク化済みか」をタスクの状態を問わず判定する一次チェック（`existingMessages`）を全チャネル共通の前段に独立させ、Googleカレンダー連携の重複判定（従来`existingThreads`を`cal:${eventId}`キーで流用していたため、上記の意味変更の影響を受けてしまうところだった）はこちらを見るよう分離した。DBマイグレーション・スキーマ変更は無し（既存の`status`列で判定できるため）。
    - **検証**: Worker側に単体テストの仕組みが無いため、重複判定のSet操作だけを切り出したスクラッチのNodeスクリプトで、実際に取りこぼした②③④の3ケースに加え、回帰確認2ケース（進行中スレッドへの普通の返信は引き続きスキップされスプリアスなタスクを作らないこと／同一メッセージの再取得はステータス不問で常にスキップされること）・カレンダー重複判定の分離確認1ケースの計6ケース全てが期待どおりの判定になることを確認した。設計書4-7章に反映済み。
    - **残った既知の限界**: 上記③のパターン（同一の進行中スレッドに複数の別件の実担当者が束ねられるケース）は今回のコード修正では解消しない。確実に解消するには送受信者（To/Cc）とタスクの相手方を突き合わせる仕組みが要り、現状のスキーマでは追加のGmail API呼び出しが必要になるため見送った。再発時は同じ手順（DB照会→Gmail確認→手動登録）で個別対応する。また、上記②のGmail検索インデックス遅延そのものへの根本対策（`after:`に数分のオーバーラップを持たせる等）も未着手のまま（経緯87番から継続）。

130. **処理ログ画面に種別フィルタと日ごとのグルーピング/トグル開閉を追加（2026-08-17）**: `Logs.jsx`に、`log_type`（メール取得／ステータス変更）で絞り込む`.filter-bar`チップと、ログをJST日付ごとに`Map`でグルーピングして見出し行のクリックで開閉できる仕組みを追加した（残留塩素等検査画面`Chlorine.jsx`の年月グループと同じ設計——スパースな上書きオブジェクト`collapseOverrides`を既定値の上に重ねる方式で、既定値は「直近7日は開く、それより古い日は閉じる」）。日ごとの見出し行自体で日の境界が視覚的に分かるようになったため、従来の`.logs-day-boundary`（太線区切り）は不要になり削除した。Playwrightで、既定の開閉状態（7日境界）・見出しクリックでの開閉・種別フィルタ適用後も開閉状態が保持されること・PC幅とモバイル幅の両方の表示を確認済み。

131. **備品の入出庫データを全件移行し、FileMaker連携の公開APIを実装（2026-08-17）**: 「入出庫データを全件取り込んでほしい」「FileMaker連携（テナントマスタ全件流し込み・テナント別交換実績の取り込み）を進めたい」との依頼に対応。
    - **調査で判明した現状**: Supabaseを直接確認したところ、カテゴリ7件・備品22件・**テナントマスタ52件は既に全件投入済み**だった（テナントマスタの「全件流し込み」は実質完了済み）。一方、入出庫トランザクションは動作確認用の200件（2019-02〜2021-04分）のみで、**運用で実際に使う直近分を含む残り約630件が未取込**だった。
    - **元データの入手**: リポジトリにもGmail受信箱にも移行元CSVが見当たらなかったため、ユーザーに確認したところチャットへ直接添付いただいた（`入出庫データ_20260812修正.csv`。equipment-plan.md 8-1に記載の、新規入替1件の請求先・設置先を消去した修正版）。830行（2019-02-24〜2026-08-10）を機械検証し、8-4節に記載の2つの既知例外——**id726**（入出庫数量ともに0。在庫影響ゼロのため除外）・**id474**（出庫+在庫調整という例外的な区分。`kind=in`・`quantity=-4`に正規化し、テナント情報は備考へ注記のうえ除去）——に対応した取込スクリプト`scripts/import-equipment-csv.mjs`を新規作成した（8-2の要件どおり、legacy_txn_idでのupsert・`--dry-run`対応）。
    - **新たに見つけた実データの揺れ**: 検証中に、`受領タイムスタンプ`が`?`という壊れた値になっている行が14件（テナント設置のうち）見つかった（equipment-plan.mdには記載のなかった追加の例外）。日時として解釈できない値は`signed_at`を空のまま取り込むようスクリプト側で防御的に処理した。また、`共用部設置`（common）なのに請求先コードが入っている行が4件あった（過去の分類の揺れ。うち1件は備考に「請求対象外」と明記あり）が、**当時の分類（reason）はそのまま尊重し**、テナント参照情報だけ併せて取り込んだ（新規入替の請求先混入で確立した「過去データの形はDBが縛らない」という方針を踏襲）。
    - **実行**: このセッションからは本番のSupabase service roleキーを直接扱えないため、スクリプトと同じ変換ロジックをPythonで再実装して検証（CSV自身が持つ`c_入出庫後在庫`という備品ごとの最終残高と、自前の積み上げ計算が全13品目で完全一致することを確認——8-2の合否判定基準を満たした）した上で、生成したSQLをSupabase MCP経由で`legacy_txn_id`をキーに`upsert`実行した。**最終的に829件が取り込まれ**（830件からid726の1件を除外）、`min(occurred_at)=2019-02-24`・`max(occurred_at)=2026-08-10`・全829件に`legacy_txn_id`が入っていることを確認済み。在庫計算（`equipment_stock`ビュー）も上記の検算と完全一致。**1品目（`予備40型 (在庫管理外)`。item_no=42）だけ在庫が-2**になっているが、この備品は`track_stock=false`（在庫管理対象外）のため実害はなく、元データの形をそのまま反映しているだけ。
    - **FileMaker連携API（6-2・6-3）の実装**: `worker/lib/equipment.js`に`GET /api/equipment/installations`（設置実績の月次提供。scope=tenant/common/allで`reason`を絞り、`replace`・`discard`はどのscopeでも返さない。8-5-2で判明した請求連携用の月次集計`billing`も明細と併せて返す）と`POST /api/equipment/tenants/sync`（テナントの全件洗い替え受信。請求先コード一致でUpdate・不一致でInsert、未受信の既存行は`moved_out=true`で論理削除。空配列・件数の急減は事故防止のため拒否）を新規実装した。認証はJWTではなく専用APIキー（`X-API-Key`ヘッダ、タイミング安全な比較）、任意の送信元IP許可リスト（`EQUIPMENT_API_ALLOW_IPS`）、KV（`LOGIN_ATTEMPTS`を流用）でのレート制限、呼び出しの`activity_logs`記録まで設計書どおり実装。あわせて社内向け`PATCH /api/equipment/tenants`（`default_item_id`の設定・請求先コード空欄テナントの手動修正用）も追加した。**新しいシークレット`EQUIPMENT_API_KEY`・`EQUIPMENT_TENANT_SYNC_API_KEY`（このセッションでランダム生成）・`EQUIPMENT_API_ALLOW_IPS`（任意）を`deploy.yml`・`wrangler.jsonc`に追加**したが、**GitHub Secretsへの実際の登録は未実施**（後述）。
    - **検証**: 本番Supabaseに接続できない制約下で、認証・入力バリデーションのロジックだけをNode上で単体的に検証（APIキー無し/誤り→401、month不正→400、配列でない/空配列→400が、いずれもDB接続前に正しく弾かれることを確認）。`installations`のSQLクエリ形状は実データに対して直接実行し、想定どおりの結果が返ることを確認済み。フロントエンドの変更は無し（FileMaker側から叩く純粋なサーバーAPIのため）。
    - **残タスク（ユーザー側の作業）**: ①生成した2つのAPIキーをGitHub Secrets（Settings → Secrets and variables → Actions）に登録し、次回デプロイでCloudflareへ同期する必要がある（未登録の間は該当エンドポイントが常に401を返すだけで他機能への影響はない）。②FileMaker側の同期スクリプト設定（7-1の準備表を参照。テナントレイアウトの保存時トリガーで有効テナント全件を`EQUIPMENT_TENANT_SYNC_API_KEY`付きで`POST`する）は未着手・別途FileMaker管理者側の作業。

132. **131番のFileMaker連携APIを本番へデプロイし、実際のcurl疎通確認で見つかった調整を反映（2026-08-17）**: GitHub Secretsへ2つのAPIキーを登録いただいた後、`main`へマージしてデプロイ（このセッションからは本番URLへ直接アクセスできない送信先ポリシーのため、GitHub Actionsのワークフロー完了確認までで代替した。実際の疎通確認はユーザー側のcurlで実施）。ユーザーが実機で`GET /api/equipment/installations`を試した際のフィードバックを受け、次の2点を追加実装した:
    - **`item_name`を備品の略称（`short_name`）に変更**: 従来は`equipment_items.name`（「FLR40SW (白色)」のような括弧書き付き表記）をそのまま返していたが、`equipment_items`に`short_name`列を新設し（マイグレーション`add_equipment_items_short_name`。既存22件は名前末尾の「(補足)」を正規表現で除いた値で自動バックフィル済み）、`installations`・`billing`の両方の`item_name`をこちらに変更した。備品作成時に`short_name`省略ならサーバー側で自動生成し（`deriveShortName`）、備品編集モーダル（`EquipmentItemForm.jsx`）にも「略称」欄を追加して個別に上書きできるようにした。
    - **`billing[].installation_summary`を新規追加**: equipment-plan.md 8-5-2に記載の、現行FileMaker側「c_設置日付列挙_短縮」列と同じ形式（`M/D`をカンマ区切りで列挙し、末尾に略称。例:「2/4, 2/12, 2/19 FLR40SW」）で1行にまとめた文字列を、既存の`dates`配列はそのまま残しつつ追加した。
    - 検証はNode上での`jstMonthDay`/`formatInstallationSummary`の単体確認と、実データ（大昭和紙工産業・2019年8月・FLR40SW3件）に対する直接SQLでの突き合わせで実施。設計書6-2章のレスポンス例・注記を更新済み。

133. **FileMaker連携APIをユーザーが実機（cURL）で検証、6-3の全シナリオを確認。あわせて、その最中に見つかった別の取りこぼしメール1件を調査・手動復旧（2026-08-18）**:
    - **6-3（テナント同期受信）の実機テスト**: ①誤って`installations`用の`EQUIPMENT_API_KEY`を`tenants/sync`に使ってしまい認証エラー（FileMaker側エラー1627＝認可エラー）になったが、正しい`EQUIPMENT_TENANT_SYNC_API_KEY`に差し替えて解決（6-2/6-3で別キーにしている設計どおりの挙動）。②有効テナント32件を送信→全件新規登録として反映（`source`が`manual`→`filemaker`へ更新）。③退去済みテナントを含む52件を送信→請求先コード空欄の2件だけサーバー側の必須項目チェックで弾かれ、残り50件は正常反映（空欄2件を除いた50件で再送し成功）。④意図的に18件を除いて32件を送信→残り18件が`moved_out=true`（論理削除）に切り替わることを確認。いずれもSupabaseへの直接照会（`source`/`moved_out`別件数、`activity_logs`の受信件数）で、レスポンスの新規/更新/退去件数と実データの一致を確認済み。**ユーザーからは「本格的に今後FileMakerに組み入れていく」との回答**。
    - **メール取りこぼしの追加調査**: 「西川が11:03ごろに送った『9月 定期清掃のお知らせ』（あおば薬局 原様宛、`if@eiwa-up.jp`をCC）がタスク化されていないのでは」との指摘を受け調査。Gmail MCPで該当メール（送信 2026-08-18 02:03:40 UTC＝JST 11:03）を特定し、共有Gmailの受信箱には正しく着信していたこと、`settings.last_fetch_at`から該当メールが02:30:49の自動フェッチ（取得3件）の対象期間に含まれていたことを確認。ただし当該フェッチの内訳（新規1件・返信更新1件・業務外1件）と実際に作成されたタスクを突き合わせると、本メールに対応するタスクだけが存在しない。本文は上田美装工業向け定期清掃通知（T-140。既に正しくタスク化済み）と同種の明確な業務連絡で、業務外とすべき根拠が見当たらないため、**AIの振り分けで誤って「業務外」に分類され除外された可能性が高いと判断**（業務外判定の詳細は保存されないため断定はできない。消去法での推定）。T-140/T-146と同じ「自社から社外への新規送信メール→初めから返信済み」の扱いで、T-148として手動登録した。
    - **残タスク**: 業務外への誤判定が事実だとすると、これで2種類目の未解決パターン（①スレッド単位重複判定はコード修正済み、②業務外の誤判定は未対策）になる。件数を見ながら、org_context（振り分けルール）への追記が必要か検討する。

134. **残留塩素等検査の入力モーダルをPhone幅で操作しやすく再構成（2026-08-18）**: 「スクロールせず素早く操作できるように」との依頼で、`ChlorineForm.jsx`/`ChlorinePhotos.jsx`のPhone幅（640px以下）レイアウトを見直した。PC/タブレット幅は変更していない。
    - 測定施設・測定場所・検査者の見出し文字を省略し、測定場所／検査者はブランク時に入力欄内のプレースホルダー（薄いグレー）だけで用途を示す（`.chlorine-field-label`を`@media (max-width: 640px)`で非表示に）
    - 測定場所・検査者を1行に横並び（`.chlorine-loc-inspector-row`。`.report-fields`の共通クラスは他画面でも使われているため、専用クラスを追加して他画面に影響しないようスコープした）
    - 測定写真: 「撮影」「ファイルから選ぶ」の文字ボタンをアイコンのみ（新規追加した`IconCamera`/`IconFolder`）＋ブルー背景のボタン（`.icon-btn-camera`/`.icon-btn-folder`。`.icon-btn-add`と同じ塗り）に変更し、既存写真の削除（ゴミ箱）アイコンと横並びで写真の右側にまとめて配置、その下に撮影日を表示する構成にした（`ChlorinePhotos.jsx`が`isMobile`のときだけ`.chlorine-photo-mobile-list`を描画し分岐。写真が無い状態ではカメラ・フォルダのみ、既存写真がある行では3アイコン＋日付を表示）
    - 色・濁り・臭気・味のOK/NGボタンを狭め、2行2列のグリッド表示に変更（`.chlorine-judgements`を`@media (max-width: 640px)`で`display: grid; grid-template-columns: repeat(2, 1fr)`に）
    - **残留塩素濃度をリスト選択のみに変更（PC/Phone共通）**: 従来は自由入力の数値欄＋よく使う値のドロップダウンを併用していたが、入力ミスを防ぐため自由入力欄を廃止し、`CHLORINE_CONCENTRATION_OPTIONS`（`reports.js`）の先頭に`'0'`を追加した上でリスト選択のみにした。これだけはPhone幅限定ではなく全幅共通の変更（データ品質の話であり画面幅に関係ないため）
    - 「記録するボタンを押したら閉じる」件は、`Chlorine.jsx`の`handleSaved`が元々そのように実装済み（BKB・小泉本社のペア記録時のみ、意図的に続けて開く。2026-08-13実装）だったため、コード変更はしていない
    - 検証はPlaywrightでPhone幅（390×844）・PC幅（1280×900）の両方を確認。Phone幅では測定場所・検査者の入力、濃度「0」の選択、色/濁り/臭気/味の2行2列表示とOK/NG押下、写真未選択時（カメラ・フォルダのみ）と選択後（3アイコン＋撮影日）の両方を確認。PC幅は従来どおりのレイアウト（見出しあり・文字ボタン・4行縦並び）が変わっていないことを確認した
    - 実機（iPhone）フィードバック「OKボタンの位置がガタガタなのでX軸をそれぞれそろえて」を受けて追補修正（2026-08-18）: `.chlorine-judgement-label`が`width: auto`だったため、ラベルの文字数（色・味＝1文字／濁り・臭気＝2文字）によって隣のOK/NGボタンの開始X座標が行ごとにずれていた。固定幅`34px`に変更し、PlaywrightのboundingBoxでOKボタン4個のX座標が2列とも揃うことを確認して解消

135. **タスク詳細画面の配置見直し（2026-08-18）**: 「Phone幅でもスクロールを減らし、ステータス変更と保存の操作をひとまとめにしたい」という趣旨の依頼。`TaskDetail.jsx`を次のとおり変更した。
    - **ステータス**: フッタのボタン列（押すと即座に`onStatusChange`→即クローズ）を廃止し、1行目（担当者・期限の並びの右端、旧スパムボタンの位置）に`<select>`へ置き換えた。見出し「ステータス」は表示しない。選択しただけでは保存されず（自動保存廃止）、他の編集項目（担当者・期限・留意事項）と同じ`dirty`判定に合流させ、「保存」ボタンでまとめて反映する
    - **スパムの統合**: 独立していた「スパム」ボタン＋「移動/キャンセル」の確認フローを廃止し、ステータスの選択肢リストの末尾に区切り線（`<option disabled>`）＋「スパム」を追加した。選択しても確認は求めず、「保存」を押した時点で通常のステータス変更とスパム判定のどちらであるかを判定して反映する（スパムはサーバー側で自動的に「完了」へ上書きされるため、スパムを選んだ場合は`status`を送らず、`onUpdateTask`とは別に`onSpam`を呼ぶ2段階の内部実装。ユーザー操作としては「保存」1回で完結する）。スパムの選択肢自体は、従来のスパムボタンと同じガード条件（`onSpam`が渡されている・スパム未判定・未アーカイブ）のときだけ出す
    - **フッタ**: 「メール参照」を本文プレビュー欄の右肩（`<dd>`内の見出し行）へ移動し、フッタからは削除。フッタのボタン配置を左から「返信」→「日報に追加」→「保存」（1行目にあった保存ボタンを移設）とし、全体を右寄せにした
    - 上記に伴い、`TaskDetail`の`onStatusChange` propは未使用になったため削除し、`KanbanBoard.jsx`のローカルラッパー`handleStatusChange`と`<TaskDetail onStatusChange={...}>`の受け渡し、`Archive.jsx`の同名ラッパーと受け渡しも合わせて削除した（カンバンのドラッグ&ドロップは`KanbanBoard.jsx`本体の`onStatusChange`propを直接使っており影響なし）。使われなくなったCSS（`.task-detail-spam-btn`系、`.task-detail-footer-label`、`.task-detail-status`、`.status-btn`系）も削除した
    - 検証はPlaywrightでPhone幅（390×844）・PC幅（1280×900）のスクリーンショットに加え、①ステータスをリストで変更しても直後にPATCHが飛ばずモーダルも閉じないこと、②スパムを選んでも確認UIが出ないこと、③「保存」を押すと担当者・期限・留意事項とステータス変更が1回のPATCH（`{..., status: "対応中"}`）にまとまること、④スパムを選んで保存すると`{is_spam: true}`のPATCHが送られモーダルが閉じること、を確認した

136. **カンバンの担当者フィルターを「すべて」＋単一選択から、担当者ごとの独立トグルへ変更（2026-08-18）**: 「橋口」「西川」「岡田」の3チップ＋「すべて」ボタンだった構成を、「橋口」「西川」「岡田」「未割当」の4チップに変更し「すべて」は廃止した。既定は4チップとも「オン」（＝従来の「すべて」と同じ全件表示）で、チップを押すとその担当者のタスクだけ表示から外れる（`KanbanBoard.jsx`の`hiddenAssignees`というSetにトグルで出し入れし、`!hiddenAssignees.has(t.assignee || UNASSIGNED)`でフィルタ）。これにより、橋口・西川・岡田の3つをオフにすれば「未割当」だけを表示する、という組み合わせが新たにできるようになった（従来は「未割当だけを見る」手段が無かった）。`FilterBar.jsx`のprops（`selectedAssignee`/`onChange`の単一選択）を`hiddenAssignees`/`onToggle`に変更。検証はPlaywrightで、既定で4チップ・4カードとも表示、1チップずつオフにして対象カードが消えること、3チップをオフにして「未割当」だけが残ること、再度オンにすると戻ることを確認した
    - **実機フィードバックで追補修正（同日）**: iPhoneで「（担当未設定）」の文字数が長くヘッダが2行になってしまう不具合と、●の色を固定にしてほしいとの依頼を受けて調整。①チップの表示文字だけ「未設定」に短縮（内部の絞り込みは引き続きUNASSIGNED＝`（担当未設定）`の完全な値で行うため、`chipLabel()`で表示用に変換するだけにとどめ、フィルタ判定・他画面の担当者データには影響しない）。②●の色を橋口=黒（`--surface-inverse`）／西川=ブルー（`--color-primary`）／岡田=グリーン（`--status-done`）／未設定=グレー（`--text-muted`）の固定色に変更（`FilterBar.jsx`の`FIXED_CHIP_COLORS`。未知の担当者名が追加された場合は従来のハッシュ色にフォールバック）。あわせて、選択中（オン）のチップは緑地に対して●を常に白で塗りつぶす旧CSS（`!important`）を廃止し、オン・オフどちらでも指定色がそのまま見えるようにした（濃い地でも輪郭が沈まないよう薄い白リングのみ付与）

137. **日報一覧・カレンダー・詳細画面から自主点検の入力ウインドウへ直接入れるようにした（2026-08-18）**: 「チェックマークアイコンを押したらその日の自主点検を入力・変更できるようにしてほしい」との依頼。94〜96番でいったん実装した後、2026-08-13に「各専用画面（自主検査表・残留塩素）の入口に一本化する」方針で日報側のショートカットを撤去していたが、今回あらためて復活させる形で実装した。
    - **日報一覧・カレンダーのチェックマーク**: `ReportList.jsx`の`renderIconsRow1`が描くチェックマークアイコン（実施済み＝緑、当日以前で未実施＝黄色）を、owner（読み取り専用ロール）以外では実際にクリックできる`<button>`に変更し、押すとその日の`InspectionForm`（`src/components/InspectionForm.jsx`。自主検査表画面と共用の入力モーダル）を開くようにした。行・マス自体もタップで日報詳細を開く領域を持つため、アイコン側の`onClick`で`stopPropagation()`して行タップと衝突しないようにしている。**踏んだ点**: 実施済み行（リスト型・検索結果）の行全体は元々`<button className="report-row">`で作っていたため、中に別の`<button>`（チェックマーク）を入れると無効なHTML（button in button）になってしまう。行側を`role="button" tabIndex={0}`の`<div>`に置き換えて対応した（カレンダーのマス目・未入力行は元々この形だったため今回変更していない）。あわせて、キーボード操作でチェックマークにフォーカスしてEnterを押した際に、キーダウンが行側の`onKeyDown`にもバブリングして日報詳細への遷移が二重に発火しないよう、行側の`onKeyDown`に`e.target !== e.currentTarget`のガードを追加した。既存記録の編集に必要な自主点検レコード本体（従来は日付の有無だけをSetで持っていた）も、`inspections`という配列そのものを保持する形に変更し、`inspectionsByDate`（Map）で引けるようにした（`ReportList.jsx`）
    - **日報詳細画面のヘッダ**: `.report-head-right`（保存メッセージ・削除・×のグループ）に、チェックマークアイコン＋PC幅（769px以上）だけ「自主点検」の文字ラベルが付くボタンを追加した（`.icon-btn-inspection`/`.icon-btn-inspection-label`。`.icon-btn-archive`と全く同じ骨格）。開く前に`GET /api/report/inspections?date=`と`GET /api/report/closed-days?month=`でこの日の既存記録・休館日状態を先読みしておき（`ReportDetail.jsx`の`loadInspectionStatus()`）、`InspectionForm`の`existing`/`initialClosed`に渡す。owner（読み取り専用）には表示しない
    - **休館日との組み合わせについての既知の制約**: `POST /api/report/closed-days`は「その日に既に日報が登録されていれば400で拒否」する仕様のため、チェックマーク経由（＝必ず日報が存在する日）で開いた`InspectionForm`の「休館日」スイッチをオンにして保存しようとすると、サーバー側の400エラーがフォーム内にそのまま表示される（想定内の組み合わせではないため、UI側で選択肢自体を隠す対応はしていない）
    - 検証はPlaywrightで、①リスト型のチェックマークから開いて保存できること・保存後にフォームが閉じること、②カレンダー型のチェックマークから開いてもマスの日報詳細への遷移が起きないこと、③日報詳細ヘッダのボタンからも同じフォームが開くこと・PC幅でキャプションが見えモバイル幅ではアイコンのみになること、を確認した

138. **備品一覧画面: 略称表示・製品番号の非表示、在庫数の左に「出」「入」ボタンを追加。備品マスタ画面のホームボタンを廃止（2026-08-18）**: 「グルーピングしている備品名を略称にして製品番号は非表示に、在庫数の左にも出庫・入庫ボタンを置いて押した備品があらかじめ選ばれた状態でフォームを開けるようにしたい」との依頼。
    - **表示の変更（`Equipment.jsx`）**: 各行の見出し（`.equipment-stock-name`）を`item.name`から`item.short_name || item.name`に変更（略称が無い旧データへのフォールバック込み）。製品番号を表示していた`.equipment-stock-code`（`<span>{item.product_code}</span>`）は削除した
    - **行の「出庫」「入庫」ボタン**: 在庫数の左に、owner（読み取り専用ロール）以外だけ小さな2つのボタン（`.equipment-stock-action-btn`）を追加した。押すとその備品を選んだ状態で`EquipmentOutForm`/`EquipmentInForm`を開く（`Equipment.jsx`の`openTransactionForm(kind, itemId)`→`presetItemId` state→`<EquipmentInForm defaultItemId={presetItemId}>`/`<EquipmentOutForm defaultItemId={...}>`という新しい`defaultItemId` propで渡す）。当初はiPhone幅で1行に収めるためキャプションを「出」「入」の1文字に省略していたが、実機で見ると幅に余裕があったため、同日中の追補修正で「押しやすさを優先してフル表記に戻してほしい」との依頼を受け「出庫」「入庫」に戻した（タップ領域の高さ・左右余白も少し広げた）
    - **両フォームの初期選択ロジックを修正**: 従来、新規記録時は`existing?.item_id || trackedItems[0]?.id || ''`で**常に一覧の先頭の備品が無言でデフォルト選択されていた**（ヘッダの「出庫」「入庫」ボタンから開いても備品欄が空欄に見えなかった）。今回`trackedItems[0]?.id`のフォールバックを廃止し`existing?.item_id || defaultItemId || ''`に変更したため、**ヘッダのボタン（`defaultItemId`を渡さない）から開くと備品欄が本当に空欄から始まる**ようになった（依頼文の「ヘッダの出庫・入庫ボタンを押した場合は備品はブランクとします」に対応。同時に選択肢の先頭へ`<option value="" disabled>選択してください</option>`を追加）。`EquipmentOutForm`側は、テナント選択時に紐づく備品（`default_item_id`）へ自動的に上書きする仕組みがあるため、`defaultItemId`で開いた場合もその上書きが起きないよう`itemTouchedRef`の初期値に`Boolean(defaultItemId)`を追加した
    - **備品マスタ画面（`EquipmentItems.jsx`）のホームボタンを削除**: 「ホームボタンは不要」との依頼どおり、機能ヘッダの`leading`（`.icon-btn-home`→`/equipment`）を丸ごと削除した。`FeatureHeader`は`leading`/`title`/`filters`のいずれも無いと左側のブロック自体を描画しない作りのため、右側の`actions`（カテゴリ・備品を追加）は`margin-left: auto`だけで従来どおり右寄せのまま表示される（CSS変更不要）
    - 検証はPlaywrightで、①一覧の見出しが略称のみ（括弧書き無し）で製品番号が表示されないこと、②行の「出」ボタンを押すとその備品が選択された状態でフォームが開くこと、③ヘッダの「出庫」ボタンでは備品欄が空欄のまま開くこと、④備品マスタ画面にホームボタンが無いこと、を確認した

139. **備品一覧の明細表の列はみ出し修正、日報カレンダーの「1回クリックしか効かない」不具合修正、自主点検アイコンを日報の有無に関わらず表示（2026-08-19）**: 実機フィードバックを受けた3件の修正。
    - **備品一覧の明細表（`Equipment.jsx`/`Equipment.css`）**: 設置先（テナント名・共用部の場所名）が長いと`white-space: nowrap`の他の列（出庫・入庫・残・理由・担当）を画面外へ押し出し、出庫の途中で表が切れて見えなくなっていた。設置先セルに`.equipment-txn-loc`（`max-width: 6em; overflow: hidden; text-overflow: ellipsis`）を追加してその列だけ省略表示にし、`title`属性で全文を長押し・ホバーで見られるようにした。他の列は短い固定値のため従来どおり実幅のまま。iPhone幅（390px）でPlaywright実測し、出庫・入庫の見出しがラップ幅内に収まる（横スクロール無しで見える）ことを確認した
    - **日報カレンダー: 未入力の日を1回開くと、以後どの日も開けなくなる不具合（`ReportList.jsx`）**: `handleCreateAndOpen()`が、多重タップ防止用の`creating`フラグを**失敗時にしか`false`へ戻していなかった**（`catch`節のみ。成功時のパスには無かった）。そのため未入力の日を1回でも正常に新規作成→表示できると、以後`if (isOwner || creating) return`の早期returnで**永久にどの未入力の日もクリックが効かなくなる**（リスト型・カレンダー型とも影響）。`try/finally`にして成功時も必ず`creating`を戻すよう修正した。ユーザー報告の「1日・7日・8日をクリックしても開かない。先ほど一度は開いていた」は、DB照会（`daily_reports`/`closed_days`）でこの3日にデータが一切無いことを確認したうえで、データ起因ではなくこのフラグの取り違えが原因と特定した
    - **自主点検アイコンが日報の無い日には出ていなかった件（`ReportList.jsx`のカレンダー型）**: 自主点検の実施記録は日報とは独立したデータにも関わらず、カレンダーのマス目では`{r && renderIconsRow1(...)}`と**日報がある日にしかアイコン自体を描画していなかった**ため、未入力の日（＝チェックマークで記録したい本来の対象日）に黄色い「未実施」バッジが出ない状態になっていた。`r &&`のガードを外し、日報の有無に関わらず常にアイコンを描画するよう変更（リスト型・検索結果は今回対象外。カレンダー型のみの報告だったため）。あわせて`renderIconsRow1`の黄色ハイライト条件に`!closed`を追加した（休館日は本来点検不要な日のため、日報が無くても黄色で急かさないようにする。従来は日報がある日でしか呼ばれておらず休館日と同時に成立しなかったため気づかれていなかった潜在バグ）
    - 検証はPlaywrightで、①未入力の日にも黄色い自主点検アイコンが出ること（8月1〜19日=過去/当日ぶん19件を確認）、②未入力の日を1回開いて閉じたあと、別の未入力の日も問題なく開けること（従来バグの再現・修正確認）、を行った

140. **詳細画面全般のフォントサイズ拡大／違反車両画面の必須化・リスト選択・レイアウト／備品出庫入庫フォームのレイアウト／日報の作業記録に枠／時刻入力のテンキー化（2026-08-19）**: 実機フィードバックをまとめて受けた大きめの改修。5点。
    - **詳細画面全般のフォントサイズ拡大**: Chlorineの色/濁り等ラベル・TaskDetailの本文プレビューが読みやすいとの評価を受け、それらと同じ体感（`--fs-md`=15px）に揃えた。共通クラス`.ui-field > span`/`.ui-field > label`/`.ui-label`（`src/styles/ui.css`。備品・自主点検フォーム等で共用）と`.report-field > span`（`Dashboard.css`。日報詳細・残留塩素・違反車両詳細で共用）を`--fs-sm`(13px)→`--fs-md`(15px)に変更。影響範囲が広い共通トークンのため、Playwrightで残留塩素・備品出庫入庫・違反車両詳細・日報詳細の各モーダルを目視確認し、折り返し崩れが無いことを確認した
    - **違反車両画面（`ReportParkingViolations.jsx`＝日報詳細のカード、`ParkingViolationDetail.jsx`＝`/reports/parking`の明細モーダル）**:
      - **所有会社・訪問先を必須に**: 空欄のときはオレンジ枠（`.is-required-empty`）で入力を促す。明示的な「保存する」ボタンを持つ`ParkingViolationDetail.jsx`は保存時に空欄なら`400`扱いで弾く（エラー文言に「不明な場合は「（不明）」と入力」を明記）。自動保存の`ReportParkingViolations.jsx`側は保存を止める操作（明示的な送信ボタン）が無い構造のため、視覚的な必須表示のみで保存自体はブロックしない
      - **地域・メーカー・車種・所有会社をリスト選択に**: 両画面とも`<input list>+<datalist>`（HANDOFF既知のSafari不具合。備品側は2026-08-12に`Combobox.jsx`へ置き換え済みだったが違反車両側は未対応だった）から`Combobox.jsx`へ置き換えた。ナンバーだけは対象外（依頼文に無いため据え置き。datalistのまま＝既知のSafari不具合が残る点は要観察）。`ParkingViolationDetail.jsx`は元々候補データを取得していなかったため、`ReportParkingViolations.jsx`と同じ「全期間の履歴を取得→地域/メーカー/車種/所有会社をユニーク化」処理を追加した
      - **レイアウト**: 地域+ナンバー、メーカー+車種をそれぞれ1行2項目で確実に横並びにした。`ReportParkingViolations.jsx`側は`.parking-card-row > *`に`flex:1`を付与（素の`<input>`でもCombobox化後の`.ui-combobox`でも効くよう子要素の種類を問わない指定にした）。`ParkingViolationDetail.jsx`側は新しい修飾クラス`.report-fields.is-halves`（`.report-field`に`flex:1 1 0`を付与。他画面で使う無印の`.report-fields`には影響しないようスコープした）
    - **備品の出庫・入庫フォーム（`EquipmentOutForm.jsx`/`EquipmentInForm.jsx`）**:
      - **日時入力のはみ出し修正**: `<input type="datetime-local">`はSafari等で内部の年月日時分の表示がwidth指定を無視してボックス右端からはみ出すことがある。`input.ui-input[type="datetime-local"] { max-width:100%; font-size: var(--fs-base) }`を追加（`ui.css`）。実機Safariでの最終確認はできていないが、Chromiumでの計測ではモーダル幅に収まることを確認した
      - **数量＋担当者を1行に**: 新しい汎用クラス`.ui-field-row`（`ui.css`。`.ui-field`を2つ横並びにする）を追加し、両フォームに適用
      - **備考を1行分の高さに**: 既定の`.ui-textarea`は`rows`指定によらず`min-height: calc(var(--control-h)*2)`（2行分）を強制していたため、`rows={1}`だけでは縮まなかった。新しい修飾クラス`.ui-textarea.is-compact`（`min-height: var(--control-h)`）を追加して適用
    - **日報の作業記録に枠（`Dashboard.css`の`.entry-row`）**: 同画面の違反車両カード（`.parking-card`）と同じ書式（`border: 1px solid var(--border-strong); background: var(--bg-muted); border-radius: var(--radius-control); padding: var(--space-2)`）を適用し、作業記録1件ごとの区切りを明確にした
    - **時刻入力のテンキー4桁化（新規`src/components/TimeInput.jsx`）**: モバイルのネイティブ`<input type="time">`はダイアル式の操作が煩わしいとの依頼を受け、数字4桁（例:"0913"）を入力してフィールドを離れると"9:13"と解釈するテキスト入力に置き換えた。value/onChangeの型は`<input type="time">`と同じ`'HH:MM'`文字列にしてあるため、呼び出し側（`ReportDetail.jsx`の開始・終了・作業記録の時刻。**アプリ内で`type="time"`を使っていたのはこの3箇所のみ**）は状態管理を変更せず差し替えられた。解釈ルールは「末尾2桁=分、それより前=時（3桁以下は先頭0埋め）」。時23・分59を超える入力はフィールドを離れる際に`.is-invalid`（赤枠）でエラー表示し、保存はしない。**`datetime-local`（出庫・入庫日時、測定日時等）は対象外**（依頼文の例が常に時刻のみのHHMM形式だったため、日付込みの入力までは置き換えていない。今後必要なら別途検討）
    - 検証はPlaywrightで、①TimeInputへの"0913"入力→blurで"09:13"表示、②"9999"入力→blurで`.is-invalid`付与、③備品出庫フォームの日時入力がモーダル幅に収まる・数量と担当者が同じ行・備考欄が1行の高さ、④違反車両詳細の地域+ナンバー・メーカー+車種が同じ行・地域欄でCombobox候補が出る・所有会社空欄での保存がエラーになる、⑤作業記録行に枠線と背景色が付く、⑥フォント拡大後も残留塩素・備品フォームで折り返し崩れが無い、を確認した

141. **違反車両「＋」を常に新規入力に、日報の開始・終了を1行に、備品出庫入庫の日時はみ出しをネイティブ部品ごと置き換え（2026-08-19）**: 140番の実機フィードバック後、さらに実機で確認した3件の修正依頼。
    - **違反車両一覧の「＋」が当日の既存データを表示していた件（`ReportParkingViolations.jsx`/`ParkingViolations.jsx`）**: `/reports/parking`の「＋」は本日の日報IDに紐づく違反車両を`ReportParkingViolations`でそのまま表示する作りだったため、同日に既に記録済みの違反車両があると、押すたびにその一覧（＝修正画面）が出ていた。`ReportParkingViolations`に`filterIds`（指定時はこのidの一覧に含まれる記録だけを表示。未指定＝従来どおり全件表示）と`onCreated`（新規作成時にidを通知）を追加。`ParkingViolations.jsx`側に`quickAddIds` stateを設け、「＋」を押すたびに`[]`へリセットしてから`filterIds={quickAddIds}`として渡すことで、押すたびに必ず空の新規入力から始まり、その回に追加した分だけが見えるようにした（既存の記録はモーダルの外＝一覧画面では従来どおり見える。データの削除・非表示化はしていない）
    - **日報詳細の開始・終了を1行に（`ReportDetail.jsx`）**: 従来は作業者（午前/午後）と開始・終了の4項目が同じ`.report-fields`（flex-wrap）に並んでおり、幅によっては開始と終了が別の行に分かれることがあった。開始・終了だけを別の`.report-fields`に分け、140番で追加済みの`.report-fields.is-halves`（`ParkingViolationDetail.jsx`で先行導入）を適用して常に2等分の1行に収まるようにした
    - **備品出庫・入庫フォームの日時はみ出し（再修正。`EquipmentOutForm.jsx`/`EquipmentInForm.jsx`）**: 140番で行った`<input type="datetime-local">`へのCSS調整（`max-width`/`font-size`）は実機（Safari/WebKit）で改善が無いとの報告を受けた。この環境のPlaywright（Chromium）では該当のネイティブ部品の内部セグメントのレンダリング崩れを再現できずCSSの検証ができないため、CSSでの調整を諦め、新規`src/components/DateTimeInput.jsx`で`<input type="date">`と既存の`TimeInput`を横並びにした自作の複合部品に置き換えた。value/onChangeは既存の`occurredAt`（`toDateTimeLocal()`が返す`'YYYY-MM-DDTHH:MM'`文字列）と同じ形式のまま据え置いたため、フォーム側の保存処理は変更していない。横並びの幅配分は`.ui-field-row`（140番で追加済み）を流用し、素の`<input>`同士でも縮むよう`.ui-field-row > input { flex:1 1 0; min-width:0 }`を追加した。**iPhone実機での最終確認はまだ**（ネイティブ部品自体を使わない構成に変えたため理論上ははみ出さないはずだが、Chromium環境では実機のSafari特有の不具合を直接再現できていたわけではないため要注意）。残留塩素フォーム（`ChlorineForm.jsx`）の`datetime-local`は今回対象外（不具合報告が無いため据え置き）
    - 検証: `npm run lint`・`npm run build`が通ることを確認。日時入力については、実際のDOM幅計算（`.ui-field-row`内で`<input type="date">`と時刻入力が均等に縮み、340px幅のコンテナ内でも右端がコンテナ幅を超えないこと）をPlaywrightで直接計測して確認した。日報の開始・終了の1行化、違反車両「＋」の空欄化は既存のCSSクラス・実装パターンの再利用のためコードレビューでの確認に留めた

142. **ヘッダー上部のモヤ修正、詳細画面全般の背景をグレーに、違反車両（新規登録・一覧・更新）の画面調整、作業定型文のホームボタン廃止（2026-08-19）**: 実機フィードバック（スクリーンショット添付）を受けた6件の修正。
    - **アプリヘッダー上部のモヤ（`index.html`）**: 添付のiPhoneスクリーンショットで、ステータスバー付近（時刻・電波・バッテリー表示の帯）にモヤ（ブラー）が掛かり、ロゴ・タイトルの上端がぼやけて見えていた。自前のCSSにはblur/backdrop-filterが一切無いため、原因は`apple-mobile-web-app-status-bar-style="black-translucent"`（ホーム画面PWAの背景色をノッチの裏側まで拡張するため2026-08-04頃から設定済み）によるiOS標準の半透明ブラー処理と判断し、`black`に変更した。`black`はステータスバー分の領域を確保する代わりにブラーが掛からない（`env(safe-area-inset-top)`は0になるが、`.app-header`の`calc(var(--space-2) + env(safe-area-inset-top))`はそのままで実害は無い）。**この不具合はこのPlaywright/Chromium環境では再現できていない**（iOS標準のネイティブ描画のため）ため、実機での最終確認が必要
    - **詳細画面全般の背景をグレーに**: 残留塩素画面の色/濁り欄・タスク詳細の本文プレビューは読みやすいとの評価だったフォントサイズとは別に、モーダル・カードの地色が入力欄と同じ白（`--bg-surface`）で、入力欄がどこにあるか分かりにくいとの指摘。`.ui-modal`（`ui.css`。備品出庫入庫・違反車両詳細・自主点検・残留塩素等のモーダル全般）、`.task-detail-modal`とその固定ヘッダー・フッター（`KanbanBoard.css`。タスク詳細）、`.report-card`（`Dashboard.css`。日報詳細・違反車両カード・作業定型文等）の背景を`var(--bg-muted)`（薄いグレー）に変更した。入力欄（`.ui-input`等）は引き続き白のため、地色との対比で際立つ
    - **違反車両の新規登録画面（`ReportParkingViolations.jsx`/`ParkingViolations.jsx`）**: 「撮影して追加」ボタンを`btn-plain`（枠のみ）から`btn-primary`（ブルー）に変更して目立たせた。クイック登録モーダルの見出しは「違反車両を記録（本日 yyyy/mm/dd）」から日付のみに省略した（本文側に黄色枠の「違反車両」見出しが別途あるため重複を避けた）
    - **違反車両の一覧画面の明細（`ParkingViolations.jsx`）**: 分類タグ（無断駐車等）を1行目の右側（日付・ナンバーの右上）へ移動し、日報へのジャンプボタン（アイコンのみ）を削除した。結果、通常は「1行目=日付・ナンバー＋分類タグ」「2行目=所有会社・メーカー・車種」の2行構成になる（補足欄がある記録はそのぶん行が増える）。ジャンプボタン削除に伴い`navigate`・`IconClipboard`の未使用importも削除した
    - **違反車両の更新画面（`ParkingViolationDetail.jsx`）**: 
      - タイトルの日付表示（読み取り専用）を廃し、本文に編集可能な「日付」欄（`<input type="date">`）を追加した。保存時に`checked_at`として送信するようworkerの`handleParkingUpdate`（`worker/lib/reports.js`）に受け口を追加（不正な日付は無視して既存値を保つ）。日付が空のままの保存はブロックする
      - 地域・ナンバー・メーカー・車種・所有会社の見出し（`<span>`）を削除し、既存のplaceholder表示（薄い色の案内文字）だけで示すようにした。ナンバー欄は見出しが無くなる代わりに`aria-label`を付けた（Comboboxは元々見出しを持たない他画面の使い方に揃え、追加のprops拡張はしていない）
      - 所有会社欄の「※必須。不明な場合は「（不明）」」の注釈文言を削除（見出しごと削除したため自然に消えた。必須である旨は保存時のエラーメッセージに残るオレンジ枠と保存エラー文言で引き続き伝わる）
      - 違反区分のチェックボックス・文字を拡大。共通クラス`.parking-violation-chip`は日報詳細のカード側でも使うため直接は変えず、この画面専用の修飾クラス`.parking-violation-chip.is-lg`（`Dashboard.css`。文字は見出しと同じ`--fs-md`、チェックボックスは18×18pxに拡大）を新設して適用した。**→ 2026-09-28（274番）にさらに拡大し、続く275番で日報詳細のカード側にも同じ見た目を広げた**（これでもiPhoneでは押しにくいとの指摘。18→22px、1項目ずつ枠で囲って高さ44px以上のタップ領域に）。**このとき`.is-lg`は役目を終えたので廃止し、基底クラス`.parking-violation-chip`／`.parking-card-violations`へ統合してある**
      - 補足欄の高さを`rows={3}`→`rows={1}`にして1行分に縮めた（`.chlorine-note-field textarea`には元々rows以上の高さを強制するCSSが無いため、rows変更のみで縮んだ）
    - **作業定型文の画面（`ReportTemplates.jsx`）**: 依頼どおりホームボタン（`FeatureHeader`の`leading`）を削除。未使用になった`useNavigate`・`IconHome`のimportも削除した
    - 検証: `npm run lint`・`npm run build`が通ることを確認。実際のビルド後CSSを読み込んだ静的HTMLをPlaywrightでスクリーンショットし、①違反車両一覧の明細が2行構成で分類タグが右上にあること、②モーダルの地がグレーで白い入力欄・日付欄が際立つこと、③違反区分チェックボックスが拡大されていること、④「撮影して追加」ボタンがブルーになっていること、を目視確認した。**ステータスバーのモヤ修正は実機（iOS Safari/ホーム画面PWA）でのみ最終確認できる**点に注意

143. **違反車両の更新画面に時刻の訂正欄を追加（2026-08-19）**: 142番で日付を訂正できるようにしたが、時刻もテンキーで独立して訂正したいとの追加依頼。
    - `src/lib/reports.js`に`jstTimeOnly(iso)`を追加（`jstDateOnly`の時刻版。ISO文字列→JSTの`'HH:MM'`）。`ParkingViolationDetail.jsx`に`checkedTime` state（初期値は`jstTimeOnly(violation.checked_at)`）を追加し、時刻専用のテンキー入力部品`TimeInput.jsx`（140番で追加済み。日報の開始・終了と同じ「4桁入力→"HH:MM"解釈」方式）を「日付」欄の隣に`report-fields is-halves`で横並び配置した。**→ 2026-09-28（274番）に`.parking-datetime-row`（「日時」ラベル＋日付＋時刻を1行）へ組み替えている**
    - 保存時は`checked_at`を`` `${checkedDate}T${checkedTime || '00:00'}:00+09:00` ``として送る（時刻が空のままなら0:00として扱う）。workerの`handleParkingUpdate`は142番で`checked_at`を受け付けるようすでに対応済みのため、worker側の変更は不要だった
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを読み込んだ静的HTMLで日付欄と時刻欄が横並びでモーダル幅に収まることをPlaywrightで確認した

144. **日報の既定表示をカレンダーに、カレンダーの担当者表示をアバターマークに、残留塩素一覧を日付単位のカードに、備品カテゴリ見出しを拡大、違反車両カードの背景を白に（2026-08-19）**: 実機フィードバックを受けた5件の調整。
    - **日報の既定表示をカレンダーに（`ReportList.jsx`）**: `view` stateの初期値を、sessionStorageに明示的に`'list'`が保存されているとき以外は`'calendar'`にした（以前は逆で、`'calendar'`が保存されているとき以外は`'list'`だった）。タブ内で一度リスト型に切り替えればそれ以降はリスト型のまま保持される挙動（既存のsessionStorage方式）はそのまま
    - **カレンダーの担当者表示をアバターマークに（`ReportList.jsx`）**: セル内の「西川｜岡田」という文字表示を、カンバンのタスクカードと同じ丸いマーク（`.avatar` + `assigneeInitial`・`assigneeColor`。`src/lib/format.js`からimport）に変更した。色もタスクカードと完全に同じ関数で決めているため必ず一致する。午前・午後の担当者が同一人物なら1つだけ表示する`renderCalendarWorkers()`ヘルパーを追加。リスト型・検索結果・日報詳細の担当者表示（文字のまま）は今回の対象外（依頼が「カレンダーの日の枠の中」に限定されていたため）
    - **残留塩素一覧を日付単位のカードに（`Chlorine.jsx`）**: 従来は施設（BKB／小泉本社）ごとに別の行だったが、月内グループをさらに測定日でグループ化し、1日分の記録を1行にまとめて、各施設の結果を横並びの小さなカード（`[BKB 0.10] [小泉本社 0.01]`）で表示するようにした。カード1つ1つが個別にクリック可能で、そのレコードの編集モーダルを開く（従来は行全体がクリック対象だったが、1行に複数施設が並ぶため施設カード単位のクリックに変更）
    - **備品カテゴリ見出しを拡大（`Equipment.css`）**: 「蛍光灯20」等のカテゴリ見出し（`.equipment-stock-group-head`）が備品名より一段控えめ（`--fs-md`・`--text-muted`）だったのを、備品名（`.equipment-stock-name`）と同じ大きさ・濃さ（`--fs-xl`・`--text-strong`）に揃えた
    - **違反車両カードの背景を白に（`Dashboard.css`の`.parking-list-row`）**: ページの地（`--bg-app`）と近い色（`--bg-muted`）でメリハリが無いとの指摘を受け、白（`--bg-surface`）に変更した。枠線（border）は従来どおり残るため、カード同士の区切りは引き続き分かる
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを読み込んだ静的HTMLをPlaywrightでスクリーンショットし、①カレンダーセルの担当者が丸いマークで表示され同一人物は1つにまとまること、②残留塩素の明細が1日1行で施設カードが横並びになること、③備品カテゴリ見出しが備品名と同程度の大きさになること、④違反車両カードが白背景になること、を目視確認した

145. **調査: あおば薬局（BCH04036@nifty.com）宛の返信（8/19 11:02）がタスクに反映されていない件（2026-08-24。解決済み）**: ユーザーから「BCH04036@nifty.com様からのメールが反映されていない」との指摘。共有Gmail（eiwa.public@gmail.com）を`from:`・`in:anywhere`・`includeTrash`・件名検索等で検索したが見つからず（**注: `in:spam`を明示的に含めた検索は実施していなかった**。Gmail検索・Gmail APIの`q`検索は既定でスパム・ゴミ箱を対象外にするため、`in:spam`を付けない限りいくら条件を変えても見つからない）。調査の過程で同日同時刻（2026-08-19 11:02:39 JST）にゴミ箱入りのFAX受信メールが1件見つかり当初はこれかと推測したが、ユーザー提示のスクリーンショットで無関係の別件と判明（訂正済み）。**最終的にユーザー自身がeiwa.public@gmail.com側で確認したところ、あおば薬局からの返信（件名「RE: 9月 定期清掃のお知らせ」・9/5(土)で定期清掃日程を確定する内容）は「迷惑メール（スパム）」フォルダに入っており、ユーザーが救出（スパム解除）して解決した**。取得パイプライン（`worker/lib/gmail.js`の`listMessageIds`）もGmail APIの`q`検索をそのまま使っており`in:spam`を含めていないため、**Gmail自身がスパム判定したメールは自動取得の対象に一切乗らず、業務外判定（AI）以前の問題として静かに消える**という、これまでの「業務外誤判定」（133番）とは別種の取りこぼし経路が実際にあることが確認できた。タスク`f9bad391-c989-4fd9-849a-b1aa94e33749`には返信内容を手動反映済み（ステータスは未処理のまま維持、ユーザー指示）。**今後の検討事項**: パイプラインでスパムフォルダも定期的に確認する仕組みを追加するかどうか（追加する場合、実際の迷惑メールをタスク化しないための追加フィルタが必要になり実装コストが伴うため、まずは「時々スパムフォルダを人の目で確認する」運用でよいか要相談）
146. **PC版ヘッダーにショートカットメニューを追加（2026-08-24）**: 「PC版のみ、タイトルヘッダーの中央あたりにタスク｜日報｜備品｜自主検査｜違反車両｜残留塩素へ直接ジャンプできるボタンバーを配置してほしい」との依頼。`AppHeader.jsx`に`NAV_ITEMS`（6項目・パス・ラベル）を定義し、`.app-header-left`（ロゴ・機能名）と`.app-header-right`（ユーザー名・ハンバーガー）の間に`<nav className="app-header-nav">`を追加した。`.app-header`は`justify-content: space-between`のflexのため、3つ目の要素を挟むだけで左右の間のおおよそ中央に来る（依頼文の「中央あたり」と表現が合致するため、grid化などの厳密な中央寄せはしなかった）。現在地に応じて`is-active`を付ける（`/`と`/reports`は完全一致、それ以外は前方一致）。タスク（`/`）は owner（小泉産業様）には表示しない — `App.jsx`の`RequireStaff`ガードにより結局`/reports`へ送り返されるだけのため、既存のハンバーガーメニューでの扱い（ownerには「カンバン」等のタスク管理系メニューを出さない）に揃えた。モバイル幅（768px以下）は`.app-header-user`と同じく非表示にし、既存のハンバーガーメニューからの遷移だけを使う（依頼どおりPC版のみの対応）。検証は`npm run lint`・`npm run build`に加え、ビルド後CSSを使った静的HTMLをPlaywrightでスクリーンショットし、PC幅（1280px）でナビが表示・中央寄り・現在地がハイライトされること、モバイル幅（390px）で非表示になることを確認した

147. **取得パイプラインが迷惑メール（Gmailのスパム判定）も対象にするよう変更（2026-08-24）**: 145番の根本原因（Gmail自身のスパム判定により自動取得の対象から漏れる）を受け、「現状は件数が多くないので迷惑メールも見るようにしてほしい」との依頼。`worker/lib/pipeline.js`の取得クエリを`in:inbox`から`{in:inbox in:spam}`（Gmail検索のOR構文）に変更した。`after:`/`newer_than:`とのAND条件が正しく組み合わさることは、実際のGmail（Gmail MCP経由）で`{in:inbox in:trash} newer_than:14d`を試し、ゴミ箱ラベルのメッセージも一覧に含まれることを確認して検証済み（この時点でスパムフォルダは空だったため`in:spam`自体の直接実証はできなかったが、同じOR構文のため同様に機能するはず）。スパムに振り分けられた本物の業務メールが取りこぼされる問題は解消される一方、実際の迷惑メールも既存の「業務外」AI分類を通るため、これまでどおり除外される（分類コストは増えるが、現状の件数であれば許容範囲とユーザー確認済み）。`getMessage()`（`worker/lib/gmail.js`）はメッセージの`labelIds`を参照せず、取得元がINBOXかSPAMかで処理を分岐する箇所も無いため、変更はクエリ1行のみで完結する。検証は`npm run lint`・`node --check worker/lib/pipeline.js`

148. **FileMaker日報データ（2014-04-01〜2026-07-31）の本番移行（2026-08-25）**: 現行FileMaker（`koizumi-report.fmp12`）から書き出したXML（FMPXMLRESULT形式・3583件）を解析し、移行可否の判断と実行を依頼された。**2026年8月分は当システムへ並行入力中のため明示的に除外**（移行対象は2026-07-31まで）。
    - 分析の結果、`report_date`は「開始日/終了日」ではなく「日付」欄から採る、作業者は discrete な「作業者AM/PM」欄より自由記述の「作業者」結合欄（例:「午前：岡田　午後：西川」）の方が実態を反映している（1430/3583件で不一致）、重複日付（53件超、一部4件重複）は entries 件数最多のレコードを主として他レコードの記録を統合、といった移行方針を確定し、`scripts/import-daily-reports-xml.mjs`（一回限りの移行ツール。`--dry-run`・`--emit-sql=<dir>`モード対応）を作成してmainへコミット済み。年ごとのSQLファイルを生成し、Supabase MCPの`execute_sql`で年単位に本番投入した（3496件の日報・4104件の作業記録）
    - **投入中に2つの事故が発生し、いずれも本番データ照合で発見・是正した**: ①バックグラウンドサブエージェントによる投入が「ワーカー再起動」で中断され、2025年は日報284件のみ投入済みで作業記録538件が0件のまま欠落 → 元データから作業記録のみを再投入して復旧。②2026年分の残存9件を確認したところ、本来1〜7月のはずが全て**8月（8/3〜8/19）のデータ**だった（サブエージェントが`--until`の範囲指定を無視して投入したものと判明）。**ユーザーが明示的に除外を指示していた期間**のため直ちに削除し、正しい2026年1〜7月分（170件・entries 324件）を再投入した
    - 最終検証（年ごとの件数照合・総件数3496/4104・日付範囲2014-04-01〜2026-07-31・2026-08-01以降が0件であること）はいずれも一致を確認済み。既知の限界: ①同日重複レコードの統合は完全一致文字列でのみ重複排除するため、言い回しが違う同一事象の記録が稀に重複して残る（約41日分。データの欠落や誤りではなく多少の冗長性のみ）、②「作業者」結合欄が解析できずdiscrete欄にフォールバックした日が46日、③2016〜2018年は元データ自体に項目別の作業記録が存在せず（作業者・時間のみ）entries 0件（バグではない）

149. **移行済み日報データに対応する自主検査表・休館日の一括投入（2026-08-25）**: 148番に続き、「日報の入力があった日は自主検査が全件OK」「初回日報以降で日報入力の無い日は休館日」として2026年7月まで一括投入する依頼。
    - `fire_inspections`は「全件OK（すべて良好）」を`all_clear=true`かつ`items='{}'::jsonb`（不備のみを保持する設計のため空＝不備なし）で表す実装（`worker/lib/reports.js`の`handleInspectionSave`）と一致させ、`building='BKB'`固定（小泉本社との切替UIは廃止済みのため実運用はBKBのみ）で、`daily_reports`に存在する`report_date`ごとに1件ずつSQLで直接INSERT（`ON CONFLICT (building, inspected_on) DO NOTHING`）した
    - 休館日は`closed_days`（`closed_on`のみのシンプルな日付テーブル。PK）に、`generate_series('2014-04-01','2026-07-31','1 day')`のうち`daily_reports`に該当日が無い日を全てINSERTした
    - 検証: 自主検査表の投入件数（3496件、全件`all_clear=true`かつ`items`が空）が日報件数と完全一致、休館日の投入件数（1009件）と日報件数の合計（4505件）が対象期間の暦日数（2014-04-01〜2026-07-31）と完全一致することを確認済み

150. **日報の担当者マークをタスク側フィルタの固定色に統一（2026-08-25）**: 移行データ投入後、担当者マーク（橋口・西川・岡田）の丸い色がタスク画面の担当者フィルタチップの色と揃っていない（`ReportList.jsx`のカレンダー型は`assigneeColor`のハッシュ色、タスク側`FilterBar.jsx`は3名だけ固定色という食い違いがあった）との指摘。`FilterBar.jsx`にあった`FIXED_CHIP_COLORS`（橋口=`--surface-inverse`／西川=`--color-primary`／岡田=`--status-done`）を`src/lib/format.js`の`assigneeColor`本体に集約し、既知の3名はこの固定色を返し、それ以外は従来どおりハッシュ色にフォールバックするようにした。`assigneeColor`を直接呼んでいる`ReportList.jsx`（カレンダー型担当者マーク）・`TaskCard.jsx`（カンバンのアバター）は変更なしでこの固定色を受け取るようになり、`FilterBar.jsx`側は「未設定」の個別処理だけを残して重複していた色マップを削除した。検証: `npm run lint`・`npm run build`が通ることと、Node上で`assigneeColor('橋口'|'西川'|'岡田')`が意図した固定色を返し、それ以外の名前（旧FileMaker表記の「橋口ｍ」等）は従来のハッシュ色にフォールバックすることを確認した

151. **【障害】2026年8月分の実データ誤削除と復旧（2026-08-25）**: 148番の移行事故対応で「2026年8月分は誤って投入された移行データ」と判断し`daily_reports.report_date >= '2026-08-01'`をまとめて削除したが、**実際にはこの9日分（8/3〜8/6・8/10・8/12・8/17〜8/19）は既に本番で実入力されていた本物の日報だった**（8/6の勤務時間が15:10〜15:15という非定型な値だったことが後から判明の決め手になった。FileMaker側の同日データは09:00〜18:00で内容が一致していなかった）。`parking_violations.report_id`は`daily_reports(id)`に`ON DELETE CASCADE`で紐づいているため、日報の削除と同時にこの期間の**違反車両記録も連動削除**されてしまっていた。
    - ユーザーからの指摘で発覚。SupabaseプロジェクトはOrganizationが**freeプラン**で自動バックアップ・ポイントインタイム復元が無いため、削除前の状態への正規の復元手段は無い（`get_organization`で確認）
    - ユーザー了承のもと、フォールバックとして元のFileMaker XML（`koizumi-report.fmp12`のエクスポート）に含まれていた2026年8月分の記録（8/1・8/3〜8/8・8/10・8/12・8/17〜8/22の15日・entries 32件）を投入した。**これは実入力の内容そのものではなく、あくまで別経路（FileMaker）の近似データ**である点をユーザーに明示済み。**違反車両（parking_violations）はFileMaker側に対応するデータが無いため一切復旧できておらず、恒久的に失われている**
    - 再発防止のため`scripts/import-daily-reports-xml.mjs`に`--from=YYYY-MM-DD`オプションを追加し、既存の移行済み期間と重ならない範囲だけを狙って再移行できるようにした（`--until`のみだと後から一部期間だけ再投入する際に全期間を再生成する必要があった）
    - **教訓**: 本番データを「移行由来か実入力か」で判断する際は、削除前に必ず①該当行の`created_at`（挿入時刻）、②他テーブルからの参照有無（今回の`parking_violations`のように`ON DELETE CASCADE`で連鎖削除されるものが無いか）を確認してから消すこと。件数や値の見た目（生成日時のパターン等）だけで判断しない
    - **追記（152番の結果を受けて）**: 「違反車両はFileMaker側に対応するデータが無いため復旧不可」と書いたが、これは日報（koizumi-report.fmp12）のXMLに限った話で、不正駐車専用のFileMakerテーブルには対応データがあった。152番の全件移行により、消えた8/3〜8/19のうち**8/3・8/6の2件のみ**結果的に復旧できた（この2日はFileMaker側にも記録が残っていたため）。8/4・8/5・8/10・8/12・8/17〜8/19分の違反車両記録は依然として復旧不可のまま

152. **不正駐車データの全件移行（2026-08-25）**: 別のFileMaker XMLエクスポート（不正駐車専用テーブル。320件）から`parking_violations`への全件移行を依頼された。
    - `scripts/import-parking-violations-xml.mjs`を新規作成（`--dry-run`・`--emit-sql=<dir>`対応。148番の日報移行スクリプトと同じ構成）。`parking_violations.report_id`は`daily_reports(id)`への NOT NULL 外部キーのため、生成SQLは`daily_reports`をJOINして該当日のreport_idを引く形にした。移行前に対象の243日分すべてが既存の`daily_reports.report_date`でカバー済みであることをSQLで確認し、日報が存在しない日付は無かった
    - 移行方針: 「違反事項」欄（改行区切りの複数値）をアプリの`VALID_VIOLATIONS`（unrecorded/false_entry/long_stay/after_hours/other）へラベル対応させた。FileMaker側の改行文字が`\r`のみ（`\n`を含まない）だったため、最初のdry-runで全件が「未知のラベル」として無視される不具合に気づき、split正規表現を`\r\n|\r|\n`に修正して解決した。FileMaker側ラベル「虚偽記載」はアプリのラベル「虚偽記入」と字面が異なるが同義として`false_entry`に対応させた。プレートナンバーはアプリの`sanitizePlateNumber`と同じ規則（数字のみ残し先頭4桁）で正規化。日付・付随情報が全て空の完全な空レコード（2件）は移行対象から除外し、318件を投入した
    - 検証: 投入後の件数（318件）・日付範囲（2017-09-19〜2026-08-06）・`violations`の値の分布（unrecorded 169／long_stay 148／after_hours 105／false_entry 19／other 6、不正な値は無し）を確認した

153. **PC版ヘッダーのナビ位置固定・見た目強化、違反車両画面にダッシュボード（月別推移・テナント別/車別ランキング）と年月グルーピングを追加（2026-08-25）**: 2件の依頼に対応。
    - **①ヘッダーのショートカットメニュー（146番）の見た目・位置修正**: 「文字をもう少し大きく、区切り線のアウトラインをもう少し明確に」「画面によって位置が左右に動く」との指摘。原因は`.app-header`が`justify-content: space-between`の3分割flexで、ナビ（真ん中の要素）の位置が左（ロゴ＋機能名。画面ごとに文字数が違う）・右（ユーザー名・ハンバーガー。画面/ユーザーで有無や幅が変わる）の幅に引きずられていたため。`.app-header-nav`を`position: absolute; left: 50%; transform: translate(-50%, -50%)`に変更し、`.app-header`自身が既に`position: sticky`でポジショニングの基準になっていることを利用して、左右の要素幅に関係なく常に帯の中央に固定されるようにした。あわせて`.app-header-nav-btn`の文字サイズを`--fs-sm`→`--fs-md`に拡大、区切り線（`border-right`）の不透明度を0.3→0.5に強化、現在地（`.is-active`）は背景を0.18→0.3に濃くしたうえで`font-weight: 700`と`inset box-shadow`によるアウトラインを追加（レイアウトに影響しない枠線として`border`ではなく`inset box-shadow`を採用）した。
    - **②違反車両画面（`ParkingViolations.jsx`）にダッシュボードと年月グルーピングを追加**: (a) 車番（地域＋車番）ごとに、一度でも判明した所有会社名（`owner_company`）があればそれをその車の紐付けとして保持する`resolveTenantsByPlate()`を新設。「不明」「外部」「◯F」「◯階」等の実質未記入値は`isUnclearTenant()`で除外し、同じ車で複数のテナント名が記録されている場合は件数の多い方（同数なら直近の記録）を採用する。(b) 画面上部に3枚のグラフカードを横並び（`.parking-dashboard`。1024px未満は縦積み）で新規追加: 月別台数推移（直近12か月の棒グラフ）、テナント別ランキング、車別ランキング（地域・車番の後ろに`（テナント名）`を括弧書き。テナントは(a)の紐付け結果を使う）。テナント別・車別とも「総累計」「過去1年」を`.ui-segmented`で切替可能（既定は過去1年）。グラフはグラフ描画ライブラリを新規導入せず、`dataviz`スキルの方針（棒は太さ上限24px・データ側だけ4px角丸・基準線側は直角・隣接する棒は2px以上の隙間・単一系列のため凡例なし・値は棒に直接ラベル）に沿ってプレーンなdiv+CSSで自作（`src/components/ParkingCharts.jsx`新規）。使用色（`--color-primary` = `#2563eb`）は`validate_palette.js --mode light`で明度・彩度・コントラストの全チェックがPASSすることを確認済み。(c) 違反車両の一覧は日付順（既定ソート）のときだけ年月でグルーピングし、グループ見出し（`.parking-month-head`）をトグル開閉できるようにした（`Logs.jsx`の日別グルーピングと同じ`collapseOverrides`方式を年月単位に流用）。直近1年分の年月は既定で開き、それより古い年月は既定で閉じる。累計回数順（ランキング表示）は日付を跨いだ全期間の順位付けのため年月グルーピングとは相性が悪く、従来どおりフラット表示のまま対象外とした。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（ヘッダーは機能名の長さ・ユーザー名の有無が異なる2パターン、ダッシュボードはサンプルデータ）をPlaywrightでスクリーンショットし、①PC幅（1280px）で2パターンのヘッダーともナビの位置が完全に一致すること、②区切り線・現在地のアウトラインが明確に見えること、③3枚のグラフが横並びで値・ランキング・括弧書きテナント名が正しく表示されること、④年月グループの開閉トグルとシェブロンの回転が機能すること、⑤モバイル幅（390px）でナビが非表示のままダッシュボードは縦積みで表示されることを確認した。

154. **153番の違反車両ダッシュボードを4件修正（2026-08-25）**: 「PCでは横幅を十分に使ってほしい」「月別推移は折れ線グラフにしてほしい」「年月グループのバナーが薄い・年月の文字を日付程度に大きくしてほしい」との指摘。
    - **①コンテナ幅**: `ParkingViolations.jsx`の`.ui-container`から`is-narrow`（`max-width:900px`）を外した。`Logs.jsx`・`Archive.jsx`・日報カレンダー表示（`.is-calendar`）と同じ、max-width指定なしの全幅表示になる（モバイル幅は元々900px未満のため見た目に影響なし）。
    - **②月別台数推移を折れ線グラフに変更**: `MonthlyTrendChart`（`ParkingCharts.jsx`）を棒グラフからSVGの折れ線グラフに全面書き換え。`viewBox="0 0 360 140"`のまま`width:100%; height:auto`で拡大縮小させ（高さを別に固定すると線・マーカー・文字が歪むため）、線は2px・角丸結合（dataviz方針）、点は半径4px＋地の色2pxリングで線と重なっても潰れないようにし、基準線（0の位置）だけ1pxの控えめなグリッド線を引いた。値ラベルは各点の上に直接表示（値の小さいデータのため従来の棒グラフから踏襲）。
    - **③テナント別・車別ランキングのラベルが幅を広げても隠れたまま、という指摘への対応**: 原因は`.parking-ranking-label`が`max-width: 42%`という「カード幅に対する割合」指定だったため、コンテナを広げてもカードが均等に広がるだけでラベルの取り分は変わらなかったこと。ラベル側を`flex:1 1 auto`（余った幅を全部受け取る）に、バー（`.parking-ranking-track`）側を`width:160px; max-width:40%`の固定寄りに変更し、コンテナを広げた分は基本的に全てラベルに回るようにした（省略記号は極端に長い名前向けの保険として残す）。**あわせて発覚した副次的な不具合も修正**: `.parking-dashboard`のグリッドが`repeat(3, 1fr)`だったため、ランキングカードの見出し＋切替ボタンのmin-content幅に引っ張られて3列が不均等（月別推移カードだけ極端に狭くなる）になっていた。`repeat(3, minmax(0, 1fr))`に変更して常に等幅3列になるようにした。
    - **④年月グループのバナー強化**: `.parking-month-head`の背景を`--bg-subtle`→`--bg-muted`、枠線を`--border`→`--border-strong`に変更（`.parking-card`・`.entry-row`と同じ「濃いめのグレー背景＋枠線」に統一）。`.parking-month-label`のフォントサイズを`--fs-lg`にし、カード内の日付（`.parking-list-date`）と同じ大きさに揃えた。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（テナント名を実データより長くしたケースを含む）をPlaywrightで1920px・1280px・390pxの3幅でスクリーンショットし、①1920pxで3列が等幅かつテナント名・車番＋テナント名の括弧書きが省略されずに全文表示されること、②折れ線グラフが歪まず値ラベルと共に表示されること、③1280pxでも3列が均等になること（従来は月別推移カードだけ極端に狭くなる不具合があった）、④390pxでは縦積みでも長いテナント名が省略されず表示されること、⑤年月バナーの背景が濃く年月の文字がカード内日付と同程度の大きさで表示されることを確認した。

155. **残留塩素濃度検査データの全件移行（2026-08-25）**: FileMaker（`BKB-Mgt.fmp12`）からのXMLエクスポート（520件）を解析し、`chlorine_tests`への全件移行を依頼された。
    - `scripts/import-chlorine-tests-xml.mjs`を新規作成（`--dry-run`・`--emit-sql=<dir>`対応。148番・152番の移行スクリプトと同じ構成。`--emit-sql`は年ごとにファイルを分割して書き出す点のみ異なる。`execute_sql`1回あたりの分量を抑えるため）。`chlorine_tests.report_id`は`daily_reports(id)`へのNOT NULL外部キーのため、生成SQLは`daily_reports`をJOINして該当日のreport_idを引く形にした。
    - **XML側の測定施設名に「BKB」「小泉本社」に加えて「スイングビル」の154件（全520件中）が含まれており、直近（2026-08-18）まで継続して測定されていたことが判明**。アプリの`CHLORINE_BUILDINGS`（`src/lib/reports.js`）は2026-08-10時点で「実際に測定するのはBKB・小泉本社の2施設のみ」との確認によりスイングビルを対象外にしていたため、このままでは移行してもアプリ側で正しく扱えない（新規記録・PDF帳票の対象施設に出てこない）。ユーザーに確認したところ「フル対応する」との回答を得たため、スイングビルを3施設目として追加した: `CHLORINE_BUILDINGS`と`worker/lib/reports.js`の`VALID_CHLORINE_BUILDINGS`（サーバー側の入力値チェック）の両方に追加し、`Chlorine.jsx`のペア記録案内ロジック（`handleSaved`。保存直後に同日の「もう片方」を続けて開く機能）が2施設固定の実装だった（`CHLORINE_BUILDINGS.find(b => b !== saved.building)`が「保存した施設以外の最初の1つ」を返すだけで、3施設目以降では既に記録済みの施設を誤って提案しうるバグがあった）ため、「まだ未記録の施設を順に提案する」汎用ロジックに書き直した。ランキング表示・PDF帳票の施設選択・入力フォームの施設トグルは元々`CHLORINE_BUILDINGS.map()`で動的に描画されていたため変更不要だった。
    - 移行方針: 「測定日時」（例: `2026/08/18 13:49:06`）を`tested_at`、対応する「測定日」を`daily_reports.report_date`の突合キーに使用。**秒が省略された表記（`2026/04/28 12:50`）が152件混在しており、最初のdry-runで秒必須の正規表現に一致せず全件除外される不具合に気づき、秒を任意（省略時は00）に修正して解決した**。「色・濁り・臭気・味」は"OK"/""の2値のみ（全520件確認済み、"NG"は無し）のため"OK"→true・空→nullでboolean列にマッピングした。作成/修正のタイムスタンプ・アカウントは他の移行と同様に対象外（`created_at`はDB既定値、`created_by`は対応するuserが一意に定まらないため空のまま）。
    - 検証: 移行前に本番の`chlorine_tests`が0件（未使用）であることを確認しduplicate/上書きの心配が無いことを確認、対象183日分すべてが既存の`daily_reports.report_date`でカバー済みであることをSQLで確認してから投入。投入後、施設別件数（BKB 183／小泉本社 183／スイングビル 154、合計520）が移行対象件数と完全一致すること、`report_id`がNULLの行が0件（全件JOINが成立）であることを確認した。あわせてビルド後CSSを使った静的HTML（1日3施設分の明細・3施設の切替トグル）をPlaywrightでスクリーンショットし、PC幅・モバイル幅（390px）のいずれでも3施設目が既存の2施設と同じ見た目で違和感なく収まることを確認した。`npm run lint`・`npm run build`・`node --check`で構文確認済み。

156. **残留塩素の3施設推移グラフ追加、違反車両の月別推移に過去3年表示を追加、自主検査表ヘッダの見た目強化（2026-08-25）**: 3件の修正依頼に対応。
    - **①残留塩素（`Chlorine.jsx`）画面上部に過去3年・3施設の推移グラフを追加**: `ChlorineTrendChart`（`src/components/ChlorineChart.jsx`新規）を作成。月ごとの平均濃度を施設別に算出し（`tests`から`concentration`をtested_atの月でグルーピング・平均）、SVGの複数系列折れ線グラフとして表示する。系列色はdataviz方針（カテゴリ順に固定の識別色を割り当てる）に沿い、既存の単系列グラフで使う`--color-primary`（青）をBKBに、オレンジ`#eb6834`・アクア`#1baf7a`をそれぞれ小泉本社・スイングビルに割り当てた（`validate_palette.js "#2563eb,#eb6834,#1baf7a" --mode light`でCVD隣接ΔE9.2・通常視ΔE27.6の全チェックPASSを確認済み）。2系列以上のため凡例を必ず表示し（dataviz非交渉事項）、その月に測定が無い施設は線を引かず値がある点だけ丸マーカーを打つ（欠測を0のように見せない）。水道水質基準（0.1mg/L）の目安線を破線・危険色（`--color-danger`。カード側の「基準未満」表示と同じ色）で追加し、系列と紛れないよう軸目盛りと同じ左端にラベルを置いた（右端だと系列の線・点と重なりやすいため）。3年（36か月）分は月ラベルが詰まるため、始点・終点・6か月ごとだけに絞り、年をまたいでも一意に分かるよう「YY/M」形式にした。
    - **②違反車両（`ParkingViolations.jsx`）の月別台数推移に「過去1年」「過去3年」トグルを追加**: `last12MonthKeys()`を汎用の`lastNMonthKeys(n)`に変更し、月別台数推移専用の状態`trendRangeMonths`（12|36）を新設。**ランキングの「過去1年」絞り込みや年月グループの既定開閉には手を付けず、常に直近1年基準のまま独立させた**（`monthKeys`/`cutoffMonthKey`はそのまま12か月固定で残し、トレンドグラフだけ別の`trendMonthKeys`を参照する）。`MonthlyTrendChart`（`ParkingCharts.jsx`）は12件はこれまでどおり全点に値・月ラベルを出すが、36件のときは残留塩素グラフと同じ考え方で始点・終点・6か月ごとだけにマーカー・ラベルを絞り、月ラベルも3年時のみ「YY/M」形式にする（月名だけだと年をまたいで紛らわしいため）。
    - **③自主検査表（`Inspections.jsx`）のヘッダ見た目強化**: `.inspection-table thead th`の背景を`--bg-subtle`（薄いグレー）から備品の備品名バナー（`.equipment-stock-row.is-static`。カンバン「完了」列相当のグリーン、`color-mix(in srgb, var(--status-done) 12%, var(--bg-muted))`）と同じ式に変更し、文字色も`--text-muted`→`--text-strong`、フォントサイズを`--fs-xs`(12px)→`--fs-md`(15px)、太さを600→700に強化した。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（3施設分のダミー月次データ・欠測区間を含む残留塩素グラフ、過去3年選択時の違反車両グラフ、自主検査表ヘッダ）をPlaywrightでPC幅・モバイル幅（390px）でスクリーンショットし、①残留塩素グラフが3系列とも色分けされ凡例・基準線・年をまたぐ月表示が正しく出ること、②違反車両の過去3年表示で点・ラベルが間引かれて詰まらずに表示されること、③自主検査表のヘッダがグリーン系・大きい文字で表示されることを確認した。

157. **自主検査表PDFボタンの見た目、日報カレンダーの曜日行、残留塩素グラフの目盛りを3件修正（2026-08-25）**: 156番に続く修正依頼。
    - **①自主検査表（`Inspections.jsx`）のPDFダウンロードボタンに「印刷用」の文字ラベルを追加し、塗りを白系にした**: アイコンだけでは何のボタンか分かりにくく、地の色と同化してボタンの形自体が見えないとの指摘。`.icon-btn-download-print`を新設（`ui.css`。アーカイブ・自主点検の各ボタンと同じ「PC幅≥769pxだけ文字ラベルを表示、狭幅はアイコンのみ」という骨格を踏襲）し、`background: var(--bg-surface); border-color: var(--border);`で白地＋枠線にしてボタンの輪郭が常に見えるようにした。**共通クラス`.icon-btn-download`自体は変更していない**（写真ダウンロード・違反車両PDF・残留塩素PDFなど他画面でも使い回しているため、そちらは変更なし。自主検査表だけこの専用の追加クラスで上書きする）。
    - **②日報カレンダー画面（`ReportList.jsx`）の曜日行を黄色からグリーンへ、文字を日付と同じ大きさに変更**: `.report-calendar-head`の背景を、日報の入力セクションで使っている黄色（`--reports-header-bg`）から、156番で自主検査表のヘッダに使ったのと同じグリーン系（`color-mix(in srgb, var(--status-done) 12%, var(--bg-muted))`）に変更した。**`--reports-header-bg`/`--reports-header-ink`という共有のCSS変数自体は書き換えず**、`.report-calendar-head`側だけを直接上書きした（この変数は日報入力セクションの黄色帯・検索ヒットのハイライト等でも使われており、変数を変えるとそれらにも波及してしまうため）。`.report-calendar-head-cell`のフォントサイズは`--fs-md`(15px)から、日付マス目の数字（`.report-calendar-day`）と同じ`--fs-2xl`(22px)に拡大した（2026-08-11に「数字と揃えると目立ちすぎる」との指摘で一度`--fs-md`まで縮めた経緯があるが、今回はその反対の依頼のため揃え直した）。土・日の配色（青・赤）は変更していない。
    - **③残留塩素の推移グラフ（`ChlorineChart.jsx`）にY軸・X軸の目盛り線を追加**: Y軸は0.1mg/L刻みでグレーの点線の横線を引く（`yGridSteps`。水道水質基準0.1の目安線と同じ高さに来る線は基準線側に譲って重複させない）。X軸は従来「3年分は詰まらないよう6か月おきに間引く」方式だったが、依頼により「毎年1月・6月」に固定し、その位置に軸ラベルと縦の点線を追加した（`xTickIndexes`）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（PDFボタン単体・カレンダー1週間分・残留塩素グラフ）をPlaywrightでPC幅・モバイル幅（390px）・拡大クロップでスクリーンショットし、①PDFボタンがPC幅で「印刷用」ラベル付き・白地に枠線で表示され、モバイル幅ではアイコンのみになること、②曜日行がグリーンの帯になり文字が日付の数字と同じ大きさで収まること（モバイル幅でも7列が折り返さず収まる）、③残留塩素グラフでY軸0.1刻みの横点線とX軸の1月・6月の縦点線が両方描画されることを確認した。
    - 157番直後、「点線が薄すぎる」との指摘を受け、`.chlorine-trend-ygrid`/`.chlorine-trend-xgrid`の線色を`--border`（既定の罫線）から一段濃い`--border-strong`に変更した。拡大クロップのスクリーンショットで濃さの違いを確認済み。続けて「濃さはこのままで、点線から実線に変えてほしい」との指摘を受け、同じ2クラスから`stroke-dasharray`を外して実線にした（色はそのまま`--border-strong`を維持）。さらに続けて「Y軸ラベルを線ごとに（基準0.1、0.2、0.3、0.4…）表示してほしい」との依頼を受け、`ChlorineChart.jsx`に`yLabelSteps`（0〜yMaxまで0.1刻み。基準値と重なる位置は既存の「基準0.1」ラベル側に譲る）を追加し、以前は最小値(0)・最大値(yMax)の2箇所だけだった軸ラベルを、0.1刻みの全グリッド線に対して表示するよう変更した。ダミーデータ（yMax=0.4）でPlaywrightスクリーンショットを確認し、0.0・基準0.1・0.2・0.3・0.4の5本すべてにラベルが付くことを確認した。さらに続けて「Y軸ラベルがグラフの線・点と被って読みにくいので、グラフの左外側に出してほしい」との指摘を受け、プロット領域の左余白を`PAD_X`(14)から`PAD_LEFT`(42)に拡大し（右余白は`PAD_RIGHT`として14のまま維持）、Y軸ラベル・基準ラベルの`x`座標をその外側（`PAD_LEFT - 6`）・`textAnchor="end"`に変更して、ラベルがプロット領域の外（左）に完全に出るようにした。Playwrightスクリーンショットで、ラベルがどの折れ線・マーカーとも重ならず左側に独立して表示されることを確認した。

158. **備品の在庫数表示フォーマット変更とスイングビルの呼称変更「旧本社」への統一（2026-08-25）**: 2件の修正依頼に対応。
    - **①備品一覧（`Equipment.jsx`）の在庫数を「99」から「残 99」表示に変更**: `.equipment-stock-qty`（品名バナーの右端）の表示テキストに「残 」を前置した。表示幅が増えるため`Equipment.css`の`min-width`を`2.5em`→`4em`に拡げた（数値のみだった時からの右揃え・tabular-numsはそのまま維持）。在庫追跡なしの品目（`—`表示）は対象外。
    - **②残留塩素の測定施設「スイングビル」を「旧本社」に呼称変更**: 施設の実際の呼び名が変わったとの連絡を受け、表示名を全面的に置き換えた。`src/lib/reports.js`の`CHLORINE_BUILDINGS`と`worker/lib/reports.js`の`VALID_CHLORINE_BUILDINGS`（サーバー側のbuilding値バリデーション）をどちらも`'スイングビル'`→`'旧本社'`に変更。**既存データも呼称を追わないと表示と一致しなくなる**ため、Supabase上の`chlorine_tests`テーブルの`building = 'スイングビル'`な既存154件を`UPDATE`で`'旧本社'`に一括変更した（`BKB`184件・`小泉本社`184件は対象外）。施設名はコード中で固定リストとしてはBKB専用画面（自主検査表`INSPECTION_BUILDINGS`）とは独立しており、そちらに影響はない。グラフ・一覧・トグルボタンなどの表示はすべて`t.building`の値をそのままラベルとして描画する作りのため、この2箇所（フロント定数・サーバー側バリデーション）とDBの3点を揃えるだけで全画面に反映される。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。①はビルド後CSSを使った静的HTMLをPlaywrightでスクリーンショットし、「残 99」「残 2」（発注注意時は赤字）が崩れず右揃えで収まることを確認した。②はSupabaseに対して変更前後で`building`ごとの件数を`SELECT`し、`スイングビル`154件が消え`旧本社`154件が現れたこと（他施設の件数は不変）を確認した。

159. **小泉本社担当者用アカウント`koizumi`を追加（2026-08-25）**: 「日報・備品・自主検査・違反車両・残留塩素の各画面を閲覧のみで使わせたい」との依頼。コード上に既に`role='owner'`という読み取り専用ロールが存在し（`worker/lib/http.js`の`isOwner`/`canWrite`/`canUseTaskSection`、フロントの`App.jsx`の`RequireStaff`ガード）、ちょうどこの5画面（`/reports`・`/equipment`系・`/reports/inspections`・`/reports/parking`・`/reports/chlorine`）だけに`RequireAuth`でアクセスでき、書き込みAPIとタスク管理（カンバン）画面はサーバー側で拒否される作りになっていた（コードコメント上は「小泉産業様向け」と想定されていたが、これまで実際にこのロールのアカウントは1件も作られていなかった）。この既存の仕組みをそのまま使うのが依頼内容と完全に一致するため、新規ロールは追加せずSupabaseの`users`テーブルへ`username='koizumi'` / `display_name='小泉本社'` / `role='owner'`で1件`INSERT`した（パスワードは`bcryptjs`でハッシュ化してから`password_hash`列へ。生成した初期パスワードはユーザーへチャット上で直接通知し、必要なら本人がログイン後に変更できるよう伝える運用とした）。
    - 検証: 追加後`SELECT username, role from users`で該当行が`role='owner'`で作成されたことを確認。挙動の正しさは既存コード（`isOwner`/`canWrite`等）に依っており、今回はコードの追加変更は無し。

160. **備品出庫限定ロール`equipment_out_staff`を新設（2026-08-25）**: 「主に備品交換を行うスタッフ用に、日報・備品・自主検査・違反車両・残留塩素の閲覧に加え、備品画面での『出庫』の新規登録と、当日入力分の『出庫』の修正だけを許可したい（過去データの誤修正を避けたい）」との依頼。159番の`owner`ロールとは異なり、備品の書き込みを一部だけ開放する必要があるため新しいロール値を追加した。
    - **サーバー側（`worker/lib/http.js`）**: `isEquipmentOutStaff(auth)`を追加し、`canWrite`/`canUseTaskSection`は`owner`と`equipment_out_staff`のどちらも「閲覧のみ」の`isReadOnlyRole`として扱うよう変更（＝このロールは他の全ての書き込みAPI―日報・自主検査・違反車両・残留塩素の編集、備品マスタ・カテゴリ・テナントの編集、署名登録―では自動的に拒否される）。
    - **サーバー側（`worker/lib/equipment.js`）**: 入出庫の登録（`handleEquipmentTransactionCreate`）・修正（`handleEquipmentTransactionUpdate`）だけ、`write:true`の一律ゲートを外し、`kind`・対象レコードが判明してから個別に許可判定するよう書き換えた。`canWrite`（staff/admin）に加えて、`isEquipmentOutStaff`は「登録時は`kind==='out'`のときだけ」「修正時は対象が`kind==='out'`かつ`occurred_at`がJSTの当日のときだけ」許可する（`isTodayJst`ヘルパーを新設）。過去日付の偽装を防ぐため、このロールでは①新規登録時に送信された`occurred_at`を無視して必ず現在時刻にする、②修正時に`occurred_at`を当日以外へ変更しようとした場合は400エラーで拒否する、の2点を追加した。削除（`handleEquipmentTransactionDelete`）は従来どおり`canWrite`必須のままで、このロールには許可していない。
    - **フロント側**: `src/lib/auth.js`に`isLimitedRole(user)`（`owner`・`equipment_out_staff`のどちらかを判定）を追加し、日報・自主検査・違反車両・残留塩素の各画面（`ReportList.jsx`・`ReportDetail.jsx`・`Inspections.jsx`・`ParkingViolations.jsx`・`Chlorine.jsx`）の`readOnly`/`isOwner`判定と、`App.jsx`の`RequireStaff`ガード、`Portal.jsx`・`AppHeader.jsx`のタスク管理／備品マスタ／設定などスタッフ専用メニューの非表示判定をこの関数に統一した（＝`equipment_out_staff`は`owner`と同じ範囲でこれらの画面・メニューが閲覧専用・非表示になる）。`Equipment.jsx`・`EquipmentItemHistory.jsx`だけは、`readOnly`（`owner`のみ）とは別に`isEquipmentOutStaff`・`canFullWrite`・`canEditTxn(t)`を用意し、「出庫」ボタンは`owner`以外に表示、「入庫」ボタンと当日以外／入庫レコードの修正はフル権限だけに表示、`equipment_out_staff`は当日の出庫レコードの行だけがクリック可能（編集モーダルが開く）ようにした。`EquipmentOutForm.jsx`には`dateLocked`（出庫日時欄を編集不可にする）・`canDelete`（削除ボタンを出すか）の2props を追加し、`equipment_out_staff`が開く新規登録・修正モーダルではどちらも制限をかけている（サーバー側の検証が正であり、これはUXの補助）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。`worker/lib/http.js`の`isOwner`/`isEquipmentOutStaff`/`canWrite`/`canUseTaskSection`をNodeで直接importし、`staff`/`admin`/`owner`/`equipment_out_staff`/未設定/未認証の6パターンで意図した真偽値になることを確認した。JST同日判定（`isTodayJst`と同じ式）もNodeで日付境界のケース（UTC日をまたぐ深夜のケースなど）を試し、JSTの暦日で比較できていることを確認した。既存の`koizumi`（`role='owner'`）アカウントの挙動には影響がないことをコードレビューで確認済み（`isOwner`単体の判定は変えていない）。
    - デプロイ後、依頼元から「アカウント：staff、名称：スタッフ」としてこのロールのアカウントを作ってほしいとの指示を受けた。`users.role`にはDB側にも許可値のCHECK制約（`users_role_check`）があり、`equipment_out_staff`を追加していなかったため`INSERT`が制約違反で失敗した。マイグレーション`add_equipment_out_staff_role`で制約を`staff`/`owner`/`admin`/`equipment_out_staff`の4値に拡張してから、`username='staff'` / `display_name='スタッフ'` / `role='equipment_out_staff'`で1件`INSERT`した（パスワードはbcryptjsでハッシュ化し、生成した初期パスワードはチャット上で直接通知）。

161. **【障害】テナント設置の受領サインが保存されない不具合を修正（2026-08-25）**: 「テナント向けに設置登録のテストをして受領サインも入力したが、再度開くとサインが消えている（備品FLR40SW、8/25にテスト入力）」との報告。
    - **調査**: 該当レコード（`txn_no=1031`）をSupabaseで確認したところ`signature_key`・`signed_at`がともに`null`だった。`mcp__Supabase__query_logs`でCloudflare側からSupabaseへのリクエスト履歴（`edge_logs`）を辿ったところ、該当レコードへの`GET`（読み込み）→`PATCH`（本体の更新）は2回とも記録されていたが、署名登録エンドポイント（`/api/equipment/signature`が呼ぶ`equipment_transactions`の`signed_at`更新や`storage`バケットへの書き込み）へのリクエストは**一度も発生していなかった**。つまりサーバー側は署名登録の試行自体を一切受け取っておらず、フロント側（`SignaturePad.jsx`）が「署名欄に何も描かれていない」と判定し、`EquipmentOutForm.jsx`が署名アップロード処理そのものをスキップしていたことが原因と判明した。
    - **原因①（本命）**: `SignaturePad.jsx`は`pointermove`が実際に発火して初めて「描かれた」（`hasInk`）と判定する作りだった。マウスでのクリックのみ（ドラッグせず一点をタップしただけ）や、環境によっては`pointerdown`直後に十分な`pointermove`が発生しないケースでは、画面上は押した反応があっても`hasInk`が`false`のままになり、保存時に「署名なし」として静かにスキップされていた（本来「署名は必須ではない」仕様どおりの動作だが、実際には押した＝入力したつもりのケースまで無署名扱いになっていた）。`handlePointerDown`側でも、押した位置に極小の線（実質1点）を描いて`hasInk`を即座に立てるよう変更し、ドラッグなしのタップだけでも署名として認識されるようにした。
    - **原因②（副次的だが実害のあるバグ）**: `EquipmentOutForm.jsx`の保存処理は、本体（出庫レコード）の登録・更新に成功した後、`reason==='tenant'`であれば続けて署名をアップロードするが、**このアップロードが失敗してもエラーを握りつぶしたまま`onSaved()`を呼んでモーダルを閉じてしまっていた**（`Equipment.jsx`側の`onSaved`はモーダルを即座にアンマウントするため、エラーメッセージを`setError()`で表示してもユーザーが見る前に消えていた）。さらに、この状態で「もう一度保存」を試みると本体レコードがもう一度`create`され、**同じ内容の記録が重複作成される**リスクもあった。`handleSave()`を書き換え、①本体の保存に成功したら`savedTxn`としてローカルに保持し、再保存時は本体を作り直さず署名の再送信だけを行う、②署名アップロードが失敗した場合はエラーを`throw`させて外側の`catch`に合流させ、`onSaved()`を呼ばずモーダルを開いたままエラーを表示する、の2点に修正した。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。Playwright上で実際のCanvas APIを使い、ドラッグなしの1点タップ（`pointerdown`直後に`pointerup`、`pointermove`なし）を再現するテストページを作成し、修正後は`getBlob`のインク検出ロジック（0.1刻みでない、実装と同じ2pxおきの白判定スキャン）が確実にインクを検出することを確認した。サーバー側（`worker/lib/equipment.js`）は変更していない（フロント側の呼び出しがそもそも発生していなかったことが原因のため）。
    - 対応が必要な残作業: 今回の`txn_no=1031`（FLR40SWのテスト設置記録）はテスト入力とのことで、無署名のまま残っている。依頼元の確認のうえ、削除するか、修正版アプリで再度サインを入力し直すかを決めていただく必要がある（本セッションでは実データの削除は行っていない）。

162. **【障害】161番の修正後、署名サムネイルが「？」の壊れた画像になる不具合を修正（2026-08-25）**: 依頼元から161番の修正を試した結果のスクリーンショット2枚が届いた。入力直後は署名（手書き文字）が正しく描画され保存できているが、記録を開き直すと「署名済み」バッジは出るもののサムネイル画像が読み込めず「？」アイコンになっていた。
    - **調査**: 該当レコードをSupabaseで確認すると`signature_key`・`signed_at`は正しく設定されており（161番の修正で署名の保存自体は成功するようになっていた）、保存側のバグではなく表示側の不具合と判明。`EquipmentOutForm.jsx`は署名サムネイルを`<img src={equipmentSignatureUrl(existing.id)} />`という素の`<img>`タグで表示していたが、`GET /api/equipment/signature`はJWT認証必須（`requireAuth`）のエンドポイントであり、ブラウザの`<img src>`はアプリ独自のBearerトークンを送らないため常に401になり、画像が壊れて見えていた（同じ理由の不具合は過去に日報の写真プレビューでも発生しており、`src/lib/reports.js`の`fetchPhotoObjectUrl`で対処済みだったが、備品の署名画像は同じ対処がされていなかった）。
    - **修正**: `src/lib/equipment.js`の`equipmentSignatureUrl`（URLをそのまま返すだけの関数）を廃止し、`fetchPhotoObjectUrl`と同じ方式の`fetchEquipmentSignatureObjectUrl(txnId)`（Authorizationヘッダ付きで取得し`URL.createObjectURL`でBlob URL化）に置き換えた。`EquipmentOutForm.jsx`側は`useEffect`でこれを呼び出し、取得できるまでは「読み込み中…」、失敗時は「署名画像を読み込めませんでした」を表示し、アンマウント時に`URL.revokeObjectURL`で解放するようにした。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。Supabaseで対象レコードの`signature_key`・`signed_at`が正しく設定済みであること（保存自体は161番の修正で正常化している）を確認した。この画面（本番環境）への直接アクセスは本セッションのネットワークポリシー上できないため、実機での見た目確認は依頼元にお願いする形とした。
    - あわせて、「スタッフ（`equipment_out_staff`）は備品の当日中のみ修正可、前日以前は修正不可にしてほしい」との再確認があったが、これは160番で実装済みの制約（`Equipment.jsx`の`canEditTxn`・`worker/lib/equipment.js`の`isTodayJst`によるJST暦日単位の当日判定）とすでに一致しており、今回コードの変更は行っていない。

163. **【障害】署名済みのテナント設置記録は当日中でもスタッフが修正できなかった不具合を修正（2026-08-25）**: 162番の確認中、依頼元から「スタッフ（`equipment_out_staff`）が当日登録・署名済みにした記録を、同じ当日にもう一度開くと修正できなくなっている」との報告。
    - **原因**: `worker/lib/equipment.js`の`handleEquipmentTransactionUpdate`には元々（Phase 2以前からの既存仕様として）「署名済みの記録は`admin`以外は修正不可」という一律ロックがあり、これは160番で追加した`equipment_out_staff`の「当日入力分の出庫は修正可」という許可判定（`limitedOutOnly`）よりも後の行で評価されるため、`equipment_out_staff`が当日中に操作しても常にこの署名ロックに引っかかって403になっていた。フロント側（`EquipmentOutForm.jsx`）も`isSigned`（署名済みか）だけを見て全フィールドを一律disabledにしており、ロールや日付を考慮していなかった。
    - **修正**: サーバー側は署名ロックの条件に`&& !limitedOutOnly`を追加し、「`equipment_out_staff`が当日入力分の出庫を操作している」場合は署名済みでも例外的に通すようにした（それ以外のロール・日付が異なる場合は従来どおりadmin以外拒否）。フロント側は`EquipmentOutForm.jsx`に`canEditSigned`propを追加し、`isSigned`単体ではなく`locked = isSigned && !canEditSigned`でフィールドの非活性化・削除ボタン・保存ボタンの表示を判定するよう変更した（署名画像自体の表示・再署名の可否には影響しない。既存の署名サムネイルはそのまま見せ、再署名はさせない設計は維持）。`Equipment.jsx`・`EquipmentItemHistory.jsx`の編集用`EquipmentOutForm`に`canEditSigned={isEquipmentOutStaff}`を渡した（新規登録用インスタンスは`existing`が無く`isSigned`が常にfalseのため対象外）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。`handleEquipmentTransactionUpdate`と同じ許可判定ロジックをNodeで再現し、「`equipment_out_staff`・当日・署名済み」→許可、「`equipment_out_staff`・前日・署名済み」→拒否、「`staff`・当日・署名済み」→拒否（署名ロックは維持）、「`admin`・当日・署名済み」→許可、「`owner`・当日・署名済み」→拒否（そもそも書き込み権限なし）の5パターンすべてが意図どおりになることを確認した。

164. **【障害】スタッフがテナント設置を新規登録すると署名だけ保存できず、備品も修正できない不具合を修正（2026-08-26）**: 依頼元から「新規入力時にテナントを指定して署名後に『記録する』を押すと『保存中…』のまま画面が閉じない。×で閉じると保存できていない。共用部なら記録できる」「登録済みの修正で備品を変更できない」との報告。
    - **調査①（署名だけ保存できない）**: Supabaseで`equipment_transactions`を確認すると、`reason='tenant'`の未署名レコードが直近に2件（テスト分）でき始めていた。つまり**本体（出庫レコード）自体はスタッフでも正しく作成できており**、その後の署名アップロードだけが失敗していた。原因は`worker/lib/equipment.js`の`handleEquipmentSignatureUpload`が`requireAuth(req, { write: true })`（＝`canWrite`必須）のままだったこと。160番で`equipment_out_staff`に「当日入力分の出庫」への書き込みを開放した際、入出庫の登録（`handleEquipmentTransactionCreate`）・修正（`handleEquipmentTransactionUpdate`）は対応済みだったが、**署名登録エンドポイントの対応が漏れていた**ため、本体は保存できるのに署名だけ常に403で失敗し、`EquipmentOutForm.jsx`側はその失敗を検知して保存を中断する（163番までの修正で「エラー時はモーダルを閉じない」ようにしていたため、画面が閉じないまま止まって見えていた）。フロントで「×」を押すと`onSaved`を呼ばずに閉じるだけなので一覧が再読み込みされず、実際は本体だけ保存済みなのに「保存できていない」ように見えていた。
    - **修正①**: `handleEquipmentSignatureUpload`を`handleEquipmentTransactionCreate`/`Update`と同じ形に書き換え、対象レコードの`kind`・`occurred_at`を読み込んでから`canWrite`（staff/admin）または`isEquipmentOutStaff`＋`kind==='out'`＋当日（`isTodayJst`）の`limitedOutOnly`のどちらかを満たせば許可するようにした。テスト中に作成されてしまった未署名の重複テストレコード2件（`txn_no` 1033・1034）は依頼元の確認のうえ削除した。
    - **調査②・修正②（備品を変更できない）**: `EquipmentOutForm.jsx`の備品セレクトは`disabled={Boolean(existing) || isSigned}`となっており、**ロールに関わらず既存レコードの編集時は常に備品変更不可**という制限だった（サーバー側`handleEquipmentTransactionUpdate`も`item_id`をpatch対象に含めていなかった）。依頼により、備品選択ミスも訂正できるようにするため制限を撤廃した。フロントは備品セレクトの`disabled`条件から`Boolean(existing)`を外し、保存時のpayloadに`item_id`を含めて`updateEquipmentTransaction`にも送るよう変更。サーバー側は`handleEquipmentTransactionUpdate`に`item_id`のpatch対応を追加し、備品を変更した場合は旧・新両方の備品について在庫警告状態（`refreshWarning`）を更新するようにした。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。署名アップロードの許可判定をNodeで再現し、「`equipment_out_staff`・当日・出庫」→許可、「`equipment_out_staff`・前日・出庫」→拒否、「`staff`・当日・出庫」→許可、「`owner`・当日・出庫」→拒否、の4パターンが意図どおりであることを確認した。

165. **備品：「階」の表示・編集追加と、出庫・入庫詳細画面のレイアウト圧縮・必須入力化（2026-08-26）**: 「一覧に階を表示してほしい」「出庫画面で共用部にも階を入力させたい・テナントの階はテナントの右に出したい」「見出しを省いてできるだけ多くの項目を初見で表示させたい」「担当者を含め備考以外は必須にしたい」との依頼。
    - **①一覧の階列**: `Equipment.jsx`（在庫一覧のその場展開表）・`EquipmentItemHistory.jsx`（備品履歴）の明細表に「階」列を「設置先」列の左に追加した（`t.floor`はAPIから既に返っていたが、どちらの画面にも表示していなかった）。値は`${t.floor}F`形式（無ければ空欄）。
    - **②共用部設置の階入力**: `equipment_transactions.floor`・バックエンドの`handleEquipmentTransactionCreate`/`Update`は共用部（`reason='common'`）の`payload.floor`を実はすでにそのまま保存できる作りだった（docs/equipment-plan.md 2-3の原設計どおり「設置階（階のドロップダウン）＋設置場所」だったが、Phase 1実装時に共用部側の階入力フォームだけが漏れていた）。`EquipmentOutForm.jsx`に`floor`状態と`fetchEquipmentSuggest('floor')`（新規、`worker/lib/equipment.js`の`SUGGEST_FIELDS`に`floor`を追加）を使った`Combobox`を追加し、共用部選択時は「階」「設置場所」を`ui-field-row`で1行に並べた。
    - **③テナント設置の階表示**: 従来はテナント選択欄の下に「設置階: 3F」を別行のテキストで表示していたが、テナントを選ぶ`Combobox`と同じ行の右側に、選択したテナントの階を表示する読み取り専用の入力欄（`equipment-floor-field`）を配置する形に変更した（値はテナントマスタの`floor`を自動反映するのみで編集不可、従来どおり）。「退去済み」の注記は別行の小さいテキストとして残した。
    - **④詳細画面（出庫・入庫とも）のレイアウト圧縮**: 「できるだけ多くの項目を初見で表示させたい」との依頼に対応し、`EquipmentOutForm.jsx`・`EquipmentInForm.jsx`の両方で次を実施した。(a) 冒頭の理由選択の見出し（「設置先／出庫理由」「入庫理由」）を削除（択一ボタン自体で内容は分かるため）。(b) 「備品」セレクト・出庫フォームの「設置先テナント」・「備考」欄の見出し`<span>`を削除し、代わりに未入力時にその名前をフィールド内に表示する（備品は空の選択肢のラベルを「選択してください」→「備品」に、テナントComboboxは`placeholder`を「テナント名で検索」→「設置先テナント」に、備考`<textarea>`には新たに`placeholder="備考"`を追加）。(c) 出庫/入庫数量と担当者の行を、見出し無しで「`{数量}` 本　担当 `{担当者名}`」の1行（`.equipment-qty-staff-row`）にまとめ、数量欄は2桁が入る幅（`.equipment-qty-input`、`width: 3.5em`）まで狭めた。
    - **⑤必須入力化**: 「担当者を必須に。備考以外は階も含めて必須」との依頼を受け、担当者はフロント（両フォームの`handleSave`）・サーバー（`handleEquipmentTransactionCreate`/`Update`。入出庫どちらのkindでも必須）の両方で必須化した。共用部設置の「階」「設置場所」も同様にフロント・サーバー双方で必須化した（テナント設置の階はテナント選択に連動する自動値のため対象外）。**入庫フォームの「調達先」は必須にしていない**——移行データを確認したところ、在庫調整（`adjust`）は31件中31件、繰延登録（`deferred`）は5件中5件、調達（`procure`）でも34件中28件が調達先未入力であり、実運用では「調達先が無い入庫」の方が多数派（在庫調整はそもそも仕入先という概念が無い）と判明したため、依頼の「備考以外は必須」は出庫画面の新規項目（階・設置場所・担当者）を指す意図と判断し、調達先には適用しなかった。認識の相違があれば教えてほしい。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。Supabaseで実データの`equipment_tenants.floor`（1〜7・B等）と`equipment_transactions`の調達先未入力率を確認。ビルド後CSSを使った静的HTML（共用部・テナントそれぞれの出庫モーダル、階列入り一覧表）をPlaywrightでPC幅（1000px）・モバイル幅（390px）でスクリーンショットし、階・設置場所の1行並び、テナント欄右の階表示、数量+担当の1行表示、一覧の階列がいずれも崩れず表示されることを確認した。

166. **備品：165番のフィードバックを受けて階・設置場所の見出しをさらに省略、階をリスト選択化、署名済み注釈を短縮、一覧の設置先列を拡幅（2026-08-26）**: 「調達先を必須にしない判断は正しい」との確認とともに5件の追加修正依頼。
    - **①階・設置場所の見出し省略**: 165番では「階」「設置場所」に見出し`<span>`を残していたが、これも省略し未入力時はフィールド内に名前を表示する形にした。テナント設置の階表示（読み取り専用`<input>`）は`placeholder="階"`にして、テナント未選択/階が空のときは`—`ではなく薄い文字で「階」が見えるようにした（`value`も空文字にして`—`表示をやめた）。
    - **②共用部の階をリスト選択に変更**: `Combobox`（自由入力＋候補）から`<select>`（`B, 1, 2, 3, 4, 5, 6, 7`の8択。`src/lib/equipment.js`に`EQUIPMENT_FLOOR_OPTIONS`として追加）に変更した。これに伴い前回追加した`fetchEquipmentSuggest('floor')`呼び出しと、`worker/lib/equipment.js`の`SUGGEST_FIELDS`への`floor`追加は使わなくなったため削除した（実データの階の値は`1`〜`7`・`B`の8種類のみで、固定リストで過不足がないことをSupabaseで確認済み）。
    - **③階フィールドの幅を1桁分に縮小**: `.equipment-floor-field`の`flex-basis`を`5em`→`3.5em`に変更し、同じ行の設置場所・設置先テナント欄の幅をその分広げた。
    - **④署名済み注釈の文言短縮**: 「署名済みの記録です。修正できません（内容の確認のみできます）。」→「署名済みのため修正できません」に変更（`EquipmentOutForm.jsx`）。
    - **⑤一覧の設置先列を拡幅**: `Equipment.css`の`.equipment-txn-loc`（在庫一覧・備品履歴で共通）の左右パディングを標準の`var(--space-3)`(12px)から`var(--space-1)`(4px)に詰め、`max-width`も`6em`→`8em`に広げた。
    - **⑥テストレコードの物理削除**: 依頼元がテナント設置のテスト入力（備考「テスト」、`txn_no=1036`、2026-08-26 09:25 JST、署名済み）を画面から削除できなかった件を確認したところ、署名済みレコードは`admin`ロール以外は削除不可という仕様どおりの制限（9章）で、依頼元のアカウントでは削除ボタン自体が出ない状態だった。SupabaseからDBの行を直接`DELETE`して対応した。**紐づく署名画像（Storageの`equipment/signatures/496860b0-....png`）は、Supabaseの`storage.objects`が直接の行削除を許可しない設計（`storage.protect_delete()`）のため削除できておらず、参照の無い数十KBのファイルとして残っている**（実害はない。Storage APIを呼べる経路がこのセッションには無いため、必要なら後日Storageダッシュボードから手動で削除できる）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（共用部の未入力/入力済みモーダル、署名済みテナントの修正画面、階列入り一覧表）をPlaywrightでPC幅（1000px）・モバイル幅（390px）でスクリーンショットし、階セレクトが1桁幅に収まり隣の設置場所/テナント欄が広がっていること、署名済み注釈が短い1行になっていること、一覧の設置先列が余白を詰めて広く表示されることを確認した。テストレコードの削除はSupabaseで`SELECT`により対象0件になったことを確認済み。

167. **【障害】166番③の「階フィールドを1桁幅に縮める」対応が実機で効いておらず、階の右にF表記を追加（2026-08-26）**: 実機スクリーンショットで、共用部設置の「階」「設置場所」が166番修正後も左右半々のままだった（`1` の階選択欄が想定の1桁幅に縮んでいない）との報告。あわせて「階の右に単位のFを表記してほしい」との追加依頼。
    - **原因**: `.equipment-floor-field { flex: 0 0 4.5em }`（166番で追加）と、共通部品側の`.ui-field-row > .ui-field { flex: 1 1 0 }`（`ui.css`）は、どちらもクラスセレクタ2個分のCSS詳細度で並んでいたため、後者が**詳細度の高さではなく偶然のカスケード順（後勝ち）**で上書きしてしまい、階欄の幅指定が一切効いていなかった。166番の検証はPlaywrightの静的HTML確認のみで、実際にビルドされたCSSの詳細度・カスケード順まで踏み込んで検証していなかったため見落とした。
    - **修正**: セレクタを`.ui-field-row > .ui-field.equipment-floor-field`（クラス3個）に変更し、詳細度で確実に上回るようにした。あわせて共用部の階`<select>`を`.equipment-floor-inline`という横並びのラッパーで包み、選択済みのときだけ右側に`<span className="equipment-floor-suffix">F</span>`を表示するようにした（未選択時に「階F」と読めてしまわないよう、値がある時だけ表示）。テナント設置側の階表示（`selectedTenant.floor + 'F'`を1つの文字列として表示する読み取り専用`<input>`）はもともとFを含む値をそのまま表示しているため変更不要。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。**今回はビルド後の実CSSファイルをそのまま使った静的HTMLで、実際に階セレクトが縮み設置場所欄が広がること・選択後にFが表示されることをPlaywrightで確認**（166番の反省を踏まえ、コンポーネントの構造だけでなく最終的なCSSの勝敗まで確認した）。PC幅（1000px）・モバイル幅（390px）両方で崩れないことも確認済み。

168. **日報詳細・日報一覧・タスク詳細の4件の使い勝手改善（2026-08-26）**: 165〜167番の備品修正を実機で「OKです」と確認いただいた直後の別依頼。
    - **①作業記録欄の「＋」「定型文から追加…」をバナーの上へ移動**: `ReportDetail.jsx`の「作業記録」カードで、`entry-add-row`（追加ボタン・定型文セレクト）を、黄色い見出しバー（`.report-card-title`）より前（＝上）に配置し直した。`.report-card-title`は本来カードの一番上に来る前提で「上端いっぱいに食い込ませる負のマージン」を無条件に持っていたため、そのままだと見出しバーが追加ボタンの上に食い込んで重なってしまう。**上端の食い込みを`:first-child`のときだけに限定**するようCSS（`Dashboard.css`）を変更し、作業記録カードだけ見出しが1番目の子要素でなくなっても正しく通常の余白で表示されるようにした（作業者・時間／写真／違反車両の各カードは見出しが引き続き1番目の子要素なので見た目は変化なし）。
      **→ 直後に「バナーの外ではなく、バナーの内側で『作業記録』の右側に置いてほしい」との訂正依頼を受け、同日中に再修正した（添付スクリーンショット付き）。** `entry-add-row`を`<h3 className="report-card-title">`の中、テキスト「作業記録」の直後（`report-card-title-action`クラスを併用。休館日ボタンと同じ「見出しの右端に寄せる」仕組みを流用）に戻し、①の`:first-child`限定CSSは不要になったため元の無条件の負マージンに戻した。見出しバーの中は幅が限られるため、`.report-card-title .entry-add-row`（下マージンを0にしつつ縮んでよくする）・`.report-card-title .entry-template-select`（`max-width`を320px→170pxに）の2つの入れ子セレクタで、狭いiPhone幅でも「作業記録」の文字とボタン・セレクトが1行に収まるようにした。
    - **②作業記録バナーの件数表示を削除**: 「作業記録 3 件」の`<span className="report-count">{entries.length} 件</span>`を削除し、見出しを「作業記録」のみにした（写真・違反車両カードの件数表示はそのまま）。
    - **③日報一覧の担当者表示をカレンダー表示と統一**: `ReportList.jsx`のリスト表示・作業記録検索結果の担当者表記が、カレンダー表示（`renderCalendarWorkers`。カンバンと同じ丸いアバターマーク）とは別に「西川 | 岡田」という文字表記（`.report-workers`）のままだった。両箇所とも`renderCalendarWorkers(r)`を呼ぶ形に統一し、`.report-workers`は使われなくなったため削除した。
    - **④日報一覧に「本日」ボタンを追加**: 年月移動（`‹ 2026年8月 ›`）の右に「本日」ボタン（`.reports-today-btn`）を追加した。押すと、表示中の月が今月でなければ`setMonth(currentMonthJST())`で切り替え、`.is-today`要素（リスト行・カレンダーのマス目のどちらにも既に付いていた）まで`scrollIntoView({ behavior: 'smooth', block: 'center' })`でスクロールする。月を切り替えた場合は`load()`の再読み込み（`loading`がfalseに戻るタイミング）を待ってからスクロールする`useEffect`にしている（`scrollToTodayRef`）。作業記録の検索結果表示中はスクロール対象の`.is-today`が無いため、このボタン自体を出さない。
    - **⑤タスク詳細のステータス選択の区切り線を短縮**: `TaskDetail.jsx`のステータス`<select>`内、スパムの選択肢の上に挟む区切り用`<option disabled>`のダッシュが10文字（`──────────`）あり、iPhoneでのドロップダウン表示幅では折り返して2行になっていた（添付画像で確認）。実機での折り返しが5文字あたりで発生していたと見られるため、余裕を持って4文字（`────`）に短縮した。
      **→ この直後、実機（iPhone）で再確認したところ4文字でもまだ折り返す**との報告を受け、
      2文字（`──`）まで短縮した。iPhone側のフォント・ダイナミックタイプ設定によって
      折り返し位置の余裕がPCでの見た目より小さいと見られるため、今後同種の調整をする場合は
      Playwrightでの確認だけに頼らず実機での見え方を優先して判断すること
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（年月バー＋本日ボタン、担当者アバター付きの一覧行、「作業記録」見出しの右に＋/定型文が並んだ作業記録カード（通常幅・340px幅の2パターン）、比較用に写真カードの件数表示は維持、ステータス選択の区切り線）をPlaywrightでPC幅（950px）・モバイル幅（390px）でスクリーンショットし、いずれも折り返さず崩れずに表示されることを確認した。「本日」ボタンの月切り替え＋スクロールの実際の動作（`loading`完了を待つ非同期の流れ）は静的HTMLでは再現できないため、実機での確認をお願いしたい。

169. **日報：写真をカメラ以外（写真ライブラリ）からも選べるボタンを追加（2026-08-26）**: 「日報の写真を写真ライブラリから選択できるようにボタンを追加してほしい」との依頼。モバイルでは`ReportPhotos.jsx`の追加ボタンが「撮影して追加」（`capture="environment"`の`<input type="file">`）1つだけで、カメラ起動一択になっており、既存の写真をライブラリから選ぶ手段が無かった。
    - **修正**: モバイル判定（`isMobile`）のときだけ、既存の「撮影して追加」（`cameraRef`）に加えて「ライブラリから選ぶ」ボタン（`capture`属性の無い`fileRef`の`<input>`をクリック）を並べて表示するようにした。デスクトップは従来どおり「ファイルから選ぶ」1つのまま変更していない。同様の「撮影／ライブラリ選択を両方出す」構成は`ChlorinePhotos.jsx`（残留塩素の写真欄）に既にあり、そのパターンをそのまま踏襲した。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。

170. **【PWA】ホーム画面追加時（standalone起動）にヘッダー上部へ常時かかる薄いぼかしを、アプリシェル構造への変更で解消（2026-08-26）**: 「ホーム画面に追加したPWAで、ヘッダーのロゴ・タイトルの上部に薄い霞（すりガラス状のぼかし）が常時かかっている」との報告と、原因・対処方針まで指定した詳細な修正依頼。`viewport-fit=cover`使用時のstandalone表示で、`<body>`自体がスクロールする構造（ヘッダーが通常のドキュメントフロー内にあり本文と一緒にスクロールする）だと、iOS Safariが「ステータスバー下を通過するスクロール可能コンテンツ」と判定し、可読性確保のための半透明のぼかしをヘッダーへ自動で常時重ねてしまう。2026-08-19（`apple-mobile-web-app-status-bar-style`を`black-translucent`→`black`に変更。上記「経緯の要約」該当番）の対処だけでは解消しておらず、今回はページ構造自体を変更する対応。
    - **対応方針**: 依頼で指定された「`position: fixed; inset: 0`のアプリシェルでヘッダーを非スクロール要素にし、本文だけを内部スクロールコンテナでスクロールさせる」構造をそのまま採用した。
    - **①CSS（`src/styles/ui.css`）**: 各画面のルート`.ui-page`を`position: fixed; inset: 0; display: flex; flex-direction: column; overflow: hidden`の「アプリシェル」に変更（`.app-shell`という別名クラスも同じ定義で用意したが、既存画面は全て`.ui-page`を使っているためクラス名の追加は不要だった）。新たに`.app-scroll`（`flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch`）を追加し、各画面の本文ラッパーに付与した。AppHeader（1段目。`position: sticky; top: 0`のまま）は`.app-scroll`の外＝アプリシェル直下に置かれるため、スクロールにそもそも参加しなくなり、iOSのステータスバー越しスクロール判定の対象から外れる。
    - **②3段固定ヘッダーのオフセット計算の更新**: 2段目の機能ヘッダ（`.ui-feature-head`）は引き続き`.app-scroll`の中（AppHeaderの次）に置く設計とし、`top`を`var(--app-header-h)`→`0`に変更（AppHeaderがもう同じスクロールコンテナの中にいないため、その高さ分を足す必要が無くなった）。3段目（`.ui-sticky-head-2`。一覧の列見出し・カレンダー曜日行）も`top`を`calc(var(--app-header-h) + var(--sticky2-h, 0px))`→`var(--sticky2-h, 0px)`に変更。高さの実測（`useStickyHeightVar.js`）は`el.offsetHeight`ベースでDOM構造・スクロールコンテナの位置に依存しないため変更不要だった。モバイル版カンバンの列高さ計算（`KanbanBoard.css`の`calc(100dvh - var(--app-header-h) - ...)`）はビューポート基準の計算のままで問題ないため変更していない。
    - **③モーダルの裏スクロール固定（`useBodyScrollLock.js`）の付け替え**: 従来は`document.body.style.overflow`を操作して裏の画面のスクロールを止めていたが、アプリシェル化により`<body>`自体は元々スクロールしない（フックが対象にしていた要素が無意味になる）ため、モーダルを開いた時点で画面にある`.app-scroll`要素を探してそちらの`overflow`を操作するように変更した。ロックの数え上げ（入れ子モーダル対応）はそのまま維持。
    - **④`Settings.jsx`の個別対応**: 設定画面は元々「ウインドウ高さに収めて本体はスクロールさせない」という独自のシェル構造（`.settings-page`/`.settings-container`。`Dashboard.css`）を持っていたが、**幅900px以下のときだけ`.settings-page{height:auto;overflow:visible}`にして通常の`<body>`スクロールへフォールバックする`@media`が定義されており、これがモバイルでは今回の対策と矛盾する**（body方式に戻ってしまう）ことが分かったため、このフォールバックを廃止し、`.settings-container`に幅を問わず`overflow-y:auto`（＋`.app-scroll`と同じスクロール系プロパティ）を持たせて常に内部スクロールに統一した。設定パネル自体の1カラム化（`SettingsPanel.css`の900px以下でのグリッド→縦積み）はこの変更と独立しているためそのまま。
    - **⑤`Dashboard.jsx`のみ本文ラッパーが元々存在しなかったため**、`<AppHeader>`の次に新規`<div className="app-scroll">`を追加し、クレジット警告・エラー表示・ローディング/空状態/`<KanbanBoard>`をその中に移動した。他13画面（`Archive`・`Chlorine`・`Equipment`・`EquipmentItemHistory`・`EquipmentItems`・`Inspections`・`Logs`・`ParkingViolations`・`Portal`・`ReportList`・`ReportTemplates`・`Usage`と`Settings`）は既存の本文ラッパー`<div className="ui-container ...">`（`Settings`のみ`.settings-container`）に`app-scroll`クラスを追加するだけで済んだ。モーダル・オーバーレイ（`.ui-overlay{position:fixed;inset:0}`。`TaskDetail`・`ChlorineForm`・各種編集フォーム等）は`position:fixed`のため祖先の`overflow`の影響を受けず、`.app-scroll`の外に置いたままで問題ない。
    - **⑥`src/index.css`への念のための追加**: `html, body`に`overflow: hidden`を追加し、万一アプリシェル未適用の要素がはみ出しても`<body>`自体はスクロールしないよう防御した。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTMLで、`.app-scroll`をスクロールさせても`document.scrollingElement.scrollTop`（＝`<body>`のスクロール量）が常に0のままであること、AppHeader・機能ヘッダともにスクロール後も画面上部に留まることをPlaywrightで確認した。**実際にiOSのstandaloneモードでヘッダー上部の霞が消えるかどうかは、このセッションの環境では再現・確認できない**ため、ホーム画面に追加したPWAでの実機確認が必須。あわせて、影響範囲が全画面に及ぶ変更のため、各画面で縦スクロール・モーダル表示・カンバンの横スワイプ等が従来どおり動作するかも実機で見てほしい。

171. **【障害】170番のPWAアプリシェル化後も実機で霞が消えないとの報告→原因はiOSがホーム画面アイコンの状態バー設定をアイコン追加時にしか読み込まないことと判明。あわせてタスク画面（カンバン）下部の余分な空白を修正（2026-08-26）**: 170番のデプロイ後、実機（iPhone）で「直っていないです」と再報告があった。
    - **調査**: 添付スクリーンショットでは、ハンバーガーメニューを閉じた通常表示でも時計・電波マークのあたりに白っぽいモヤが常時かかっており、170番の対応が効いていないように見えた。ヒアリングの結果、**使用中のホーム画面アイコンは2026-08-19（`apple-mobile-web-app-status-bar-style`変更）より前から使い続けている既存のアイコンだった**ことが判明。iOSは`apple-mobile-web-app-status-bar-style`をはじめとする一部のPWAメタ情報を**ホーム画面に追加した瞬間に一度だけ読み込み、その後Webサイト側のmeta/manifestを更新してもアイコンを削除して追加し直すまで反映しない**という既知の挙動があり、今回はまさにこれに該当していた。170番（構造変更）はコード上正しく機能していたが、実機のアイコン自体が2026-08-19以前の設定のまま固定されていたため、Web側の修正が何を変えても症状が変わらなかった。
    - **対応**: コード修正は不要。依頼元にホーム画面のアイコンを一度削除し、Safariで改めて「ホーム画面に追加」して新しいアイコンから起動し直すよう案内した。**実施後、霞は解消したと確認済み**。同種の症状（PWAのmeta/manifest変更が実機に反映されない）が今後起きた場合の再発防止のため、この挙動をHANDOFFに明記しておく。
    - **タスク画面下部の空白を追加で修正**: 上記のやり取りの中で、別件として「タスクのページ（カンバン）の画面下部に無駄な空白がある」との報告を受けた（添付スクリーンショットで下部に大きく空白部分が丸で示されていた）。原因は、モバイル版カンバンの列の高さがこれまで`height: calc(100dvh - var(--app-header-h) - var(--sticky2-h, 0px) - ... )`という、実測値をひとつずつ手で引き算する方式だったこと。この方式は170番以前（ページがドキュメントの通常フローでスクロールし、定高の祖先が存在しなかった時代）には唯一の選択肢だったが、実機では引き算の端数（`100dvh`とセーフエリアの解釈の違い等）が蓄積し、列の下に余分な空白が残ることがあった。**170番でページ全体をアプリシェル化した結果、`.app-scroll`が初めて「定高（残り高さぴったり）」の祖先になったため、この引き算方式自体が不要になっていた**。`KanbanBoard.css`を、`.kanban-board`に`height: 100%`、`.kanban-columns`に`flex: 1 1 auto; min-height: 0`を持たせ、`.kanban-column`は明示的な`height`指定をやめて`.kanban-columns`（横並びのflexコンテナ）の既定の`align-items: stretch`に高さを委ねる方式に変更した。ピクセル単位の手計算が無くなり、実機の丸め誤差の影響を受けなくなる。列下部の意図的な余白（ホームインジケータに最後のカードが隠れないための`env(safe-area-inset-bottom)`）は、高さの引き算からではなく`.kanban-column`自身の`padding-bottom`（スクロール内側の余白）に持たせ直した。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使い、実際のクラス構成（`.ui-page`→`.app-scroll`→`.kanban-board`→`.kanban-columns`→`.kanban-column`）を再現した静的HTMLをPlaywrightで390×780のビューポートに表示し、列の下端と画面下端の差が`--space-3`+`--space-2`（12px+8px=20px。`.kanban-board`の下パディングと`.kanban-columns`の下パディング分の意図した余白のみ）に一致し、それ以上の余分な空白が無いことを確認した。**実機での最終確認はまだ**。

172. **違反車両：並び順/検索/＋をグラフの下へ移動。備品：年月順表示と修理伝票PDF出力を追加（2026-08-26）**: 「違反車両の冒頭にある日付順/累計回数順・虫眼鏡・＋の並びを、グラフ類の下・一覧表の上に移動してほしい」「備品に備品順/年月順の切り替えを追加し、年月順では年月グルーピング＋直近から日付順（備品混在）で表示、年月バナーに『伝票出力』ボタンを置いてテナント設置分だけを抽出したPDF（修理伝票の様式画像を添付）を作ってほしい」との依頼。
    - **①違反車両：並び順/検索/＋の移動**: `ParkingViolations.jsx`から機能ヘッダ（`FeatureHeader`）自体を削除し、ダッシュボード（月別推移・ランキングカード群）の直後・一覧（年月グルーピング/フラット表示）の直前に、同じ内容（`.ui-segmented`の日付順/累計回数順・検索アイコン・＋アイコンと、開いたときの検索欄）を通常の行（`.ui-toolbar`。固定表示は不要なため`ui.css`の汎用トースバー部品を流用）として配置し直した。この画面には他に固定表示（`.ui-sticky-head-2`）を使う要素が無いため、機能ヘッダ自体の削除で問題なかった。
    - **②備品：年月順表示**: `Equipment.jsx`に並べ順`.ui-segmented`（備品順／年月順）を機能ヘッダの先頭に追加した（既定は備品順＝従来の表示）。年月順では、表示中の備品（「無効品込み」トグルに従う）の入出庫明細を`transactionsByItem`から1本のリストへ展開し（各明細に備品情報を付与）、JSTの年月キーでグルーピングして新しい月から順に並べ、各月内は日付降順（同日は登録順=`txn_no`降順）で並べる。表は備品順の明細表に「備品」列を足し、複数備品が混在するため意味を持たない「残」列は外した。
    - **③修理伝票PDF出力**: 年月順表示の各月バナーに「伝票出力」ボタンを追加（その月に`reason==='tenant'`の明細が無ければ無効化）。押すと、その月の明細から`reason==='tenant'`（テナント設置分）だけを抽出し、旧FileMaker帳票「修理伝票」を模したPDF（A4縦・1枚に2件）をアプリ内プレビューで開く。1件＝1明細（=1回の出庫記録）とし、複数の型番をまとめる機能は持たせていない（添付の様式画像も1件=1型番のみだったため）。
        - 新規`src/components/EquipmentSlipSheet.jsx`/`.css`：自主検査表PDF（`InspectionSheet.jsx`）と同じ「画面外に描画してhtml2canvasで撮る」専用シート。取替日（`src/lib/equipment.js`に新設した`formatEquipmentDateReiwa()`で「令和8年 7月22日」の和暦表示に変換。この機能が扱うデータは全て令和改元後のため令和固定でよいと判断）、ビル名（この備品管理はテナントが備後町コイズミビルのみのため固定文字列）、階・テナント名・受領印（署名画像。後述）、◆ランプ取替の型番（備品マスタの`product_code`。無ければ略称→備品名にフォールバック）・本数、担当者を1件分として組んだ。
        - 受領印は、対象明細に`signature_key`があれば`fetchEquipmentSignatureObjectUrl()`（既存。`EquipmentOutForm.jsx`の署名サムネイル表示と同じ認証付き取得）で実際の署名画像を取得して埋め込み、無ければ空欄にする。
        - 新規`src/hooks/useEquipmentSlipPdfExport.jsx`：自主検査表・残留塩素等検査のPDF出力フック（`useInspectionPdfExport.jsx`等）と同じ構成（`sheetsPortal`/`previewModal`/`busyOverlay`をそのまま呼び出し元に差し込む）。1ページ=2件になるよう明細を2件ずつに分割（奇数件なら最後のページの2件目を空欄）し、html2canvas→jsPDFでA4縦に固定配置、`getReportPdfPreviewUrl()`（既存の実URL`<iframe>`プレビュー方式。iOS standaloneでの`download`属性無視対策）でアプリ内プレビューを開く。
        - バックエンド：PDFプレビュー保存のkind許可リスト（`worker/lib/reports.js`の`VALID_PDF_KINDS`）に`'equipment'`を追加した（既存は`'inspection'`・`'chlorine'`のみで、そのままでは403相当のエラーになるため）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（違反車両のグラフ→ツールバー→一覧の並び、備品の並べ順トグル・年月バナー・伝票出力ボタンの有効/無効状態、修理伝票シート2件分をPC幅・モバイル幅でスクリーンショット）をPlaywrightで確認した。修理伝票シートは添付の様式画像と見比べ、タイトル・取替日/ビル名の行・階/テナント名/受領印の表・◆ランプ取替の表・担当者欄の配置がいずれも一致することを確認した。**実際のテナント設置データでのPDF生成（実データでの型番・署名画像の埋め込み・2件/ページの改ページ）と、違反車両・備品画面の実機確認はまだ**。

173. **172番（違反車両の並び順移動・備品の年月順表示/修理伝票PDF出力）を実機で「OKです」と確認済み。あわせてテスト明細2件をDB直接削除（2026-08-26）**: 「8/25, 8/26で備考欄に「テスト」と書いた２件の伝票を削除してほしい（画面から削除できないため）」との依頼。
    - **調査**: Supabaseで`equipment_transactions`を`note ilike '%テスト%'`で検索したところ、`txn_no=1031`（2026-08-25、テナント「小泉産業株式会社　情報システム部」、担当者未入力）と`txn_no=1037`（2026-08-26、テナント「（株）FPアライアンス」、担当者「西川」）の2件が該当した。どちらも`reason='tenant'`で`signature_key`が設定済み（署名済み）のため、166番のテストレコードと同様、`admin`ロール以外は削除できない仕様（9章）に阻まれて画面から削除できない状態だった。
    - **対応**: Supabase MCPで該当2件を直接`DELETE`した。166番と同じ理由で、紐づく署名画像（Storageの`equipment/signatures/98f8256a-....png`・`equipment/signatures/76543a77-....png`）はSQLからの直接削除を拒否する仕組み（`storage.protect_delete()`）のため削除できておらず、参照の無いファイルとして残っている（実害はない）。
    - 検証: 削除後`note ilike '%テスト%'`が0件になったことをSupabaseで確認。

174. **【障害】備品の出庫（テナント設置）画面でテナント候補が全件出ず、7階のテナントが選べない不具合を修正。あわせてテナントマスタの一覧画面を新設（2026-08-26）**: 「テナントリストにテナントが全件出ていない。少なくとも7階のテナントが選べない」「テナントマスタを紹介できる画面を用意してほしい。ダッシュボードにジャンプ用のボタンも追加してほしい」との依頼。
    - **①テナント候補が全件出ない不具合の調査**: `EquipmentOutForm.jsx`のテナント`Combobox`自体は退去済みも含め全テナントを取得・保持しており、絞り込みロジックにも問題は無かった。原因は共通部品`src/components/Combobox.jsx`の`filtered = list.slice(0, 20)`——検索文字が空のとき（＝欄をタップして候補を全部見ようとしたとき）でも先頭20件しか候補に出さない実装になっていたこと。Supabaseで確認したところ現在の有効テナント（`moved_out=false`）は32件あり、一覧APIは`floor`昇順・`name`昇順で返すため、階数の大きい7階のテナントがちょうど20件目より後ろに押し出されて一切候補に出てこない状態だった（テナントに限らず、担当者・設置場所等の候補が20件を超える他の画面でも同様に起こり得る潜在バグだった）。
    - **修正①**: 候補欄（`.ui-combobox-list`）は元々`max-height:240px; overflow-y:auto`でスクロールする作りのため、件数を増やしても表示は崩れない。上限を20件→200件に引き上げ、テナント32件を含め実用上想定される候補数では実質全件表示されるようにした。
    - **②テナントマスタ紹介画面の新設**: 新規`src/pages/EquipmentTenants.jsx`（ルート`/equipment/tenants`）を追加した。テナント情報はFileMakerを正として同期される参照専用データ（equipment-plan.md 2-6・7-1）のため、この画面は一覧表示のみで作成・編集・削除機能は持たせていない。表示は階（B/1〜7・空欄＝共用部の順）でグルーピングし、各グループ内は名称の五十音順。列は請求先コード・テナント名・略称・状態（退去済みバッジ）・備考。長いテナント名で表内の文字が1文字ずつ折り返る見た目になっていたため（`.ui-table`は`width:100%`で縮むだけで横スクロールが発動しない）、`.equipment-tenant-table`に`min-width:640px`を持たせて`.ui-table-wrap`の横スクロールが働くようにした（`.logs-table`の狭幅対応と同じ考え方）。
    - **③導線の追加**: `Portal.jsx`（ダッシュボード）の「その他」リンクに「テナントマスタ」を追加（「備品マスタ」の並び）。`AppHeader.jsx`のパス→タイトル対応表に`/equipment/tenants`（`備品`より前に置き前方一致で誤判定しないようにした。`/equipment/items`と同じ理由）と、備品セクション表示中のハンバーガーメニューにも「テナントマスタ」ボタンを追加した（owner役割には出さない。「備品マスタ」と同じ扱い）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（テナントマスタの一覧をPC幅・モバイル幅、ダッシュボードの「その他」リンク欄）をPlaywrightで確認し、長いテナント名でも横スクロールで1行に収まること、モバイル幅でもリンクの並びが崩れないことを確認した。Combobox上限の変更はロジックが単純（`slice`の引数変更のみ）なため実機確認は必須としないが、実際のテナントデータでの動作は依頼元による確認をお願いしたい。

175. **テナントマスタの見た目調整：階の帯を他画面と同じグリーンに、階の文字を大きく太字に、明細のテナント名を太字に（2026-08-26）**: 174番の一覧画面に対する仕上げの依頼。
    - **対応**: 174番では備品マスタ（`EquipmentItems.jsx`）と共通の`.equipment-master-group-head`（薄いグレー・小さめ・`--text-muted`）をそのまま流用していたが、依頼を受けてテナントマスタ専用の`.equipment-tenant-floor-head`を新設し、他画面の見出し行（自主検査表ヘッダ・日報カレンダーの曜日行・備品在庫一覧の備品名バナーで使っている`color-mix(in srgb, var(--status-done) 12%, var(--bg-muted))`＝カンバン「完了」列相当のグリーン）と同じ色に変更した。文字サイズも`--fs-xs`(12px)/600→`--fs-xl`(20px)/700に拡大し、他の「集計見出し」（`.ui-group-head`・`.equipment-stock-group-head`等）と揃えた。備品マスタ側の`.equipment-master-group-head`自体は変更していない（依頼はテナントマスタに限定されていたため）。明細のテナント名セル（テナント名列）には新規`.equipment-tenant-name-cell { font-weight: 700 }`を付け、太字にした。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTMLをPlaywrightでPC幅にてスクリーンショットし、階の帯がグリーンで大きく太い文字になっていること、テナント名が太字で表示されること、備品マスタ側の見た目に影響が無いこと（クラス名を分けたため）を確認した。

176. **テナントマスタ：PC幅を自主検査表と同じ広さにし、テナント名の折り返しを無くす（2026-08-26）**: 「PCの画面では自主検査くらいに横幅を十分とってテナント名の折り返しがないくらいの幅をとってほしい」との依頼。
    - **対応**: `EquipmentTenants.jsx`のコンテナ幅指定を、一覧・フォーム向けの`.ui-container.is-narrow`（`--page-narrow`=900px。備品・違反車両等の他の一覧画面と同じ）から、表が主役の画面向けの`.ui-container.is-wide`（`--page-wide`=1200px。自主検査表と同じ）に変更した。表側（`.equipment-tenant-table`）の`min-width:640px`はそのまま残しており、狭幅では引き続き横スクロールにフォールバックする。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTMLを1300px幅（一般的なPC画面相当）でPlaywrightスクリーンショットし、表が1200px幅いっぱいに広がり、長いテナント名（「合同会社備後町富士法律経済研究所」）でも折り返さず1行に収まることを確認した。

177. **【障害】全ページでスクロールバーの位置がおかしい（窓の右端に空白の帯があり、実際のスクロールバーはその内側＝窓の内部に出る）を修正（2026-08-26）**: 実機のスクリーンショット添付で、ハンバーガーメニューを開いた状態の画面の右端に、スクロールバー用らしき縦の白い帯があるにもかかわらず、実際のスクロールバー（灰色のつまみ）はそこから離れた内側に出ている、との報告。
    - **原因**: 「常時表示の細いスクロールバーにする」ための`scrollbar-gutter: stable`（Firefox向け`scrollbar-width`/`scrollbar-color`も同様）を、170番のアプリシェル導入より前からずっと`html`要素に付けたままにしていた。170番でページ全体を`position: fixed`のアプリシェル化した結果、`html`/`body`自体は一切スクロールしなくなり、実際にスクロールするのは各画面の`.app-scroll`（`.ui-container`と同一要素。設定画面だけ`.settings-container`）になっていた。`scrollbar-gutter: stable`は「その要素の右端にスクロールバー分の余白を常に確保する」機能のため、**スクロールしなくなった`html`が窓の真の右端に使われない余白を確保し続け、実際にスクロールする`.app-scroll`側のスクロールバーは（`.ui-container`が`max-width`+`margin-inline: auto`で中央寄せされた別の箱のため）その内側の、狭めた箱自身の右端に出る**、という二重のズレになっていた。170番の実装時にこの副作用を見落としていた。
    - **修正①**: `scrollbar-gutter: stable`・Firefox向け`scrollbar-width`/`scrollbar-color`を`html`（`src/index.css`）から、実際にスクロールする`.app-scroll`（`src/styles/ui.css`）と`.settings-container`（`Dashboard.css`。設定画面専用の内部スクロール要素）に移設した。
    - **修正②**: `.ui-container.is-narrow`/`.is-wide`の中央寄せ方式を、`max-width` + `margin-inline: auto`（要素自体を狭めて中央に置く）から、`width: 100%`のまま左右パディングだけを`padding-inline: max(var(--page-pad-x), calc((100% - 幅) / 2))`で広げる方式に変更した。要素自身の幅は常に親（画面いっぱい）のままなので、この要素（`.app-scroll`でもある）のスクロールバーは常に窓の真の右端に出る。広い画面での見た目上の中央寄せ・狭い画面での通常パディングは、どちらも維持される（`max()`により、コンテンツ幅の指定値より画面が狭ければ自動的に通常パディングにフォールバックする）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTML（`.ui-container.is-narrow.app-scroll`）をPlaywrightで1400px幅・390px幅の両方で開き、`getBoundingClientRect()`で要素の右端が常に`window.innerWidth`と一致する（＝要素が常に窓いっぱいの幅を保ち、その右端にスクロールバーが来る）ことを数値で確認した。1400px幅では中身が900px（`--page-narrow`）に中央寄せされたまま見た目が変わらないこと、390px幅では通常のパディングに戻ることもスクリーンショットで確認した。実機で「完璧に直りました」と確認済み。

178. **日報の入力画面：エビデンス写真のドラッグ＆ドロップ枠を違反車両の枠サイズに揃える（2026-08-26）**: `.photo-grid`（日報詳細の写真アップロード欄）の`grid-template-columns`が`.parking-grid`（違反車両の写真欄）より小さい値のままで、同じような用途の枠なのに日報側だけ小さく表示されていた。
    - **対応**: `src/pages/Dashboard.css`の`.photo-grid`を`.parking-grid`と同じ値に統一。デスクトップは`repeat(auto-fill, minmax(150px, 1fr))`→`repeat(auto-fill, minmax(260px, 1fr))`、モバイル（`max-width: 640px`）は`repeat(auto-fill, minmax(120px, 1fr))`→`1fr`（1カラムで幅いっぱい）に変更した。
    - 検証: `npm run build`が通ることを確認。

179. **設計書・引き継ぎ書の未反映箇所を174〜178番に合わせて更新（2026-08-26）**: 実装は完了・デプロイ済みだったが設計書側が古いままだった箇所をまとめて是正した。
    - `docs/equipment-plan.md` 5-7「テナント一覧」: 当初計画（デフォルト備品の編集・同期ボタン＋最終同期表示）のままだったのを、実際に実装した**完全参照専用**（階ごとのグリーン帯グルーピング・`is-wide`幅・きっかけとなったCombobox 20件上限の不具合）に書き換えた。
    - `docs/task-management-spec-cloudflare.md`「スクロールバーの見た目」節: 2026-07-21時点の`html`要素へのscrollbar-gutter付与のままだったのを、170番のapp-shell化で実スクロール要素が`.app-scroll`に変わったこと・177番でCSSを移設し`.ui-container`の中央寄せ方式も変更したことを追記した。あわせて`.parking-card-photos`の古い比較コメント（「作業写真一覧のモバイル時と同じ値」）が178番の変更で不正確になっていたため注記を追加（`src/pages/Dashboard.css`のコメントも同様に修正）。
    - `docs/ui-standard.md` 2章: 3層構成の図・骨格コードに、170番のapp-shell構造（`.ui-page`が`position:fixed`、実スクロールは`.app-scroll`）の説明と、骨格コード例への`app-scroll`クラス追記が漏れていたため追加。`.ui-sticky-head-2`のオフセット計算式の説明も、177番より前の`calc(var(--app-header-h) + var(--sticky2-h, 0px))`のままだったのを現行の`var(--sticky2-h, 0px)`に修正した。
    - 検証: `npm run lint`・`npm run build`が通ることを確認（ドキュメントのみの変更のため機能への影響はない）。

180. **【障害再発防止】Supabase無料プランのDBを毎日GitHub Actionsで自動バックアップ（2026-08-27）**: 2026-08-25の移行事故（148番）でSupabaseがfreeプランのため自動バックアップ・ポイントインタイム復元が無く、正規の復元手段が無かったことを受けて導入。
    - **対応**: `.github/workflows/backup.yml`を新設し、毎日JST03:00（`workflow_dispatch`で手動実行も可）に`pg_dump`で`schema.sql`（スキーマ）・`data.sql`（業務データ）・`auth_data.sql`（認証ユーザー）を取得し、別のprivateリポジトリ`eiwapublic-admin/task_management-backups`へコミット・pushする。世代管理はGit履歴そのもの。Session pooler（5432）を使用（Transaction poolerはpg_dumpの前提であるprepared statementに非対応、直結はGitHub ActionsランナーがIPv4のため有料アドオンが必要で使えない）。バックアップ結果は`activity_logs`（`log_type='backup'`。マイグレーション`allow_backup_activity_log_type`で許可値追加）にも記録し、アプリの`/logs`画面で確認できるようにした（`src/pages/Logs.jsx`にラベル追加）。手順書`docs/disaster-recovery.md`（復元手順・年1回の復元ドリル）を新設し、知見をプロジェクトスキル`.claude/skills/supabase-github-backup/`としてまとめた。
    - **人手のセットアップが必要**: バックアップ先リポジトリの作成・そのリポジトリ限定のfine-grained PAT発行・このリポジトリのGitHub Secrets（`SUPABASE_DB_PASSWORD`/`BACKUP_REPO_TOKEN`）登録は、このセッションからは実行できないダッシュボード操作のため依頼元に依頼。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。実際のワークフロー実行確認は依頼元による初回セットアップ後（181番参照）。

181. **日次DBバックアップ（180番）の初回実行が失敗し、poolerホスト名を修正（2026-08-27）**: 依頼元がリポジトリ作成・PAT発行・Secrets登録を完了し、Actionsタブに「Daily backup」が表示されないと報告→原因は`backup.yml`が作業ブランチにコミットされたまま`main`未マージだったこと（GitHubは既定ブランチに存在するワークフローしか一覧・`workflow_dispatch`の対象にしない）と判明、mainへマージしてデプロイし解消。続けて手動実行したところ`FATAL: (ENOTFOUND) tenant/user postgres.pfiogfdnbctunkhslmcp not found`で失敗。
    - **原因**: `DB_HOST`に設定していたSession poolerのホスト名`aws-0-ap-southeast-2.pooler.supabase.com`が、実際にこのプロジェクトに割り当てられたノード番号と異なっていた（180番のコード導入時のコメントで「初回実行前に実際のホスト名と一致するか確認すること」と警告していた点が的中）。依頼元にSupabaseダッシュボードの「Connect」→「Session pooler」の接続文字列を確認してもらったところ、正しくは`aws-1-ap-southeast-2.pooler.supabase.com`だった。
    - **対応**: `.github/workflows/backup.yml`の`DB_HOST`を`aws-1-ap-southeast-2.pooler.supabase.com`に修正。
    - 検証: 依頼元による再度の手動実行（`workflow_dispatch`）で成功を確認する必要あり（下記チェックリスト参照）。

182. **日次DBバックアップ（180・181番）の復元ドリルを本稼働（2026-09-01週）開始前に実施（2026-08-27）**: `docs/disaster-recovery.md`7章の「年1回の復元ドリル」を前倒しで実施し、バックアップが実際に復元可能であることを確認した。
    - **手順**: ①本番とは別に無料の検証用Supabaseプロジェクト`task_management-restore-drill`を新規作成（月額$0を確認の上、依頼元の同意を得て作成）。②このAI実行環境からは生のPostgres接続（ポート5432）がネットワークポリシー上ブロックされているため、`.github/workflows/restore-drill.yml`という使い捨てのGitHub Actionsワークフロー（`workflow_dispatch`限定。`backup.yml`と同じ構成でSession poolerに接続し`schema.sql`→`auth_data.sql`→`data.sql`の順に流し込む）を一時的に追加して実行した。③検証用プロジェクトのDBパスワード・poolerホスト名（`aws-0-ap-southeast-2.pooler.supabase.com`。本番の`aws-1-`とは別）は依頼元にダッシュボードで確認してもらい、パスワードは一時的なGitHub Secret`DRILL_DB_PASSWORD`として登録してもらった。
    - **結果**: `schema.sql`の想定内エラー（`schema "public" already exists`等）以外はエラーなく復元完了。主要18テーブル全ての件数を本番と突き合わせ、`activity_logs`（バックアップ取得後に増えた分だけ本番が6件多い＝想定通り）以外は完全一致（tasks 189・users 6・daily_reports 3514・report_entries 4142・equipment_transactions 829 等）。**バックアップからの復元が実際に機能することを確認できた。**
    - **後片付け**: ドリル用ワークフロー`.github/workflows/restore-drill.yml`を削除。依頼元に一時Secret`DRILL_DB_PASSWORD`の削除と検証用プロジェクト`task_management-restore-drill`の削除を依頼し、**いずれも実施済みと確認済み**。
    - 検証: 上記の件数突き合わせにより確認済み。

183. **処理ログ画面（`/logs`）に一覧の再読み込みボタンを追加（2026-08-27）**: 依頼元からの要望。ログ一覧の右上に、再読み込みで一般的に使われる円形の矢印アイコンを配置した。
    - **対応**: 新規`IconRefresh`（`src/components/Icons.jsx`。2本の矢印が円を描く一般的な形状）を追加。`Logs.jsx`の`fetchLogs`呼び出しを`load`関数として切り出し、`FeatureHeader`の`actions`（右側）にアイコンのみのボタンとして配置した。押すと一覧を再取得する間、`.icon-btn-refresh.is-loading`でアイコンを回転させて進行中と分かるようにした（既存の一覧表示は保持したまま更新するため、初回読み込み時の「読み込み中…」表示とは独立）。
    - 検証: `npm run lint`・`npm run build`が通ることを確認。ビルド後CSSを使った静的HTMLをPlaywrightでPC幅表示し、アイコンがヘッダー右上に表示されること・`is-loading`時に回転アニメーションが定義通り効くことを確認した。

184. **【障害調査・棚上げ】日次バックアップのスケジュール発火を試験したが、GitHub Actions側の遅延・障害の疑いで確認できず（2026-08-27）**: 180・181番で`workflow_dispatch`（手動実行）による成功は確認済みだったが、`schedule`イベントによる自動発火自体は未確認だったため、依頼元の希望で試験した。
    - **手順**: `backup.yml`のcronを一時的に`50 22 * * *`（実行の約15分後）に変更してmainへデプロイ。
    - **結果**: 予定時刻を30分以上過ぎても`event:"schedule"`のワークフロー実行が1件も記録されなかった（`workflow_dispatch`のみ2件のまま）。依頼元が確認したところ、**同時間帯に別のアプリのGitHub Actionsスケジュール実行も同様に発火していなかった**とのことで、このリポジトリ・このワークフロー固有の設定ミスではなく、**GitHub Actions側の広域な遅延または障害の可能性が高い**と判断した（このAI実行環境からは`githubstatus.com`への外部アクセスがネットワークポリシー上ブロックされており、GitHub公式の障害情報を直接確認することはできなかった）。
    - **対応**: cronを本来の`0 18 * * *`（毎日JST 03:00）に戻した。`workflow_dispatch`による実行自体は180・181番で問題なく成功しているため、**バックアップの仕組み自体に不具合はない**と判断している。
    - **残タスク**: 今夜（2026-08-27深夜、JST 03:00）の本番スケジュール実行が実際に成功するか、翌日以降に`/logs`画面またはGitHub Actionsの実行履歴で確認する必要がある。連続して発火しない場合は、GitHub側の障害収束を待つか、Actionsの設定（リポジトリの「Disable Actions」等になっていないか）を再確認すること。

185. **処理ログ画面：アプリヘッダとの間に隙間があり明細が透けて見える不具合を修正（2026-08-28）**: 「アプリのヘッダと処理ログ機能のヘッダの間に隙間があって、明細が見えてしまっている」との実機報告への対応。
    - **調査**: `.ui-container`（＝`.app-scroll`）自身が上パディング（`var(--page-pad-y)`）を持ち、その直下の子要素として機能ヘッダ（`.ui-feature-head`。`position: sticky; top: 0;`）を置く構成になっていた。`position: sticky`の張り付き位置は「最も近いスクロールコンテナのパディング込みの上端」を基準に決まるため、コンテナ自身の上パディング帯（アプリヘッダ直下）は機能ヘッダの不透明な背景で覆われないまま残る。パディングは何かを塗って隠しているわけではないため、スクロールで一覧の行の端がちょうどその帯に重なると、行の内容がそのまま透けて見えていた。Playwrightで`.logs-container`をスクロールさせながら`document.elementFromPoint()`で帯の位置に実際に何が描画されているかを走査し、`scrollTop`が一定値を超えると`<td>`や`<span class="logs-type...">`などの行の要素がヒットすることを数値で確認して再現した（`docs`のスキル `sticky-header-overflow-trap` 参照）。
    - **試みて効かなかった対策**: コンテナの上パディング分だけ機能ヘッダを`margin-top`のマイナスで引き上げ、同じ量を機能ヘッダ自身の内側の余白に付け替える案を最初に試したが、Playwrightでの実機検証で効果がないことが分かった。`position: sticky`な要素は、スクロールコンテナのパディング境界の外（＝パディング帯そのもの）へは`margin`では出られない仕様のため。
    - **修正**: `src/styles/ui.css`に、機能ヘッダが`.ui-container`の最初の子要素になっている場合だけコンテナ自身の上パディングを0にし、同じ量を機能ヘッダ自身の内側の余白（`padding-top`）として持たせるルールを追加（`.ui-container:has(> .ui-feature-head:first-child)`）。機能ヘッダの不透明な背景がこの帯ごと覆うようになり、見た目の位置（フィルタ行がアプリヘッダから見える距離）は変えずに解消した。機能ヘッダをこの並びで使う画面（処理ログ・アーカイブ・備品・備品マスタ・残留塩素等検査・自主検査表・日報一覧・設定など）すべてに共通して効く直し方なので、画面ごとの個別対応は不要。
    - **検証**: `npm run build`のコンパイル済みCSSを使い、処理ログ画面のDOM構造を再現した静的HTMLをPlaywright（ヘッドレスChromium）でスクロールさせ、`elementFromPoint()`による走査で「どのスクロール量でも見出し以外の要素が透けて見えない」ことを数値で確認。**依頼元が実機で確認し「OKです」と確認済み**。

186. **日次バックアップの`schedule`（本番スケジュール）による初回自動発火を確認（2026-08-29）**: 184番で棚上げにした「本番スケジュールが実際に自動発火するか」の確認。予約したセッション再開（`send_later`）で`mcp__github__actions_list`（`resource_id:"backup.yml"`）と`activity_logs`（`log_type='backup'`）を確認した。
    - **結果**: `Daily backup`の実行#3が`event:"schedule"`・`conclusion:"success"`で記録されており（`run_started_at: 2026-08-29T01:38:17Z`）、`activity_logs`にも同時刻の成功ログが追加されていた。**本番cron（`0 18 * * *` UTC＝毎日JST 03:00）による自動発火・バックアップ成功を初めて確認できた**。
    - **注意点（残る課題）**: 発火時刻は本来の予定（UTC 18:00＝JST 03:00）から**約7時間38分遅れ**だった（UTC 01:38、＝JST 10:38）。184番で疑ったGitHub Actions側の`schedule`イベント遅延は依然として発生しており、**「毎日必ずJST 03:00ちょうどに走る」という前提は置けない**。バックアップ自体は（遅れて）成功しているため実害はないが、翌日になっても`/logs`にバックアップ記録が無い場合は「まだ遅延中」の可能性が高く、慌てて障害と判断しないこと。逆に、丸1日以上記録が無い場合は本当に発火していない可能性があるため、その場合は`workflow_dispatch`での手動実行を検討すること。
    - **対応**: 本件はGitHub Actions側の挙動であり、このリポジトリの設定を追加で変更する必要は無いと判断。ドキュメントの更新のみ行った。

187. **会議室予約表のPDF出力を追加、処理ログの日付見出しを濃く・大きく修正（2026-08-29）**: 添付の紙様式（「備後町コイズミビル５階　会議室利用申込書」）と同じフォーマットでPDF出力できるようにしてほしい、との依頼。あわせて処理ログ画面の日付グルーピング行が見つけにくいとの指摘。
    - **会議室予約表PDF**: 日報カレンダー画面（`activeView === 'calendar'`のときだけ）の機能ヘッダ右上に「↓ 会議室予約表」ボタンを追加。押すと表示中の月の会議室予約表をPDFで出力する（初回はA4縦で作ったが、日付・曜日＋18列の時間帯を並べる横に長い表のため見づらいとの指摘を受け、**A4横に変更**。見出し行も対象月の札とタイトルを縦に積まず1行にまとめ、縦の余白を日の行の高さに回した）。
        - **様式**: タイトル（「備後町コイズミビル５階　会議室利用申込書」）・対象月の黄色い札・日付＋曜日＋9:00〜18:00（30分刻み・18列）の表・記入例の行（10:00〜12:30の予約例）・下部の注意書きを、添付PDFの見た目にできるだけ寄せた。**土曜＝薄い青、日曜・祝日・休館日＝薄いピンクの背景**を付ける（祝日は既存の`/api/report/holidays`、休館日は既存の`closed_days`をそれぞれ流用。新しいAPIは不要だった）。
        - **ページ分割**: 自主検査表PDF（列数16固定で分割）と異なり、この様式は行数（日数）に制約が無いため、月の日数を単純にちょうど半分に分けて2ページにする（`halfMonthDayRanges()`。31日の月は前半16日・後半15日）。どちらのページも表がA4いっぱいに収まるよう、日の行の高さを`--mr-row-h`というCSSカスタムプロパティでその半月の日数から逆算している（コンポーネント側で`calc()`の文字列を組み立てて`style`に渡す）。
        - **実装**: `src/components/MeetingRoomSheet.jsx`/`.css`（画面外に描画してhtml2canvasで撮る紙様式シート。自主検査表の`InspectionSheet.jsx`と同じ作り方）、`src/hooks/useMeetingRoomPdfExport.jsx`（同じく`useInspectionPdfExport.jsx`と同じ作り方のフック）、`src/lib/reports.js`に`halfMonthDayRanges()`を追加。PDFのプレビュー配信は既存の`/api/report/inspection-pdf-preview`エンドポイントを共用するため、Worker側は`VALID_PDF_KINDS`に`'meeting-room'`を1行追加しただけで済んだ（`worker/lib/reports.js`）。
        - **検証**: `npm run build`のコンパイル済みCSSを使い、9月（30日・前半後半とも15日）と10月（31日・16日/15日）の2パターンをPlaywright（ヘッドレスChromium）で静的に再現し、様式の見た目・土日祝日休館日の色分け・16行ページでも用紙からはみ出さないことを確認。**実機での確認、および紙の原本との細部の見比べは依頼元に依頼したい**。
    - **処理ログの日付見出し**: 見出し行の背景を`var(--bg-subtle)`（ほぼ白）から濃いグレー（`var(--text-faint)`。従量課金画面の見出しバーで既に使っている色を再利用）に変更し、日付ラベルの文字サイズも`--fs-lg`に拡大した（`src/pages/Dashboard.css`）。
    - **設計書への反映**: `docs/task-management-spec-cloudflare.md`のカレンダー型・処理ログの各節に追記済み。

188. **会議室予約表PDFの2件の修正（2026-08-29。187番の続き）**: 依頼元から「アプリを閉じて開き直すとA4横になった（PWAが旧バージョンをキャッシュしていただけで不具合ではなかった）」と確認いただいたのち、記入例の見た目についてもう1件依頼。
    - **記入例の矢印**: 予約時間帯（「10:00〜12:30」）の下の区切り線が、依頼元の紙の原本では両端が矢じるしになった両矢印だったため、単なる下線から実際の両矢印（線＋左右の三角形をborderだけで作る。`.mr-example-arrow`/`.mr-example-arrowhead`）に変更した。`MeetingRoomSheet.jsx`/`.css`。
    - **検証**: Playwrightで記入例セルを単独スクリーンショットし、矢印の見た目・行の高さへの収まりを確認。
    - **毎時00/30間の縦罫線を点線化（2026-08-30の追加依頼）**: 「毎時00と30の間の縦罫線を細くして点線にしてほしい」との依頼。毎時の境界線（30→次の00）は太さ0.15mmの実線のまま残し、**00と30の間だけ**太さ0.1mmの点線にした（`.mr-sheet-table`は`border-collapse: collapse`のため、境界を挟む両側のセルに同じ太さ・スタイルを指定しないと片方の実線に負けて点線が反映されない点に注意。列見出し2行目（`.mr-row-minutes`）は日付・曜日の2列を持たないため`nth-child(odd/even)`、日の行は2列分ずれるため`nth-child(2n+3/2n+4)`で「00」「30」の列を判定している。記入例の行はcolspanで個々のセルを持たないため対象外）。**依頼元が確認し「OKです」と確認済み**。

189. **雛形ファイル（業務で使う資料テンプレート）機能を新設（2026-08-30）**: 「業務で使用する雛形のファイルを登録していつでもダウンロードできるようにしたい」との依頼。ハンバーガーメニュー・ダッシュボードの「雛形ファイル」（`/documents`）から入る新機能。
    - **管理情報**: メタ情報から自動取得する項目（物理ファイル名・拡張子・サイズ）と、登録画面で入力する項目（資料名称・備考・分類）を分けた。**ファイルの最終更新日付だけは特殊**で、multipart/form-data自体にはOS側のファイル更新日時を運ぶ仕組みが無いため、ブラウザがファイル選択時に読める`File.lastModified`をフロントエンド側で読み取り、`modified_at`という別フィールドでアップロードと一緒に送っている（`src/lib/documents.js`の`createDocument()`）。
    - **分類の選択**: 既存データの分類から選べるようにするため、備品管理の「担当者/場所/調達先」サジェスト（`handleEquipmentSuggest`）と同じ考え方で`GET /api/documents/suggest`を新設。直近500件の`category`列を取得しJS側でMapに積んで重複除去する方式（SQLの`DISTINCT`は使っていない）。`Combobox.jsx`（自由入力＋候補選択）にそのまま渡す。
    - **一覧**: 分類でグルーピングし、グループ内は資料名称順（`localeCompare('ja')`）に並べる。備品マスタの年月グループ（`Map`に積んでentriesをsortする方式）と同じ組み方。
    - **ファイル保管**: Supabase Storageに新しいバケット`work-templates`を追加（既存の`report-photos`は写真専用のため分けた）。`worker/lib/storage.js`の`putObject`/`getObject`/`deleteObject`に`bucket`引数を追加し、既定値（`report-photos`）を変えずに新バケットへ対応した。
    - **DB**: 新テーブル`document_templates`（`supabase/schema.sql`に追記、Supabase MCPで`add_document_templates`マイグレーションを適用済み）。分類はチェック制約の無い自由入力の`text`（固定の enum にしなかった）。
    - **権限**: 一覧・ダウンロードは全ロール（owner・備品出庫限定ロールも含む）が可能、登録・削除はstaff/adminのみ（`worker/lib/documents.js`の`requireAuth(req, {write:true})`）。フロント側もowner等では「＋登録」ボタン・削除ボタン自体を出さない。
    - **バックアップへの対応**: `.github/workflows/backup.yml`は`--schema=public`でpublicスキーマ全体を`pg_dump`しているため、新しいテーブルは**設定変更なしで**翌日以降の日次バックアップに自動的に含まれる（メタ情報＝DBの行データが対象。**Storageに置いたファイル本体はpg_dumpの対象外**なので、実際のファイルまでバックアップに含めたい場合は別途対応が必要。今回の依頼は「この情報（管理情報）を含める」だったため対応不要と判断したが、今後ファイル本体の世代管理も必要になった場合は要検討）。
    - **実装ファイル**: `worker/lib/documents.js`（新規）・`worker/lib/storage.js`（bucket引数追加）・`worker/index.js`（ルーティング追加）・`src/lib/documents.js`（新規）・`src/pages/DocumentTemplates.jsx`/`.css`（新規）・`src/components/DocumentTemplateForm.jsx`（新規）・`src/App.jsx`/`src/pages/Portal.jsx`/`src/components/AppHeader.jsx`（導線追加）・`supabase/schema.sql`。
    - **検証**: `vite dev`のローカルサーバーにPlaywrightで接続し、`/api/documents`系のレスポンスをモックして一覧表示（分類グルーピング・並び順）・登録（ファイル選択時の物理ファイル名/サイズ/更新日の自動表示を含む）・ダウンロード・削除・owner（閲覧専用ロール）でのボタン非表示・ダッシュボードの導線表示/非表示を一通り確認。**実データでの動作・実機確認は依頼元に依頼したい**。

190. **雛形ファイルのプレビュー化・業務メニュー整理・自主検査表画面の導線削除（2026-08-30。189番の続き）**: 4件の依頼をまとめて対応。
    - **雛形ファイルを「ダウンロード」から「プレビュー」に変更**: 「一旦プレビューを表示し、可能ならダウンロードなしでOS既定のアプリで表示できるようにしてほしい」との依頼。PDF・画像は既存の添付ファイルプレビュー・自主検査表PDFと同じ「短時間有効な署名トークン＋実URLへの`<iframe>`ナビゲーション」方式（`multi-env-attachment-preview`スキル）で`AttachmentPreview.jsx`にアプリ内表示し、プレビュー内の「ダウンロード」ボタンで従来どおりのBlobダウンロードもできるようにした。Word/Excel等ブラウザに内蔵ビューアが無い形式は、同じ実URL（`Content-Disposition: inline`）を新規タブへ直接ナビゲーションさせ、ブラウザ・OS側の既定の扱いに委ねる。サーバー側は`POST /api/documents/preview-token`（120秒有効なJWT発行）と`GET /api/documents/download`への`preview_token`対応を追加（Gmail添付プレビューの`handleAttachmentPreviewToken`と同じ設計。`worker/lib/documents.js`）。
      - **実装時に踏んだ罠**: 非同期のトークン発行を待ってから`window.open(url, '_blank')`すると、クリックというユーザー操作から切り離されたとポップアップブロッカーに扱われて弾かれることがある。クリック直後に空タブを同期的に`window.open('', '_blank')`で開いておき、トークンが揃ってから`win.location.href = url`で遷移させる方式に修正。**さらに、開いた空タブに`'noopener'`を付けると`window.open()`の戻り値が`null`になり、後から`location`を操作できなくなる**という不具合をPlaywrightのテスト（新規タブが`about:blank`のまま遷移しない）で発見・修正した（配信先は自サイトのファイル配信APIであり任意の外部ページではないため`noopener`を外しても実害は無いと判断）。
    - **PC幅の業務メニュー（`NAV_ITEMS`）に「雛形ファイル」を追加し「自主検査」を削除**（`AppHeader.jsx`）。
    - **ダッシュボード・ハンバーガーメニューから「自主検査」の導線を削除**: ダッシュボードの統計カード（`Portal.jsx`）から自主検査カードを削除。自主検査表画面（`/reports/inspections`）自体・ルーティングは削除しておらず、URL直打ちでは引き続き開ける（「今後使われないと判断すれば廃止する」という依頼元の位置づけのため、様子見として残した）。
    - **自主検査表の「印刷用」PDFボタンを日報一覧へ移設**: 自主検査表画面から導線が無くなっても紙の様式でのPDF出力自体は使えるよう、`Inspections.jsx`にあった`useInspectionPdfExport`フックの呼び出し・ボタン・プレビュー系portalを`ReportList.jsx`（日報一覧）の機能ヘッダへ移し、キャプションを「印刷用」から「自主検査」に変更した。会議室予約表ボタン（カレンダー型のみ表示）と並べ、こちらは表示形式（リスト／カレンダー）に関わらず常時表示する。
    - **実装ファイル**: `worker/lib/documents.js`（プレビュートークン発行・inline配信対応）・`worker/index.js`（ルーティング追加）・`src/lib/documents.js`（`getDocumentPreviewUrl()`追加）・`src/pages/DocumentTemplates.jsx`（プレビュー化）・`src/components/AppHeader.jsx`（NAV_ITEMS）・`src/pages/Portal.jsx`/`.css`（カード削除）・`src/pages/ReportList.jsx`（PDFボタン移設）・`src/pages/Inspections.jsx`（PDFボタン削除）。DBスキーマ変更は無し。
    - **検証**: `vite dev`+Playwrightで、(1) PDF・画像のプレビューが`<iframe>`/`<img>`で開きプレビュー内の「ダウンロード」ボタンが機能すること、(2) Word/Excel相当のダミーファイルが新規タブへ正しいトークン付きURLで遷移すること（上記のポップアップブロッカー・`noopener`の不具合修正後に確認）、(3) PC幅の業務メニューから自主検査が消え雛形ファイルが追加されていること、(4) 日報一覧の機能ヘッダに「自主検査」PDFボタンが表示されること、(5) ダッシュボードから自主検査カードが消えていることを一通り確認。**実データ・実機での確認は依頼元に依頼したい**。
    - **実機報告を受けての追加修正（190番の続き。同2026-08-30）**: デプロイ後、依頼元から「Word/Excel等のファイルで真っ白のウインドウしか表示されず、ダウンロードフォルダへは保存されている」と報告があった。原因は**デスクトップ版Chrome等がWord/Excel形式を表示できるビューアを持たないため**、`Content-Disposition: inline`を指定していても無視してダウンロードだけを行い、`window.open()`で開いた空タブが空白のまま残っていたこと（PDF・画像側の`AttachmentPreview`モーダルは対象外で正常）。ダウンロード自体はブラウザのダウンロードマネージャ側で継続し、タブの生死とは無関係に完了するため、`win.location.href = url`で遷移させた後1.5秒待って`win.close()`する対応を追加し、空白タブが残らないようにした（`DocumentTemplates.jsx`）。Playwrightで新規タブが約3秒以内に自動で閉じることを確認済み。
    - **PDF判定を拡張子でも行うように強化（190番の続き。同2026-08-30）**: 「雛形ファイルは定期的に印刷だけを行う用途が多いため、PDFなら毎回すぐプレビュー表示させたい」との依頼。これまでPDF/画像の判定はDBの`mime`列（アップロード時のブラウザ報告値`File.type`）だけを見ていたため、環境によって`mime`が空・不正確に保存されているPDFは（拡張子が`.pdf`でも）新規タブでの表示に回ってしまう可能性があった。`file_ext`列（拡張子）でも判定するように`DocumentTemplates.jsx`の`handleOpen()`を修正し、`.pdf`/主要な画像拡張子（jpg/jpeg/png/gif/webp/bmp/heic/heif）ならmimeの値によらず必ずアプリ内プレビューへ回すようにした。`AttachmentPreview`自体もmimeTypeで表示方法を判定するため、拡張子だけでPDF/画像と判定した場合は実際のmime値ではなく判定結果（`application/pdf`／`image/*`）を渡すよう調整。Playwrightで`mime`が空文字のPDF相当データでも正しくプレビューモーダルが開くことを確認済み。

191. **雛形ファイル：原本とPDF版の2ファイル登録に対応（2026-08-30。190番の続き）**: 「1つの登録につきExcel/Word等の原本とPDFの2つの物理ファイルを登録できるようにしてほしい。原本がPDF以外の場合にPDFを生成して登録できるか（ユーザー操作を挟んでもよい）」との依頼。
    - **サーバー側でのOffice文書→PDF自動変換は実装していない**（Cloudflare Workers上で動く実用的な変換手段が無いため）。依頼元の「ユーザーのアクションを挟んでも良い」という許可を踏まえ、**依頼元が自分の環境（Word/Excelの「PDFとして保存」機能等）でPDF化したファイルを、原本とは別にもう1つ登録する**という運用にした。
    - **DB**: `document_templates`に`pdf_storage_key`（unique）・`pdf_original_filename`・`pdf_file_size`・`pdf_file_modified_at`の4列を追加（マイグレーション`add_document_templates_pdf_companion`。原本の列はそのまま残し、PDF版だけ別立てにした。分類・資料名称・備考は原本・PDF版で共通のまま）。
    - **登録画面**: 原本のファイル選択が済み、かつ原本がPDF以外のときだけ「PDF版（任意）」の2つ目のファイル欄を表示する（原本自体が既にPDFなら重複登録になるため出さない）。あとから登録することもできる旨を補足文で案内。
    - **一覧からの追加・差し替え**: 登録済みの行にも「＋ 追加」（未登録時）／「差し替え」（登録済み時）のリンクを設け、`POST /api/documents/pdf`（multipart、id・file必須）でいつでもPDF版を追加・上書きできるようにした（差し替え時は古いStorageオブジェクトを削除して孤児を残さない）。`DELETE /api/documents/pdf?id=`でPDF版だけを削除するAPIも用意した（サーバー側は実装済みだが、今回の依頼にはPDF単体削除のUIは含めていない。全体を消したい場合は行ごと削除すれば原本・PDF版とも削除される）。
    - **一覧の主操作（プレビュー）の優先順位**: PDF版が登録されている行は、プレビューアイコンが**PDF版を優先して**開く（雛形ファイルは印刷用途が多いため）。原本を見たい場合は「原本」欄の「開く」リンクから個別に開ける。
    - **プレビュー・ダウンロードAPI**: `POST /api/documents/preview-token`・`GET /api/documents/download`に`kind`（`'original'`|`'pdf'`。既定`'original'`）を追加し、原本／PDF版のどちらを対象にするか指定できるようにした。プレビュートークンの署名対象にも`kind`を含め、原本用トークンでPDF版を（またはその逆を）取得できないようにしている。
    - **実装ファイル**: `supabase/schema.sql`（列追加）・`worker/lib/documents.js`（`handleDocumentPdfAttach`/`handleDocumentPdfDelete`新設、`handleDocumentCreate`/`handleDocumentDownload`/`handleDocumentPreviewToken`をkind対応に拡張）・`worker/index.js`（`/api/documents/pdf`ルーティング追加）・`src/lib/documents.js`（`attachDocumentPdf()`/`deleteDocumentPdf()`追加、`createDocument()`/`getDocumentPreviewUrl()`/`downloadDocument()`をkind対応に拡張）・`src/components/DocumentTemplateForm.jsx`（PDF版の任意入力欄）・`src/pages/DocumentTemplates.jsx`/`.css`（一覧のPDF表示・追加/差し替え・主操作の優先順位）。
    - **検証**: `vite dev`+Playwrightで、(1) 原本のみの行に「PDF：未登録」＋「＋ 追加」が出ること、(2) 登録フォームで原本（Word相当）とPDF版を同時に選ぶと`pdf_file`フィールドを含めて送信されること、(3) 登録済みの行に後からPDFを追加すると一覧が更新され表示が「差し替え」に変わること、(4) PDF版がある行のプレビューアイコンがPDF版（`kind=pdf`）を優先して開くこと、(5) 原本の「開く」リンクは原本（`kind=original`）を指すこと、(6) owner（閲覧専用ロール）には登録・追加・差し替えの操作が一切出ないことを一通り確認。**実データ・実機での確認は依頼元に依頼したい**。

192. **雛形ファイル一覧のレイアウト変更・原本の差し替え対応・ストレージの孤児ファイルについての確認（2026-08-30。191番の続き）**: 一覧を指定フォーマットの2行組みに全面刷新する依頼と、Storageのゴミ（孤児ファイル）についての質問。
    - **一覧を2行組みのレイアウトに変更**: 1行目＝資料名称／[原本ボタン(黒・角丸「↓ 拡張子」＝ダウンロードのイメージ)]+ファイル情報／[PDFボタン(青・角丸「🔍 PDF」＝プレビューのイメージ)]+ファイル情報／削除（ゴミ箱）。2行目＝備考（インデント・グレーで控えめ）／原本の差し替えリンク（原本ボタンの真下）／PDFの差し替え or 追加リンク（PDFボタンの真下）。列は`table-layout: fixed`で幅を固定し、分類（グループ）が違ってもタブ位置が揃うようにした（グループごとに別々の`<table>`のため、内容依存の自動幅だとグループをまたいで列がガクガクしていた）。
      - **原本ボタンの意味づけを変更**: これまでの「まずプレビューを試みる」ボタンから、**常に原本を直接ダウンロードするボタン**に変更した（ボタンの見た目が「ダウンロードのイメージ」を意図しているため）。これにより、Word/Excel等を新規タブで開いてから空白タブを閉じる、というこれまでの回避策（189・190番）が丸ごと不要になった（`DocumentTemplates.jsx`からその実装を削除。単純化）。
      - **PDFボタンは「実質的にPDFとして開けるファイル」を優先表示**: 別登録したPDF版があればそれを、無くても**原本自体が既にPDF形式の場合はその原本**をプレビュー対象にする（`getEffectivePdf()`）。これが無いとPDF版が無い＝「未登録」表示になってしまい、原本自体がPDFの行でも一覧からプレビューできなくなってしまうところだった。
    - **原本ファイル自体の差し替えに対応**: これまでPDF版の追加・差し替えAPIしか無く、原本を差し替える手段が無かったため、新たに`POST /api/documents/original`（`handleDocumentOriginalAttach`）を追加した。PDF版と異なり形式は問わない。
    - **【要確認への回答】Storageの孤児ファイルについて**: 「差し替えを行った場合、Supabaseの保存フォルダにゴミが溜まるか。溜まる場合に簡単に特定できるか」との質問。
      - **通常運用では溜まらない**: 原本・PDF版とも、差し替え・削除のたびにDB更新の直後に古いStorageオブジェクトを削除している（`safeDeleteObject()`）。ゴミが残り得るのは、①Worker側の処理がオブジェクトのアップロード直後・DB更新前に異常終了する（ごく短い時間窓のみ）、②古いオブジェクトの削除自体がネットワーク的な理由で失敗する、の2パターンのみ。②は今回、削除失敗が差し替え自体を失敗扱いにしてしまわないよう`try/catch`で握りつぶし警告ログに留める設計にしたため（差し替え成功後にたまたま掃除だけ失敗するケースを「差し替え失敗」と誤表示しないための対応）、**理論上はごくまれに孤児が残り得る**。
      - **簡単に特定する方法**: Supabase Storageのオブジェクトメタ情報は`storage.objects`という実テーブル（SQLで直接クエリ可能）に入っている。`document_templates`の`storage_key`・`pdf_storage_key`のどちらにも一致しない`work-templates`バケット内のオブジェクトが孤児であるため、以下のSQLをSupabaseのSQL Editorで実行すれば一覧できる:
        ```sql
        select o.name, o.created_at, (o.metadata->>'size')::bigint as size_bytes
        from storage.objects o
        where o.bucket_id = 'work-templates'
          and o.name not in (
            select storage_key from document_templates
            union
            select pdf_storage_key from document_templates where pdf_storage_key is not null
          )
        order by o.created_at;
        ```
        ストレージキーは`crypto.randomUUID()`ベースで衝突しない値のため、この突き合わせだけで確実に孤児を特定できる（削除は該当行を確認のうえ、SupabaseダッシュボードのStorage画面かAPIで手動実行する想定。自動削除の仕組みは今回作っていない）。
    - **実装ファイル**: `worker/lib/documents.js`（`handleDocumentOriginalAttach`新設、`safeDeleteObject()`共通化）・`worker/index.js`（`/api/documents/original`ルーティング追加）・`src/lib/documents.js`（`attachDocumentOriginal()`追加、`postMultipart()`に共通化）・`src/pages/DocumentTemplates.jsx`/`.css`（一覧レイアウト全面変更）。DBスキーマ変更は無し（191番で追加済みの列をそのまま使う）。
    - **検証**: `vite dev`+Playwrightで、(1) 両方登録済み・原本のみ・原本自体がPDFの3パターンでボタン表示（拡張子表記・PDF表記・未登録表記）が正しいこと、(2) 原本ボタンのクリックが新規タブを開かず直接ダウンロードすること、(3) 原本自体がPDFの行でPDFボタンから`kind=original`でプレビューできること、(4) 原本の差し替え・PDFの追加がそれぞれ正しいAPIを呼び一覧に反映されること、(5) owner（閲覧専用ロール）には削除・差し替えの操作が一切出ないことを確認。あわせてスクリーンショットで、列幅が固定されて分類をまたいでもタブ位置が揃っていること・長いファイル情報が折り返して隣の列に重ならないことを目視確認した（最初の実装では折り返し設定漏れで隣の削除列に文字が乗り上げる不具合があり、`white-space: normal`に変更して修正）。**実データ・実機での確認は依頼元に依頼したい**。

193. **雛形ファイルの細部調整・ハンバーガーメニューの3領域整理（2026-08-30。192番の続き）**: 3件の依頼をまとめて対応。
    - **雛形ファイル登録時にファイル名を資料名称欄へ自動入力**: ファイル選択直後、資料名称欄が空の場合だけ、選択したファイル名から拡張子を除いた文字列を自動でセットするようにした（`DocumentTemplateForm.jsx`の`handleFileChange()`）。既に手入力済みの名称を選び直しで上書きしないよう、空のときだけ補完する。
    - **一覧の原本のサイズ・更新日をPDFと同じくボタンの下に移動、更新日→更新タイムスタンプに変更**: これまで原本・PDFともファイル情報をボタンの右横に`inline`表示していたが、`display: block`に変更してボタンの真下に1行で表示するよう統一した。あわせて表示内容も`formatDate`（日付のみ）から`formatDateTime`（`YYYY/MM/DD HH:mm`）に変更。横幅が足りず改行すると見づらくなるため、一覧テーブルの列幅（`table-layout: fixed`のnth-child指定）を資料名称26%／原本34%／PDF30%／削除10%に調整し、`white-space: nowrap`のまま1行に収まるようにした（`DocumentTemplates.jsx`/`.css`）。
    - **ハンバーガーメニューを3領域に再編**（`AppHeader.jsx`）: これまで画面ごとにバラバラに項目を出し分けていたメニューを、「トップ」「業務別メニュー」「共通メニュー」の3領域＋区切り線という明確な構造に整理した。
      - **トップ領域（iPhoneサイズのみ表示）**: ログインユーザー名を「〜さん」で表示し、その下に各業務（タスク・日報・備品・違反車両・残留塩素・雛形ファイル）へのショートカットを並べた。これはPC幅で常時表示されているヘッダー中央の業務メニュー（`.app-header-nav`）と同じ`NAV_ITEMS`を再利用しており、`.app-header-nav`を隠す閾値と同じ`@media (min-width: 769px)`で非表示にすることでPC幅とモバイル幅の重複表示を避けている。ここで「カンバン」表記だった項目を「タスク」に変更した（`NAV_ITEMS`自体の`label`を変更したため、PC幅の業務メニューバーにも同じ表記が反映される）。
      - **業務別メニュー（画面に応じて内容が変化。`businessMenuItems`として事前計算）**: タスク画面＝今すぐ取得／アーカイブタスク（旧アーカイブ）／タスク設定（旧設定）／「タスク」の仕組み（旧・当システムについて）。日報画面＝作業定型文の設定のみ（owner権限では非表示）。備品画面＝在庫一覧／備品マスタ／テナントマスタ（現状通り、備品マスタ・テナントマスタはowner権限で非表示）。雛形ファイル画面・ダッシュボードは業務別メニューなし（`section`の判定に`/documents`の分岐が漏れていたため`tasks`扱いになっていたのも今回あわせて修正）。**「今すぐ取得」は依頼の一覧に明記が無かったがタスク画面の既存機能として残置**（黙って削除する根拠が無いと判断）。**「当システムについて」はタスク画面専用として再配置**（内容がGmail→Claude→カンバンというタスク処理の仕組み説明のため、他画面に出す意味が無いと判断）。**旧・日報画面の「日報一覧」／タスク画面の「カンバン」への戻りリンクは削除**（トップ領域の業務ショートカットが同じ役割を兼ねるため）。
      - **共通メニュー（全画面共通）**: 従量課金事項・処理ログ（ともにowner権限では非表示）・通知をオンにする・ログアウト。
      - **ダッシュボード下部の「その他」ボタンの名称も統一**: 名称変更した項目（アーカイブ→アーカイブタスク、設定→タスク設定）を`Portal.jsx`の`links`配列にも反映した。
    - **検証**: `vite dev`+Playwrightで、PC幅（トップ領域が非表示）／モバイル幅（トップ領域が表示・ユーザー名「〜さん」表示・「カンバン」表記が残っていないこと）、タスク・日報・備品各画面での業務別メニューの内容、owner権限でのstaffOnly項目の非表示、雛形ファイル画面で業務別メニューが出ないことを確認。スクリーンショットでモバイル幅のメニュー全体（トップ／業務別／共通の3領域と区切り線）を目視確認した。

194. **雛形ファイル：サムネイル追加・登録画面を新規/編集で共通化・一覧をカード型に変更（2026-08-31。193番の続き）**: 3件をまとめた依頼。
    - **サムネイル追加**: 新たに`document_templates`に`thumbnail_storage_key`（unique）・`thumbnail_mime`の2列を追加（マイグレーション`add_document_templates_thumbnail`）。ユーザーが任意の画像を選べばそれを縮小して登録し（`src/lib/imageResize.js`の`prepareDocumentThumbnail()`。既存の写真縮小と同じ`drawResized()`を再利用、長辺480px・JPEG品質0.75）、選ばなければ登録されたPDF（原本がPDFならその原本、そうでなければPDF版）の1ページ目をブラウザ側で自動的に縮小して貼り付ける。PDFの描画には新規依存`pdfjs-dist`を追加し、専用ヘルパー`src/lib/pdfThumbnail.js`（`renderPdfFirstPageToBlob()`）を新設した。サーバー側でのPDFレンダリング手段が無いため（Cloudflare Workers上に使えるPDFラスタライザが無い）、191番のPDF自動変換と同じ理由でブラウザ側処理にした。**バンドルサイズへの配慮**: `pdfjs-dist`（本体・ワーカーとも数百KB）を静的importするとメイン バンドルが資料テンプレート画面を開かない全ユーザーに毎回配信されてしまうため、`import()`による動的読み込みにして実際にPDFの縮小が必要になった時点でだけ別チャンクとして取得するようにした（メインバンドルは変更前と同じ約490KBのまま。確認は`vite build`の出力サイズで実施）。**この機能追加前に登録済みだった資料**（サムネイル無しでPDFだけ登録済みのもの）は、編集画面を開いた時点でPDFから自動的に穴埋め生成される（`DocumentTemplateForm.jsx`。ファイルを選び直さなくても良い）。
    - **登録画面IFの変更**: 新規登録・編集を同じ`DocumentTemplateForm.jsx`で行うよう全面書き換え（`doc`propの有無で新規/編集を切り替え）。原本・PDF版・サムネイルの3ファイルを1画面でまとめて登録・上書きできるようにし、一覧側の行内「差し替え」リンク（191・192番で追加したもの）は撤去した。カードをクリックするとこの編集画面を開く。削除もこの画面のフッターに集約（`ParkingViolationDetail.jsx`と同じ「フッター左に削除、右にキャンセル/保存」の配置）。**API**: 個別の`POST /api/documents/pdf`・`POST /api/documents/original`は使われなくなったため削除し、代わりに名称・分類・備考・原本・PDF版・サムネイルをまとめて更新できる`PUT /api/documents`（`handleDocumentUpdate`）を新設した（file/pdf_file/thumbnailは指定した分だけ差し替え、指定しなければ既存のまま）。サムネイル本体は非公開バケットのため`GET /api/documents/thumbnail?id=`（`handleDocumentThumbnailGet`。日報写真の`handlePhotoGet`と同じ認証付き取得方式）で返す。一覧側は`has_thumbnail`という真偽値だけを受け取り（`thumbnail_storage_key`自体は他のstorage_key列と同様に外部へ返さない）、必要な分だけこのAPIで個別に取得する（`fetchDocumentThumbnailUrl()`。日報写真の`fetchPhotoObjectUrl()`と同じBlob URL方式）。
    - **一覧画面の変更**: 表形式（`<table>`の2行組み）からカード型（`.doc-cards`のCSS Grid）に全面変更し、PC幅では違反車両一覧と同様に画面の全幅を使う（`.ui-container`から`is-narrow`を外した）。カード内は「資料名称・備考」「原本/PDFの各ボタンとその下に更新日（日付のみ、`formatDateTime`から`formatDate`へ戻した）」「サムネイル（88×88、無ければ『サムネ』のプレースホルダー）」の3ブロック構成で、カード自体には追加・差し替えのボタンは置かない（クリックで編集画面を開くのみ。ボタン2つだけは`stopPropagation`で個別動作を維持）。ファイルサイズ表示は省略した。**グループ見出しを塗り潰し帯に変更**: 分類ごとの見出しをこれまでの`.ui-group-head`（下線のみ）から、他画面（自主検査表ヘッダ・日報カレンダー曜日行・備品在庫一覧の備品名バナー・テナントマスタの階帯）と同じ`color-mix(in srgb, var(--status-done) 12%, var(--bg-muted))`の塗り潰し帯（`.doc-group-band`）に変更した。
    - **DB**: Supabase MCPでマイグレーション`add_document_templates_thumbnail`を適用済み（`alter table document_templates add column thumbnail_storage_key text unique, add column thumbnail_mime text`）。`supabase/schema.sql`にも反映済み。
    - **実装ファイル**: `supabase/schema.sql`（列追加）・`worker/lib/documents.js`（`handleDocumentUpdate`/`handleDocumentThumbnailGet`新設、`handleDocumentPdfAttach`/`handleDocumentOriginalAttach`削除、`handleDocumentCreate`にサムネイル対応、`has_thumbnail`変換用の`withThumbnailFlag()`）・`worker/index.js`（`PUT /api/documents`・`GET /api/documents/thumbnail`ルーティング追加、`/api/documents/original`ルーティング削除）・`src/lib/documents.js`（`updateDocument()`/`fetchDocumentThumbnailUrl()`/`getEffectivePdf()`追加、`attachDocumentPdf()`/`attachDocumentOriginal()`削除、`postMultipart()`を`submitMultipart()`に一般化）・`src/lib/imageResize.js`（`prepareDocumentThumbnail()`追加）・`src/lib/pdfThumbnail.js`（新規）・`src/components/DocumentTemplateForm.jsx`（新規/編集共通化・サムネイル欄・削除ボタン追加の全面書き換え）・`src/pages/DocumentTemplates.jsx`/`.css`（カード型一覧への全面書き換え）・`package.json`（`pdfjs-dist`追加）。
    - **検証**: `npm run build`（`vite build`）と`npm run lint`（`oxlint`）が通ることを確認し、変更前後でメインJSバンドルのサイズが変わっていないこと（`pdfjs-dist`が別チャンクに分離されていること）を出力サイズで確認した。**今回はこのAI実行環境（Claude Code on the web）にSupabase接続用のシークレット（`SUPABASE_SERVICE_KEY`等）が渡されておらず`vite dev`+Workerを起動して実データで動かす検証ができなかった**（191〜193番はこれができる環境で作業されていた）。DBスキーマの変更自体はSupabase MCP経由で本番に適用し、テーブル構造の反映は確認済みだが、**画面の実際の動作（サムネイル自動生成・カード表示・編集画面での差し替え等）は依頼元に実機で確認してもらう必要がある**。

195. **`service_role`キーの誤送信・漏洩を受けた鍵のローテーション（2026-08-31）**: 依頼元がSupabaseダッシュボードの「Secret keys」画面のスクリーンショットを送る過程で、レガシーの`service_role`キー（JWT形式。RLSを完全にバイパスする最重要級の秘密情報）を本文に直接貼ってしまい、このセッションの会話ログに残った。露出したキー自体は使わず、代わりに無効化・入れ替えを実施した。
    - **レガシーキーは個別に再生成できないことが判明**: 当初は「JWTシークレットを再生成すれば新しい`service_role`値が手に入る」と想定していたが、実際にSupabaseダッシュボードを確認したところ、このプロジェクトは2ヶ月前に非対称鍵（JWT Signing Keys／ECC P-256）へのJWT署名方式移行が既に完了しており、レガシーのHS256共有シークレットは「検証専用（Previously used）」の扱いに変わっていた。この状態では**レガシーの`anon`/`service_role`キーは新しい値へ再生成する手段が無く、「失効（Revoke）」して丸ごと使えなくする以外の選択肢が無い**（Settings → JWT Keys → Legacy JWT Secret タブに明記）。そのため、「新方式のシークレットキー（`sb_secret_...`）へ移行し、移行完了を確認したうえでレガシーキーを無効化する」方針に切り替えた。
    - **SDKの非対応を実装前に発見**: `@supabase/supabase-js`は最新版（2.112.4。導入済みの2.110.0から実質変化なし）でも、`.from()`等の通常のDB操作リクエストでは鍵の形式を判別せず、新方式キー（`sb_secret_...`）を渡しても`Authorization: Bearer`ヘッダーに同じ値を載せてしまう仕様であることをSDKのソースコードを直接確認して発見した（Supabase公式ドキュメントには「新方式キーをAuthorization: Bearerに載せると拒否される」と明記されている）。**ぶっつけ本番でキーを差し替えていたら、この不整合でアプリ全体が停止していた可能性が高い**。
    - **対応**: 2箇所のSupabaseクライアントに、新方式キー（`sb_secret_`/`sb_publishable_`プレフィックス）を検出したときだけ`Authorization`ヘッダーを送らない（`apikey`ヘッダーのみ送る）補正を追加した。レガシーJWT形式キーでは何も変えず、従来どおり両方のヘッダーを送る（後方互換）。
      - `worker/lib/storage.js`（Storage直叩き部分。`authHeaders()`ヘルパーを新設し`putObject`/`getObject`/`deleteObject`で共通化）
      - `worker/lib/supabase-admin.js`（`getAdminClient()`。タスク・設定・処理ログ・備品・日報・雛形ファイル等、ほぼ全機能が経由する管理用クライアント。`global.fetch`でSDKが付与したAuthorizationヘッダーを新方式キーの場合だけ除去する`stripBearerForNewApiKey()`を追加）
      - **検証方法**: 実際に`createClient()`を呼び出し、`globalThis.fetch`を差し替えて実送信ヘッダーを記録する検証スクリプトで、新方式キー・レガシーキーそれぞれで期待通りのヘッダーが送られることを確認した（実ネットワークには一切接続しない、ローカルのみのテスト）。
    - **本番切り替えの手順**: (1) 上記のコード修正を、まだレガシーキーのままの状態でデプロイ（新方式キー未使用のため無害・無変化であることを確認済みのうえで実施）→ (2) 依頼元がSupabaseダッシュボードで既に作成済みだった新方式`sb_secret_`キー（`default`）の値を確認し、GitHub Secretsの`SUPABASE_SERVICE_KEY`を直接編集して差し替え → (3) `workflow_dispatch`でデプロイをトリガーしCloudflare Workerへ同期 → (4) 依頼元が実機でタスク一覧・雛形ファイル画面等の動作を確認 → (5) 依頼元がSupabaseダッシュボード（Settings → API Keys → Legacy anon, service_role API keys タブ）の「Disable JWT-based API keys」でレガシーキーを無効化 → (6) 再度実機で動作確認。**すべて完了し、露出した`service_role`キーは完全に無効化された**。
    - **教訓**: 依頼元がスクリーンショットや値をチャットに貼る際、秘密情報が写り込んでいないか都度確認すること。特にSupabaseの「Secret keys」画面と「Legacy anon, service_role API keys」画面は名前が紛らわしいが全くの別物（前者が新方式`sb_secret_`、後者がレガシーJWT）であり、案内する際は毎回どちらの画面を指しているか明示する。また、鍵のローテーション作業に着手する前に、実際のダッシュボード画面をスクリーンショットで確認しながら進めたことで、「レガシーキーは再生成不可・失効のみ」という当初の想定違いや、SDK側の新方式キー非対応という実装上の落とし穴を、本番に影響を与える前に発見できた。

196. **雛形ファイル：サムネイル生成エラーの根本原因を特定・修正、登録画面の細部調整（2026-08-31。194番の続き）**: 「登録済みファイルを開くとサムネイル生成エラーが出る。新しいPDFを登録し直しても同じ」との報告を受けた4件の依頼。
    - **サムネイル生成エラーの根本原因**: `pdfjs-dist@6.3.289`（194番導入時点の最新版）で、`PDFDocumentProxy`（`getDocument().promise`が返す解析済みPDFオブジェクト）に`.destroy()`メソッドが実際には存在しない（TypeScript型定義には`destroy(): Promise<void>`と書かれているが、実際にビルドされた`pdf.mjs`のクラス定義には無い）ことが原因と判明。`src/lib/pdfThumbnail.js`の`renderPdfFirstPageToBlob()`はレンダリング自体は毎回成功していたが、後始末の`finally`节で`pdf.destroy()`を呼んで`TypeError: pdf.destroy is not a function`が発生し、**成功した結果ごと例外で握りつぶされて「失敗」として報告されていた**（`finally`内の例外は`try`の戻り値を上書きする、というJSの挙動どおり）。正しくは`getDocument()`が返す`loadingTask`（`.promise`でPDFDocumentProxyに解決される前のオブジェクト）側の`.destroy()`を呼ぶ必要があり、修正した。
      - **`pdfjs-dist`本体もダウングレード**: 上記の`finally`のバグを直しても、`6.3.289`（および遡って`6.0.227`〜`6.2.108`も）は内部の随所（メッセージハンドラ・キャッシュ管理等19箇所）で`Map.prototype.getOrInsertComputed`という**まだ標準化されていない極めて新しいJSメソッド**を無条件に呼んでおり、これが存在しない実行環境（このセッションで使用したChromium 141含む、多くの現行ブラウザ）では`getOrInsertComputed is not a function`で即座に失敗する（＝PDF内容やコードの書き方に関わらず、この`pdfjs-dist`バージョンを使う限りほぼ確実に失敗する）ことも発見した。`5.7.284`以前には出現せず、`5.4.624`まで遡ると1件も使われていないことをnpmから各バージョンのtarballを取得して`grep`で確認したうえで、`pdfjs-dist`を`5.4.624`に固定（`--save-exact`）した。この版では`PDFDocumentProxy.destroy()`も正しく存在する。
      - **検証**: Playwrightで`createDocument()`/`getDocument()`を直接呼ぶ検証スクリプトを作り、①ダウングレード前は`pdf.destroy is not a function`（修正前コード）→`getOrInsertComputed is not a function`（`loadingTask.destroy()`に直した後）の順で失敗することを確認し、②ダウングレード後は同じコードで正常にサムネイルBlobが生成されることを確認した。さらに実際の登録画面（既存ドキュメントを開いた際の自動穴埋め生成）を`vite build`＋`vite preview`（本番相当のビルド。開発モード専用のReact StrictModeの二重effect実行が起きない状態）で動作確認し、エラーバナーが出ないことを確認した。**`vite dev`（開発モード）ではStrictModeの二重effect実行により`thumbBusy`が`true`のまま固まって見える別の现象が発生したが、これは開発時のみの見え方で本番ビルドでは発生しないことも確認済み**（本体のキャンセル判定ロジック自体は変更していない）。
    - **モーダルのタイトルを資料名称表示に変更**: 編集時のタイトルを固定文言「雛形ファイルを編集」から`doc.name`（資料名称）表示に変更（新規登録時は従来どおり「雛形ファイルを登録」のまま）。
    - **フィールドの並び順を原本→PDF→サムネに変更**: これまでサムネイルが一番上にあったのを、原本ファイル・PDF版の下（末尾）に移動した。
    - **PDF版欄の下の説明文を削除**: 「原本がPDF以外の場合、あわせてPDF版を登録すると一覧からすぐプレビュー・印刷できます。原本をご自身のアプリ（Word/Excel等の「PDFとして保存」機能）でPDF化してから選んでください。」の一文を削除（サムネイル自動生成の説明文`未指定ならPDF（原本またはPDF版）の1ページ目から自動で作成されます。`はサムネイル欄側に残置）。
    - **実装ファイル**: `src/lib/pdfThumbnail.js`（`loadingTask.destroy()`への修正）・`package.json`（`pdfjs-dist`を`5.4.624`に固定）・`src/components/DocumentTemplateForm.jsx`（タイトル・フィールド順・説明文の変更）。
    - **続けて、現在登録済みのファイル表示（原本・PDF版それぞれの「現在: ○○」の1行）をインデント＋濃い色の太字に変更**（新しく選び直したファイルのプレビュー行とひと目で見分けられるようにするため。`.doc-file-current`クラスを新設。`src/components/DocumentTemplateForm.jsx`/`src/pages/DocumentTemplates.css`）。**依頼元が実機で確認しOKとの回答済み**。

197. **日次バックアップにSupabase Storageのファイル本体（写真・雛形ファイル）を追加（2026-08-31）**: 依頼元から「現在のバックアップはStorageのファイルが対象外だと思うが、対象にできるか。できた場合、リストア時に今のフォルダ・DBとの紐付けを再現できるか」との質問を受け、対応した。
    - **背景**: `pg_dump`は`--schema=public`のみを対象にしており、Storageのファイル実体（`report-photos`・`work-templates`バケット）はPostgresの外＝S3互換オブジェクトストレージにあるため、従来から完全にバックアップ対象外だった（現在の容量: `report-photos` 59ファイル約8.9MB／`work-templates` 21ファイル約1.3MB。合計約10MBとごく小さく、Git管理での日次スナップショット方式に十分乗る規模と判断）。
    - **紐付けの再現について**: `document_templates`等のDBテーブルが保持しているのは**Supabase内部の非公開IDではなく、アプリが`crypto.randomUUID()`で発行したファイルパス文字列そのもの**なので、復元時に同じバケット名・同じパスへファイルを置き直すだけでDBとの紐付けが自動的に再現される（対応表や再リンクのSQLは一切不要）と回答したうえで実装した。
    - **実装（`.github/workflows/backup.yml`）**: 既存の`pg_dump`ステップの後に新ステップを追加。①`storage.objects`（バケット名・パス・MIMEタイプ等のメタ情報のみでファイル本体は持たないテーブル）を`psql`でJSON一覧取得し`storage/manifest.json`として保存 → ②各ファイルの実体をStorage REST API（`GET /storage/v1/object/{bucket}/{path}`）からダウンロードし`storage/{bucket}/{path}`に保存。`backup/storage/`配下は毎回全削除してから再取得する完全なミラー方式（Supabase側で削除されたファイルはバックアップリポジトリからも消える。過去日の状態はGit履歴に残るため、`schema.sql`/`data.sql`の「上書き」と同じ考え方）。新たなGitHub Secretsの登録は不要（`deploy.yml`が既に使っている`SUPABASE_URL`/`SUPABASE_SERVICE_KEY`はリポジトリ単位のSecretsのため、`backup.yml`からもそのまま参照できる）。
      - **新方式キー（`sb_secret_...`）対応**: `worker/lib/storage.js`の`authHeaders()`と同じ考え方で、鍵の形式によって送るヘッダーを出し分ける（新方式キーは`apikey`のみ、レガシーJWT形式キーは`apikey`+`Authorization: Bearer`の両方）。
      - **パスのURLエンコード**: `jq`の`@uri`フィルタは`encodeURIComponent`相当で`/`も`%2F`にエンコードしてしまうため、パスをいったん`/`で分割し各セグメントだけをエンコードしてから`/`で繋ぎ直している（`worker/lib/storage.js`が`encodeURI()`を使うのと同じ結果になるようにするため）。実際にjqの挙動差を見落として一度この不具合を作り込み、ローカル検証で発見・修正した。
      - **1件の取得失敗でバックアップ全体を失敗にしない**: `storage.objects`の一覧取得〜ダウンロードの間に該当ファイルが削除される等のレースで1件だけ取得に失敗しても、その1件を`::warning::`に留めて残りの処理・DBダンプの成功自体には影響させない（`worker`側の`safeDeleteObject()`と同じ設計思想）。
    - **検証方法**: 実際のSupabase/GitHub Actionsには接続せず、Python製のローカル模擬HTTPサーバー（`GET`/`POST`をエコーバックするだけの簡易サーバー）に対して、backup.ymlに書いたのと全く同じbashロジック（一覧のJSON処理・鍵形式によるヘッダー出し分け・パスのURLエンコード・失敗時の継続）を抽出して実行し、以下を確認した: ①新方式キーでは`apikey`のみ、レガシーキーでは両ヘッダーが送られること、②日本語・サブフォルダを含むパスでも`/`を保ったまま各セグメントが正しくエンコードされること、③存在しないファイル（404相当）が1件あっても残りの取得を継続し失敗件数を正しく数えること、④復元側のアップロード（`POST .../object/{bucket}/{path}`、`x-upsert: true`、記録した`Content-Type`付き）が`worker/lib/storage.js`の`putObject()`と同じ形式で送られること。
    - **ドキュメント更新**: `docs/disaster-recovery.md`に復元手順（§3-1。バケットを手作業で再作成 → `manifest.json`を元に`curl`で再アップロードするループ）を追加。あわせて、従来「バケット定義は`schema.sql`に含まれる」としていた記述が実際には誤り（`--schema=public`のみのため`storage`スキーマは含まれない）だったのを訂正した。プロジェクト横断で再利用できるよう`.claude/skills/supabase-github-backup/SKILL.md`にも同じ知見（ヘッダーの出し分け・パスエンコードの罠・1件失敗での継続）を追記した。
    - **未実施**: 実際のSupabaseプロジェクト・GitHub Actions上での動作確認（次回の年次復元ドリルで、写真・雛形ファイルの実ファイルまで正しく復元できることを確認する。docs/disaster-recovery.md §7参照）。

198. **連絡帳（顧客の連絡先台帳）機能を新設（2026-09-01）**: 「タスクやメールの取得実績より、顧客の連絡帳を自動作成してほしい。一覧表画面で検索・修正、メールはmailto:でCC自動付与、モバイルは電話発信もできるように」との依頼に対応した。
    - **管理項目**: 会社名（必須）・業務分類（自由入力＋既存値からの候補選択。運用しながら整理する想定のため選択式には強制していない）・顧客担当者名・当社の主担当者（`settings.assignees`を選択肢にした`<select>`）・会社電話番号・携帯電話番号・メールTO・メールCC（連絡の際に定例で付く先。カンマ区切りで複数可）・ホームページアドレス。新テーブル`contacts`（`document_templates`と同じ形。`created_via`列で`manual`/`auto`を区別）。
    - **タスク・メール実績からの自動作成**: 一覧画面の「連絡帳を自動作成」ボタンから`POST /api/contacts/sync`を呼ぶ方式にした（Gmail取得の都度リアルタイムに作るのではなく、スタッフが任意のタイミングで実行する棚卸し的な操作）。`tasks`テーブルのうちスパム除外・`sender_email`が入っているものをメールアドレス単位で名寄せし、まだ連絡帳に無いアドレスだけ新規作成する（**既存の連絡先は上書きしない**＝手動で編集した内容を後から壊さない）。会社名は`sender_display`（無ければ`contact`、それも無ければメールアドレスそのもの）を初期値にした。
    - **メールCCの自動取得のためtasksにsender_cc列を追加**: 従来`tasks`テーブルは受信メールのCcヘッダを保存しておらず（`worker/lib/gmail.js`は取得済みだが未使用）、連絡帳のメールCC欄を自動で埋められなかった。`tasks.sender_cc`（自社アドレスを除いた先方Cc。カンマ区切り）を追加し、`worker/lib/pipeline.js`のタスク新規作成時に`isCompanyAddress()`で自社分を除いて保存するようにした。**この列は今回のデプロイ以降に取り込まれるメールから値が入る**ため、既存タスクのCCは連絡帳の自動作成では拾えない（過去分は手動でメールCC欄を編集する運用）。
    - **mailto:／tel:リンク**: 一覧の各行に電話（会社・携帯それぞれ、登録があれば）・メール・ホームページのアイコンボタンを表示。メールは`mailto:{email_to}?cc={email_cc}`（`src/lib/contacts.js`の`buildContactMailto()`）で新規メール作成画面を開き、登録済みのCCを自動付与する。電話は`tel:{番号}`でモバイルのダイヤラーを起動する（PCでは電話アプリの連携がなければ通常は何も起きない挙動になるが、依頼が「モバイルの場合は電話を発信できるように」のため許容）。
    - **画面**: `/contacts`（`src/pages/Contacts.jsx`）。既存の備品マスタ・雛形ファイル一覧と同じ`.ui-page`/`AppHeader`/`FeatureHeader`/`.ui-table`の標準レイアウトに合わせ、検索は違反車両一覧と同じ虫眼鏡アイコン開閉式（会社名・業務分類・顧客担当者名・主担当者・メールTOを対象に部分一致）。行クリックで編集モーダル（`src/components/ContactForm.jsx`。EquipmentItemForm等と同じ`ui-overlay`/`ui-modal`標準フォーム）を開く。新しいアイコン（電話・メール・地球儀・連絡帳本体）を`src/components/Icons.jsx`に追加し、`.icon-btn-phone`/`.icon-btn-mail`/`.icon-btn-globe`のスタイルを共通部品`src/styles/ui.css`に追加した。
    - **アクセス制限**: タスク・メールから抽出した他社の顧客情報を扱うため、雛形ファイル等の閲覧専用画面（owner・備品出庫限定ロールも`RequireAuth`で閲覧可）より**一段厳しいRequireStaff**にした（owner・備品出庫限定ロールはURLを直接叩いても`/reports`へ戻される）。ナビゲーション（`AppHeader.jsx`のNAV_ITEMS・`Portal.jsx`のlinks配列）にも`staffOnly: true`で追加。
    - **未実施**: 依頼元による実機確認。このセッションの環境にはSupabase/wrangler devの資格情報が無く、`vite build`でのビルド成功・`oxlint`のクリーンは確認したが、実際にログインしてのブラウザ動作確認はできていない。特に、①自動作成ボタンで実際のタスクデータから連絡先が作られるか、②mailto:リンクで実際にCC付きの新規メール作成画面が開くか、③iPhoneでtel:リンクをタップすると発信画面になるか、を見てほしい。

199. **連絡帳：会社名・顧客担当者名の分離不備と、自社アドレス・FAXゲートウェイの誤登録を修正（2026-09-01。198番の実機確認で発覚）**: 自動作成した連絡帳を確認した依頼元から「会社名と顧客担当者名の切り分けがうまくいっていない」との指摘を受け、調査の結果3つの不具合が見つかったため合わせて修正した。
    - **不具合①（報告された症状）会社名欄に「会社名＋氏名」が丸ごと入る**: 原因は`tasks.sender_display`（「株式会社サンプル 山田太郎」のように会社名・氏名を1つの文字列として返すようClaudeに指示している列）をそのまま連絡帳の会社名欄に入れていたため。
    - **不具合②（調査で発見）自社発信メールで自社スタッフ自身が「顧客」として登録される**: `sender_display`は「送信元」を表す列のため、自社スタッフが顧客へ送った新規メール（自社発信タスク）では自社スタッフの氏名が入る。198番の同期ロジックは`sender_display`を優先して使っていたため、`nishikawa@eiwa-up.jp`・`kaz@eiwa-up.jp`・`okada@eiwa-up.jp`宛の3件が「顧客」として誤登録されていた。
    - **不具合③（調査で発見）FAXゲートウェイの固定アドレスが1つの「会社」として登録される**: FAX転送メールは複合機の固定送信アドレス（`mimi@eiwa-up.com`。`worker/lib/pipeline.js`の`FAX_GATEWAY_SENDER`）から届くため、実際は送信元の異なる多数のFAXが、連絡帳では1件の（たまたま最後に処理された会社名の）連絡先に集約されてしまっていた。
    - **根本修正の方針**: `sender_display`ではなく、常に「先方（顧客）」を指す`contact`列（往信・返信どちらでも先方の宛名を表す設計）を情報源にすべきと判断。Claudeの抽出項目に`contact_company`（先方の会社名のみ）・`contact_person`（先方の氏名のみ）を追加し（`worker/lib/anthropic.js`）、`tasks`テーブルに同名の列を新設（マイグレーション`add_tasks_contact_company_person`）、`worker/lib/pipeline.js`のタスク新規作成時に保存するようにした。
    - **連絡帳の自動作成ロジックも修正**（`worker/lib/contacts.js`）: ①`contact_company`/`contact_person`を情報源にする（`sender_display`/`contact`の丸ごと流用をやめた）。②`channel = 'fax'`のタスクと、`mimi@eiwa-up.com`（FAXゲートウェイ）そのものを候補から除外。③`settings.company_domains`/`shared_gmail`を参照する`isCompanyAddress`相当の判定を追加し、自社アドレス宛のタスクを候補から除外（`worker/lib/pipeline.js`の`isCompanyAddress`と同じ考え方をcontacts.js側にも実装）。
    - **既存148件のタスクの洗い替え**: 依頼元から「既に登録済みのタスクについても分離する洗い替え処理はできるか」との要望を受け、`contact`（無い場合は`sender_display`）が入っている全タスクの文字列を会社名・氏名に分割し、`contact_company`/`contact_person`を一括UPDATEで埋めた（重複する会社名・氏名の組み合わせが多いため、93通りの一意な文字列パターンに対する変換表を作成して適用）。**自社スタッフ自身や社内メモ的な宛先（「岡田様」「西川（社内）」等。8件）は先方＝顧客が存在しないため意図的に両方nullのままにしている**。
    - **既存の誤った連絡帳27件を削除**: いずれも`created_via='auto'`で手動編集履歴が無い（`created_at = updated_at`）ことを確認したうえで削除した。デプロイ後、依頼元に一覧画面の「連絡帳を自動作成」を再度押してもらい、修正後のロジックで正しい内容の連絡帳を作り直す運用とした。
    - **残る限界**: この修正は「`contact`列に入っている情報を正しく2つに分ける」レベルの精度改善であり、`contact`列自体の抽出（往信・返信の向きの判定、宛先の特定）にごくまれに誤りがあるケース（例: 取引先からの営業メールで`contact`が誤って自社側を指してしまう1件を確認）までは解消していない。実運用の中で誤登録に気づいたら、連絡帳の編集画面から手動で直せばよい（既存の連絡先は自動作成で上書きされない設計のため、直した内容は保持される）。

200. **依頼元の実機確認を受けた3件の修正（2026-09-01。199番の続き）**: 「綺麗に会社名と担当者名が分かれました」との確認とあわせて、タスク詳細画面と連絡帳の自動作成について追加の依頼を受けた。
    - **タスク詳細：「メール参照」ボタンをフッタへ移動**: 2026-08-18に本文プレビュー欄の右肩へ移設していたが（`.task-detail-body-head`）、フッタの操作ボタン群（返信・日報に追加・保存と並ぶ位置）へ戻した。
    - **タスク詳細：顧客社名・担当者名を独立した行に**: 従来は「送信者」の右隣に`contact`（会社名・氏名の結合文字列）をそのまま表示していたが、`contact_company`/`contact_person`（199番で新設。常に先方＝顧客を指す構造化列）を使い、「送信者」の上に独立した行「顧客　{会社名}　担当者：{顧客担当者}」として表示するよう変更した（`src/components/TaskDetail.jsx`・`KanbanBoard.css`）。
    - **連絡帳の自動作成：当社の主担当者を反映**: `worker/lib/contacts.js`の`handleContactSync`で、対象タスクの`assignee`（未設定`（担当未設定）`は除く）を連絡帳の`staff_name`（当社の主担当者）にそのまま反映するよう追加した。
    - **運用**: 依頼元が現在の連絡帳を一旦全件削除し、改めて一覧画面の「連絡帳を自動作成」を押して作り直す運用とした（このセッション側での削除は今回行っていない）。
    - **未実施**: 依頼元による実機確認。

201. **連絡帳の誤登録原因調査と、違反車両画面の2件の実機不具合を修正（2026-09-01。200番の続き）**: 実機確認で連絡帳に「セコムの久原様のメールなのに小泉産業の福井様として登録される」との報告、あわせて違反車両画面（iPhone）で2件の不具合報告を受けた。
    - **連絡帳：contactが本文中の第三者を誤って指していた**: 実際のメール本文を確認したところ、セコム久原亮子様からの受信メール（`sender_email=r-kuhara@secom.co.jp`）で、本文が「小泉産業株式会社　総務室　福井様」という別会社宛の文面で始まっていたため、Claudeが`contact`（＝返信すべき相手）をその本文中の宛名（小泉産業・福井）と誤認していたことが判明（差出人本人であるセコム・久原様を指すべきだった）。該当タスク1件の`contact`/`contact_company`/`contact_person`を正しい値に直接補正したうえで、`worker/lib/anthropic.js`の`contact`抽出プロンプトに「問い合わせフォーム経由を除き、原則として受信メールなら差出人本人、送信メールなら宛先を指すこと。本文中の第三者への敬称に惑わされないこと」という明示的なルールを追加し、以後の同種の誤りを減らすようにした。他の実データ（distinct sender_email 24件）を全件確認し、このセコムの1件以外に同様の会社ドメイン不一致は無いことも確認済み。**依頼元により連絡帳は全件削除済み**（このセッション側でも確認・実行済み）。
    - **違反車両：iPhoneでダッシュボードのグラフ・ランキングカードが右にはみ出す**: `.parking-dashboard`のグリッドが、狭幅（モバイル）用の定義だけ`grid-template-columns: 1fr`（`minmax(0, 1fr)`無し）のままだったのが原因。同じ理由でPC幅（1024px以上）の3列表示は2026-08-25に`minmax(0, 1fr)`へ修正済みだったが、モバイル用の1列側は直し忘れていた。グリッド項目（カード）の暗黙の最小幅が中身（ランキング行の折り返さないラベル等）のmin-content幅になり、画面より広がってしまう典型的な不具合。モバイル側にも`minmax(0, 1fr)`を適用し、あわせてカード自身にも`min-width: 0`を明示して二重に防いだ（SafariはChromiumと入れ子のflex/grid間での縮小可否の伝播が異なることがあるため）。**このセッションの環境はChromiumのみのため、実際にオーバーフローを再現しての検証はできていない**（同種の構成での再現テストではオーバーフローせず）。**依頼元が実機で確認し「OKです」との回答済み**。
    - **違反車両：撮影後に写真拡大表示へ遷移しない**: `ReportParkingViolations.jsx`の`handleAddPhoto`・`ParkingViolationDetail.jsx`の`handleAddPhoto`は、いずれも写真のアップロード完了後に一覧へ追加するだけで、拡大表示（`preview`状態）を開いていなかった。アップロード成功直後に`setPreview(...)`を呼ぶよう追加し、撮影・選択した写真がそのまま拡大表示で開き、続けて「写真から読み取る」（ナンバー・車種のAI読み取り）へ操作を流せるようにした。**依頼元が実機で確認し「OKです」との回答済み**。

202. **連絡帳：修正前のタイミングで自動作成された連絡先が古い誤ったデータのまま残っていた件（2026-09-01。201番の続き）**: 201番の対応をデプロイした後、依頼元から再度「セコムの久原様が小泉産業の福井として登録されている」とのスクリーンショット付き報告を受けた。
    - **原因**: 依頼元が201番のタスクデータ修正より**前**（01:59頃）に既に「連絡帳を自動作成」を実行しており、まだ誤った`contact_company`/`contact_person`のまま連絡先21件が作られていた。連絡帳の自動作成は「まだ登録の無いアドレスだけ新規作成し、既存の連絡先は上書きしない」設計のため、後からタスク側のデータを直しても、既に作られてしまった連絡先には自動反映されない（設計として意図的な挙動だが、今回のような「データ修正とタイミングが前後した」ケースでは古いデータが取り残される）。
    - **対応**: `r-kuhara@secom.co.jp`の連絡先1件を「セコム株式会社／久原亮子」に直接補正した。念のため残り20件についても、対応するタスクの`contact_company`/`contact_person`と突き合わせて全件一致することを確認済み（不一致なし）。
    - **運用上の注意点として引き継ぎ**: 連絡帳のデータ不具合を修正した際は、**既存の連絡先を直接補正するか、削除して自動作成をやり直す**必要がある（修正後にただ「もう一度押してください」と伝えるだけでは、修正前に既に作られた連絡先は直らない）。
    - **依頼元の回答**: 「OKですがしばらく様子を見ます」。連絡帳の自動作成は当面、依頼元が運用しながら誤登録の有無を継続確認する段階（2026-09-01時点）。

### 運用でやること
- 基本は放置でよい。メールは稼働時間帯（既定 8〜18時 JST）に設定した頻度（既定30分）で自動取得される
- 振り分け精度の調整: 設定画面の「業務背景・振り分けルール（org_context）」を編集して保存（**再デプロイ不要**、次回取得から反映）。各タスク詳細の「AI判定の理由」が調整の参考になる
- ユーザー追加: Supabase の `users` テーブルに `username / password_hash(bcrypt) / display_name` を INSERT
- 登録済みユーザー: `nishikawa`（西川）/ `okada`（岡田）/ `kaz`（橋口）/ `hyoka`（評価ユーザー）/ `koizumi`（小泉本社。`role='owner'`＝日報・備品・自主検査・違反車両・残留塩素の閲覧のみで書き込み不可。2026-08-25追加）/ `staff`（表示名「スタッフ」。`role='equipment_out_staff'`＝上記5画面の閲覧に加え、備品の「出庫」新規登録・当日入力分の「出庫」修正のみ書き込み可。2026-08-25追加）
- 自社ドメインの変更: settings の `company_domains`（カンマ区切り。コード上の既定は `eiwa-up.jp`、**本番の現在値は `eiwa-up.jp,eiwa-up.com`**。2026-09-29 に `eiwa-up.com` を追加。283番）。このドメイン発のメールは「自社からの返信」として返信検知に使われるほか、連絡帳の自動作成・CC一覧の対象外にもなる
- 操作の確認: メイン画面「ログ」→ 操作ログ画面（取得結果・ステータス変更を実行者付きで表示）

### コスト監視
- 設定画面下部「今月の Anthropic API 利用状況」で推定コストを確認
- クレジット残高が尽きると分類が止まり、ダッシュボードに赤い警告バナー＋チャージ導線が出る。チャージ後「今すぐ取得」で再開

### アプリの更新（PWA）
- 本アプリは PWA 化済み。デプロイのたびに Service Worker（`SW_VERSION` = git SHA を刻印）が更新され、開いている端末には**「新しいバージョンがあります → 更新」バナー**が出る（最大1分間隔のチェック or 再訪時）。ロゴをタップしても明示的に最新化できる
- ヘッダーの `ver.YYYY-MM-DD HH:MM`（JST）はビルド時刻。端末が最新デプロイを取得できているかの確認に使う（表示は更新検知とは独立）
- SW はキャッシュを一切行わない最小構成（`fetch` ハンドラ無し）で、通常利用は常に最新が配信される。ホーム画面に追加すればアプリのように起動できる
- **既知の不具合と対策（2026-07-18）**: 更新バナーが出ない・ロゴタップでも最新化されない場合、Service Workerの更新チェックがブラウザ/中間キャッシュの影響を受けている可能性がある。対策として `register()` に `updateViaCache: "none"` を指定（`src/pwa/ReloadPrompt.jsx`）し、サーバー側でも `/sw.js` のレスポンスに `Cache-Control: no-store, no-cache, must-revalidate` を明示付与している（`worker/index.js`）。移植元のスキル `pwa-auto-update`（このシステム固有ではなく汎用のPWA導入スキル）側の設計ノートにもこの不具合と対策を反映済み

---

## 3. 開発・デプロイ手順

### コード変更 → 本番反映
main ブランチに push（または PR をマージ）するだけ。GitHub Actions が「ビルド → wrangler deploy → シークレット同期」を自動実行する。手動実行は Actions タブ →「Deploy to Cloudflare Workers」→ Run workflow。

### シークレットの変更（例: Gmail トークン再発行時）
1. GitHub リポジトリ → Settings → Secrets and variables → Actions で値を更新
2. Actions から Deploy ワークフローを1回実行（デプロイ時に Worker へ同期される）

### 登録済み GitHub Secrets 一覧
| Secret | 用途 |
|---|---|
| CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID | CI からのデプロイ |
| SUPABASE_URL / SUPABASE_SERVICE_KEY | Worker → Supabase（service role） |
| SESSION_SECRET | JWT 署名鍵 |
| ANTHROPIC_API_KEY | Claude API |
| GMAIL_CLIENT_ID / GMAIL_CLIENT_SECRET / GMAIL_REFRESH_TOKEN | Gmail OAuth |
| VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_SUBJECT | Web Push通知（2026-07-21。登録済み） |
| EQUIPMENT_API_KEY / EQUIPMENT_TENANT_SYNC_API_KEY | 備品の FileMaker 連携API（設置実績の提供／テナント同期の受信。2026-08-17。131・132番） |
| EQUIPMENT_API_ALLOW_IPS | 同APIの接続元IPの許可リスト（任意。空なら制限なし） |
| SUPABASE_DB_PASSWORD / BACKUP_REPO_TOKEN | 日次DBバックアップ（`backup.yml` だけが使う。2026-08-27。180・181番） |

※ VAPID_* は2026-07-21に追加し、GitHub Secrets へ登録済み（本番で購読が作られており、公開鍵が配信されていることを2026-10-02に確認）。未登録でも通知機能が無効なだけでデプロイ自体は失敗しない。`VAPID_SUBJECT` は `mailto:eiwa.public@gmail.com`。

※ `SUPABASE_URL` は正しくは `https://pfiogfdnbctunkhslmcp.supabase.co`。過去に不正な値が入っていたため、コード側で「URL として不正なら既知の本番値にフォールバック」する防御を入れてある（`worker/lib/supabase-admin.js`）。Secrets は 2026-07-06 に正しい値へ修正済み（フォールバックは保険として残置）。

※ `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`（フロントビルド埋め込みの公開値）は **2026-07-16 に削除**。フロントが anon キーで Supabase を直接読み書きする経路を全廃したため不要になった（セキュリティ強化。上記「経緯の要約」20番）。

### KV Namespace（`wrangler.jsonc` にバインド。2026-07-16 追加）
| バインディング名 | 用途 |
|---|---|
| LOGIN_ATTEMPTS | ログインのレート制限用。IP+ユーザー名ごとの失敗回数を記録（15分TTL） |

### 勤怠管理 eWorks（2 つ目の Worker。2026-11-18〜）
- デプロイは `deploy.yml` の後半。**リポジトリ変数 `EWORKS_DEPLOY=true`（Settings → Secrets and variables → Actions → Variables）を登録するまで動かない**
- シークレットはタスク管理と共通の `SUPABASE_URL` / `SUPABASE_SERVICE_KEY` / `SESSION_SECRET` だけ。KV は `LOGIN_ATTEMPTS` を共用（キーの接頭辞で区別）
- ローカル: `npm run build:works && npm run dev:works-worker`（API 込み）／画面だけなら `npm run dev:works`（http://localhost:5174）
- スキーマは `supabase/eworks.sql`。マスタ投入 SQL は `scripts/import-works-masters.py` で手元生成（個人名を含むのでコミットしない）
- **マージ＝本番デプロイまで Claude が行う**（依頼元の依頼 2026-11-19）。ただし本番 DB への SQL 適用は依頼元の了承を得てから。DB を変える PR は、SQL を本番に適用してからマージする（画面が新しい列を読むため）
- 画面の共通ルール（docs/eworks-plan.md 14-3-6）: 左上に画面タイトルを置かない／新規追加は右上の［＋］（`AddButton.jsx`）／一覧表の箱は `useFillHeight` で画面の下端まで／詳細画面の保存は固定フッタ／設定は即時保存
- A4 縦の帳票 PDF は `src/lib/printablePdf.js` の `createPrintablePdf` で作り、プレビューには `printBlob()` を渡す（Safari の印刷ずれ対策。384番）
- 打刻（Phase 3）: 打刻のきまりは `worker/lib/works/punches.js` の `recordPunch`、採用時刻は `time.js` の `adoptedTime`。QR の合言葉はハッシュだけなので、掲示物の印刷し直しは再発行になる（docs/eworks-plan.md 14-3）

### ローカル開発
```bash
npm install
cp .env.example .env       # フロント用
cp .env.example .dev.vars  # wrangler dev 用（git 管理外）
npm run build && npm run dev:worker   # http://localhost:8787（API込み）
```

### DB スキーマ変更
`supabase/schema.sql` を更新（IaC として正を維持）し、同じ SQL を Supabase の SQL Editor か MCP の migration で適用する。
- 追加列: `tasks.remarks`（留意事項。詳細画面で手動入力。マイグレーション `add_remarks_to_tasks` 適用済み）
- 追加列: `tasks.last_reply_message_id`（返信検知の冪等化用。最後に取り込んだ返信の Gmail message id。マイグレーション `add_last_reply_message_id_to_tasks` 適用済み。NULL 許容・後方互換）
- 列: `tasks.contact`（先方担当者の宛名「会社・氏名＋様」。返信メール冒頭と詳細画面の送信者右隣に使う。**本番には既存の列**のためマイグレーション不要。schema.sql に追記済み）
- 追加列: `users.token_version`（JWT失効用。既定0。マイグレーション `add_users_token_version` 適用済み。2026-07-16）
- RLS/権限: `lockdown_anon_access` マイグレーション適用済み（2026-07-16）。anon/authenticated への tasks/settings/activity_logs/api_usage への GRANT を全剥奪し、緩いポリシーを削除。データ面へのアクセスはWorker(service role)経由に一本化（詳細は設計書8章）
- 追加列: `tasks.channel`（情報源アイコン用。email/form/fax/calendar/manual。マイグレーション `add_tasks_channel`。2026-07-17。旧データは source から補完済み）
- 追加列: `tasks.completed_at` / `tasks.archived_at`（完了タスクのアーカイブ用。マイグレーション `add_tasks_archive`。2026-07-17。既存の完了タスクは updated_at で completed_at を補完済み）
- 追加設定: `settings.archive_after_days`（既定30。完了からアーカイブまでの日数。0で無効。2026-07-17）
- 追加列: `api_usage.fax_calls` / `fax_input_tokens` / `fax_output_tokens`（FAX分の利用量内訳。マイグレーション `add_fax_usage_breakdown`。2026-07-18）。**関数の引数を増やす変更をした際の注意**: `add_api_usage()` を7引数版に変更したとき `create or replace` だけでは既存の4引数版を置き換えず別オーバーロードとして残ってしまい、新版がPUBLIC権限のまま `anon`/`authenticated` から実行可能になっていた。旧版の削除と権限の是正が別途必要だった（マイグレーション `fix_add_api_usage_overload_grants`。上記「経緯の要約」31番）
- 追加列: `users.role`（日報機能の権限用。既定 `staff`。`staff`/`owner`/`admin`。2026-08-04）
- 追加テーブル（日報機能。2026-08-04〜。詳細は設計書5章・`docs/daily-report-plan.md`）: `daily_reports`（日報ヘッダ。1日1件） / `report_entries`（作業記録の明細） / `routine_templates`（定型文マスタ） / `report_photos`（写真のメタ情報。実体は Storage バケット `report-photos`） / `fire_inspections`（自主検査表。`(building, inspected_on)` unique）。いずれも既存方針どおり `anon`/`authenticated` への GRANT なし（service role のみ）
- 追加列: `fire_inspections.closed`（既定false。「休館日」マーカー用。2026-08-05）
- 追加 Storage バケット: `report-photos`（非公開・10MB上限・image/jpeg,png,webp と application/pdf のみ許可。`insert into storage.buckets`で作成。schema.sql に含まれる）
- 追加テーブル: `parking_violations`（違反車両。`daily_reports`とは独立。2026-08-05） / 追加列: `report_photos.parking_id`（違反車両の写真を紐付け。1レコードにつき写真は最大2枚まで対応。2026-08-05）
- 追加テーブル（ビルメン Phase 1。2026-09-02）: `bilmen_masters`（作業マスタ。`master_no` は現行 FileMaker の作業マスタIDをそのまま継承するため unique・手入力） / `bilmen_schedules`（メンテナンス予定・実績。`work_no`＝作業IDは **nullable な unique**。自動作成した直後は未入力で、NULL は重複と見なされないため「未入力は複数可・入力値は一意」を制約1本で表現している）。いずれも既存方針どおり `anon`/`authenticated` への GRANT なし（service role のみ）。**本番へ適用済み・稼働中**（2026-09-02。当初「未実施」と書いていたが、6章のとおり適用済み）
- `activity_logs.log_type` の check 制約に `backup` を追加（マイグレーション `allow_backup_activity_log_type`。2026-08-27。日次バックアップの結果を操作ログ画面にも表示するため）
- **上記の一覧に載せていなかったテーブル（2026-10-02 に追記。いずれも本番へ適用済み・service role のみ。列の詳細は `supabase/schema.sql` が正）**:
  | テーブル | 用途 | 追加日 | 詳細 |
  |---|---|---|---|
  | `push_subscriptions` | Web Push の購読（端末ごと） | 2026-07-21 | `worker/lib/push.js` |
  | `closed_days` | 休館日（日報一覧・自主検査表で共有） | 2026-08-07 | 設計書4-10〜 |
  | `chlorine_tests` | 残留塩素等検査 | 2026-08-10 | `docs/daily-report-plan.md` |
  | `equipment_categories`・`equipment_items`・`equipment_tenants`・`equipment_transactions` | 備品管理（ビュー `equipment_stock` で在庫を出す） | 2026-08-12 | `docs/equipment-plan.md` 4-1 |
  | `document_templates`（＋Storage バケット `work-templates`） | 雛形ファイル | 2026-08-30 | 189〜192番 |
  | `contacts` | 連絡帳 | 2026-08-31 | 198〜202番 |
  | `bilmen_monthly_notes` | ビルメンの注釈と変更表記 | 2026-09-09 | `docs/bilmen-plan.md` 5-4 |
  | `bilmen_mail_settings`・`bilmen_mail_recipients` | 案内メールの文面・返信先・宛先 | 2026-09-03 | `docs/bilmen-plan.md` 5-6・7-3 |
  | `waste_scans`・`waste_records` | 廃棄物実測値 | 2026-09-03 | `docs/waste-plan.md` |
  | `processed_messages` | 業務外と判定したメールの記録（再分類防止） | 2026-09-04 | 219番 |
  | `api_usage_daily` | 1日ごとのAI利用量（サーキットブレーカー用） | 2026-09-04 | 220番 |
  | `paper_records` | 古紙回収量 | 2026-09-08 | 設計書 4-18 |
  | `reminders` | リマインダー | 2026-09-07 | 235番 |
  | `work_manuals` | 業務マニュアル（対応マニュアル・定例作業・関連手順） | 2026-10-13 | 設計書 4-19・300番 |
  | `work_manual_attachments` | 業務マニュアルの添付ファイル（本体は Storage の work-templates バケットの manuals/ の下） | 2026-10-26 | 設計書 4-19・327番 |
  | `secure_shares`・`secure_share_access_log`（＋Storage バケット `secure-shares`） | 安全なリンクで共有（期限付き・パスコード付きのリンク）と、開いた・間違えた記録 | 2026-10-26 | 設計書 4-20・333番 |
- **最近追加した列・設定（2026-09-29〜）**: `bilmen_schedules.google_synced_hash`（カレンダー反映内容の指紋。286番）／
  `settings.bilmen_calendar_start_month`（反映開始月。`2026-11`）／`equipment_transactions.free_exchange`
  （無償交換。テナント設置のみ true にできる CHECK 制約つき。290番）。**いずれも本番へ直接適用し、schema.sql にも書き戻し済み**

### タスク・設定・ログ・利用量 API（Worker）
- **2026-07-16 変更**: 従来はフロントの anon キーが Supabase を直接読み取り、status 列の更新のみ anon に許可していたが、anon キーは公開値で匿名の第三者に全データを読み書きされる脆弱性だったため全廃。**タスク一覧・設定・ログ・利用量の読み取りも含め、すべて Worker の `/api/*`（service role・JWT必須）経由**に統一した。
  - `GET /api/tasks`: カンバン用タスク一覧（受信日時の新しい順）。**アーカイブ済みは除外**
  - `POST /api/tasks`: 手動登録（未処理列の「＋」）。`gmail_thread_id`/`gmail_message_id` は `manual:<uuid>`、`source='manual'`
  - `PATCH /api/tasks`: `assignee` / `due_date` / `remarks` / `title` / **`status`** を更新（ステータス変更時はサーバー側で操作ログを記録。完了への遷移で `completed_at` 記録、完了以外で `completed_at`/`archived_at` クリア）
  - `GET /api/archive`: アーカイブ済み一覧（担当者・情報源・フリーワード検索。2026-07-17）
  - `GET /api/settings` / `PUT /api/settings`: 設定の読み取り・保存
  - `GET /api/logs`: 処理ログ（新しい順・上限200）
  - `GET /api/usage?month=YYYY-MM`: 月次API利用量（「従量課金事項」画面で表示）
- いずれもログイン必須（JWT）。`src/lib/tasks.js` が `authFetch`（`src/lib/api.js`）経由で呼ぶ。フロントは匿名 Supabase クライアントを持たない（`src/lib/supabase.js` は削除済み）。

### 添付ファイル API（Worker）
- 元メールの添付ファイルは **DB に保存せず、詳細画面を開くたびに Worker 経由で Gmail から取得**する（既存タスクにも対応・スキーマ変更不要）。
  - `GET /api/attachments?thread_id=…`（`thread_id` 必須）: **スレッド全体**の添付一覧（ファイル名・MIME・サイズ・attachmentId・所属 message_id）を返す。`thread_id` が `tasks.gmail_thread_id` に存在しないと404（タスクに紐づかない共有メールの任意スレッドを引けないようにするため。2026-07-16対応）。返信で本文が上書きされても最初・途中の添付が消えないようスレッド単位で集約する。署名等のインライン画像は除外、同一ファイル（名前+サイズ+MIME）は集約。**対象タスクの顧客(counterpart)が参加しているメッセージの添付だけ**に絞り込む（同一件名で複数顧客が1スレッドにまとまった場合に別顧客宛の添付が混ざるのを防ぐ）
  - `GET /api/attachment?thread_id=…&message_id=…&attachment_id=…&filename=…&mime=…`（`thread_id` 必須）: 添付本体を返す（`Content-Disposition: attachment`、日本語名は RFC5987 併記）。`thread_id` に対応するタスクが存在し、`message_id` がそのスレッドに実在することを検証してから取得する（2026-07-16対応。以前は `message_id` の形式チェックのみで、タスク化されていない任意メッセージまで取得できた）
- いずれもログイン必須（JWT）。共有アカウントの認証情報（`gmail.readonly` スコープ。トークンのスコープ一覧は `docs/google-oauth-scope-update.md`）で取得するため、担当者が Gmail に未ログインでも落とせる。
- アドレス判定・顧客(counterpart)特定のロジックは `worker/lib/mail-utils.js` に集約（返信検知パイプラインと共有）。

### 日報機能 API（Worker。`worker/lib/reports.js` / `worker/lib/holidays.js` / `worker/lib/ai/`）
タスク管理系と同じくログイン必須（JWT）。owner ロールは書き込み系（POST/PATCH/DELETE）が403で拒否される。
API・DBの詳細な仕様は設計書4-4章（APIエンドポイント表）・4-10〜4-13章・5章を参照。概要:
- 日報ヘッダ・作業記録: `/api/reports`（一覧） / `/api/report`（1件の取得・作成・更新） / `/api/report/entries`（明細の追加・更新・削除）
- 定型文: `/api/report/templates`（一覧・丸ごと差し替え）
- 写真: `/api/report/photos`（一覧・アップロード・コメント更新・削除。`category=work`/`parking`で絞り込み可） / `/api/report/photo`（本体取得。Storage `report-photos` バケット経由） / `/api/report/storage`（使用量）
- 自主検査表: `/api/report/inspections`（一覧・保存・削除） / `/api/report/holidays`（祝日一覧。CSP制約のためWorker側で外部APIを中継・エッジキャッシュ）
- 違反車両: `/api/report/parking`（一覧・登録・更新・削除。`report_id`省略で全期間） / `/api/report/parking/recognize`（写真からナンバー・車種をClaude visionで読み取り。手動トリガー・利用量は`api_usage`に加算）

### ビルメン API（Worker。`worker/lib/bilmen.js`。2026-09-02〜）
タスク管理系と同じくログイン必須（JWT）。owner・備品出庫限定ロールは GET のみで、書き込み系は403
（`canWrite`。docs/bilmen-plan.md 10章）。パス設計は `equipment.js` / `contacts.js` と同じ「平たいパス＋
id はクエリ/ボディ」方式にしてある（計画6章のパスパラメータ案からはあえて変更。理由は計画12章に記載）。
- `GET/POST/PATCH/DELETE /api/bilmen/masters`: 作業マスタ（`include_disabled=1` で無効も含む）
- `POST /api/bilmen/masters/renumber`: 表示順を10刻みに再採番
- `GET /api/bilmen/schedules?month=YYYY-MM&months=N&q=…`: 予定一覧。既定は起点月から12ヶ月分、`q` があれば全期間を検索
- `POST/PATCH/DELETE /api/bilmen/schedules`: 予定の追加・更新・削除。PATCH はボディに `full:true` があれば詳細モーダルからの全項目保存、無ければ一覧のその場編集（送られてきた列だけの部分更新）
- `GET /api/bilmen/schedules/generate?month=YYYY-MM`: 自動作成の候補（対象月を実施月に含む有効なマスタ＋作成済みフラグ）
- `POST /api/bilmen/schedules/generate`: 予定の一括生成（`{ month, master_ids[] }`）。同月・同マスタの重複はAPI側で弾き、結果を `activity_logs` に記録する
- `GET/PUT /api/bilmen/notes?month=YYYY-MM`: 注釈と変更表記（2026-09-09〜）
- `GET/PUT /api/bilmen/mail/settings`・`GET/POST/PATCH/DELETE /api/bilmen/mail/recipients`: 案内メールの文面・返信先・宛先。
  **owner・備品出庫限定ロールには GET も含めて見せない**（`requireMailAccess`）
- `POST /api/bilmen/mail/draft`: Gmail方式の下書き作成（multipart: `month`・`subject`・`body`・`pdf`。宛先と返信先はサーバー側で DB から読む。2026-09-29〜。`docs/bilmen-plan.md` 7-3-1）
- `GET /api/bilmen/calendar`（反映開始月・反映先の設定有無）／`POST /api/bilmen/calendar/schedule`（1件の反映・取り消し。`{ id, action: 'sync'|'remove' }`）／
  `POST /api/bilmen/calendar/sync`（月まとめ。`{ month, skip_ids }`。1回10件ずつで `remaining` を返し、画面が繰り返し呼ぶ）。2026-09-29〜。`docs/bilmen-plan.md` 7-2-1

### PWA / Service Worker
- `npm run build` は `node scripts/generate-sw.mjs && vite build`。ビルド時に `public/sw.js`（生成物・gitignore）を作り `SW_VERSION`(git SHA) を刻印する。
- SW は **fetch ハンドラを持たない最小構成**（キャッシュしない）。更新検知と `SKIP_WAITING` のみを担うため、React Router の遷移を壊さない。**この SW に fetch/キャッシュ処理を足さないこと**（足すと遷移破壊・stale の原因）。
- 関連ファイル: `src/pwa/ReloadPrompt.jsx`（更新バナー）/ `src/pwa/reloadApp.js`（ロゴタップ最新化）/ `public/manifest.webmanifest` / `src/lib/version.js`（`__BUILD_TIME__` を整形表示。`vite.config.js` の `define` で埋め込み）。

---

## 4. 障害対応の知見（実際に起きたもの）

| 症状 | 原因 | 対処 |
|---|---|---|
| 設定保存やタスク編集で「認証が必要です」（保存できない） | JWT トークンの有効期限切れ。UI 上はログイン状態のままでもサーバー側で 401 になる（カンバンのステータス変更は Supabase 直結なので通り続けるため気づきにくい） | 対応済み（2026-07-14）: 401 で自動ログアウト→ログイン画面へ誘導。TTL も 7日→30日に延長。応急対応は一度ログアウト→再ログイン |
| 画面が真っ白 | ビルド時の `VITE_SUPABASE_URL` が URL 形式でなく `createClient` が例外 | フォールバック実装済みで再発しない。Secrets の値も正しておく |
| 「Gmail トークン取得に失敗 (400) invalid_grant」 | リフレッシュトークン失効。**OAuth 同意画面が「テスト」だと7日で失効する** | Google Cloud Console でアプリを「本番」に公開（対応済み）。再発時は OAuth Playground で再取得 → Secret 更新 → Deploy 実行 |
| デプロイ失敗 error 10215（Secret edit failed） | デプロイの途中キャンセル等で「未デプロイの新バージョン」が残ると、シークレット同期が先に走る構成では自己復旧できない | 対策済み: ワークフローを「deploy → secrets」の2段階化 + `cancel-in-progress: false`。もし再発したら Deploy を再実行すれば直る |
| OAuth 認可時「このアプリは Google で確認されていません」 | 未審査アプリの標準警告 | 「詳細」→「（安全でないページ）に移動」で続行してよい（自社アプリ） |
| 担当者がメーラーから返信したのに「返信済み」にならない | 旧検知は共有アドレス発の返信のみ対象だった | 対応済み: 件名ベース検知 + 自社ドメイン（company_domains）発の検知を追加（PR #16） |
| 返信していないタスクが「返信済み」になる（誤検知） | 社内発・フォームシステム発のメールは From が自社ドメインのため、返信ゼロのスレッドでも「最新=自社発」に合致 | 対応済み: 元メッセージ自体と元差出人の追加送信を除外（PR #18）。誤遷移したタスクは手動で 未処理 に戻し、操作ログに補正を記録する |
| 別顧客の新規フォーム送信で既存フォームタスクが「返信済み」になる（誤検知） | 問い合わせフォーム由来メールは件名が定型（例:「ホームページからのお問い合わせ」）で共通し From も自社ドメイン（if@eiwa-up.jp）のため、件名ベース検知が「件名一致＋From が自社」だけで別件を返信と誤判定 | 対応済み: 件名ベース検知に「宛先が元の顧客（counterpart）を含む」ことを必須化（正当な返信は必ず顧客宛て）。To に加え Cc も判定対象に |
| タスク本文プレビューに元メールに無い引用マーク「> / ＞」が付く | 返信検知で本文を返信メールの内容に置き換える際、引用行の行頭マークをそのまま転記していた | 対応済み: `compactBody` で行頭引用マーク（半角/全角・ネスト）と不可視文字（BOM・ゼロ幅スペース）を除去。既存タスクの body_preview も一括クレンジング済み |
| 「返信済み」タスクに担当者がさらに返信しても本文が更新されない | 旧検知は「未処理」タスクのみ対象で、返信済みは再検知しなかった。またスレッドの絶対的な最新が顧客の受領返信だと発火しなかった | 対応済み（PR #36/#37）: 返信済みも対象にし、**スレッド内で最も新しい"自社発"メッセージ**で本文を上書き。`last_reply_message_id` で冪等化 |
| 自社発信由来タスク（自社→社外送信で「返信済み」登録）が担当者の追い返信で更新されない | counterpart（顧客）を送信者から取ろうとするが、自社発信タスクは送信者が自社のため特定できなかった | 対応済み（PR #39）: 顧客を「受信由来=送信者／自社発信由来=元メールの宛先の非自社」で特定するよう分岐 |
| タスク本文の改行が消えて読みづらい／引用された過去のやり取り（初回発信メール）が省略される | HTMLメール抽出で全空白を空白1つに圧縮し改行が消失。加えて `body_preview` を 500字で打ち切っていた | 対応済み（PR #40）: ブロック要素を改行へ変換し横方向の空白のみ圧縮。上限を 20000字に拡大し全文保持。既存タスクは `last_reply_message_id` を NULL に戻して次回取得で本文を再生成 |
| タスク詳細の添付一覧に別のお客様宛の添付が混ざる | 同一件名（例:「作業日程確認表送付の件」）で複数顧客宛メールが Gmail 上で1スレッドにまとまり、スレッド集約が別顧客宛の添付まで拾っていた | 対応済み（PR #41）: 対象タスクの顧客(counterpart)が参加しているメッセージの添付だけに絞り込み |
| 「メール参照」で Gmail が Temporary Error (404) | URL パスに `/u/<アドレス>` を埋め込む形式が原因 | 対応済み: `?authuser=` クエリ形式に変更（PR #14） |
| カレンダー取得が「参照の権限がありません（Insufficient Permission）」 | トークンに calendar スコープが無い | OAuth Playground で gmail+calendar 両スコープで再発行 → Secret 更新 → Deploy |
| カレンダー取得が 403「Calendar API has not been used / disabled」 | Google Cloud プロジェクトで Calendar API 未有効化 | Cloud Console で Google Calendar API を有効化し数分待つ |
| 廃棄物の「Excelアップロード」→「Googleドライブから」で「読み取り権限がありません」／「Google Drive API が有効になっていません」（2026-09-30） | トークンに `drive.readonly` が無い／Cloud プロジェクトで Drive API 未有効（`worker/lib/drive.js` が403の本文で2つを区別して案内文を出し分ける） | `docs/google-oauth-scope-update.md` 7章（Drive API の有効化と、5つのスコープでの再発行）。再発行時は既存の4スコープを必ず含める |
| 廃棄物のExcel取込で「見出し行（1階〜7階）が見つかりませんでした」（2026-09-30） | AIチャットが作る表は見出しが「1階」形式で、パーサーが「1F」しか受け付けていなかった | 対応済み（両方＋全角を受け付ける。`docs/waste-plan.md` 10-7）。再発したら実ファイルの見出しセルの文字を確認する |
| カレンダー取得が「カレンダー『〜』が見つかりません」 | 表示名で解決できない（メインカレンダーはメール名で返る等） | 操作ログの「利用可能なカレンダー」一覧を確認し、`calendar_name` にカレンダーID（メールアドレス or `〜@group.calendar.google.com`）を直接設定する |

### ログの見方
- **アプリ内の操作ログ**: メイン画面ヘッダーの「ログ」→ 操作ログ画面。メール取得の実行結果とタスクのステータス変更履歴を実行者（担当者名 or システム（自動））付きで確認できる。直近200件表示・60日で自動削除
- Worker の実行ログ: Cloudflare ダッシュボード → Workers & Pages → task-management → Logs（observability 有効化済み）
- デプロイログ: GitHub Actions の各 run
- スケジュール実行の結果は `scheduled fetch 完了: {...}` として JSON サマリーが出る（skipped の理由も記録される）

---

## 5. 会社アカウントへの移管（完了）

2026-07-13 完了。運用は会社の各アカウント（GitHub `eiwapublic-admin` / Cloudflare / Supabase `Eiwapublic Project` / Gmail `eiwa.public@gmail.com`）で稼働している。

> **【2026-09-07 訂正】** 本節は当初「Anthropicも同日（2026-07-13）に会社アカウントへ乗り換え済み」と
> 記載していたが、**誤りだった**。実際には `ANTHROPIC_API_KEY` は依頼元個人のアカウント
> （richard.nishikawa@gmail.com）で発行したキーのまま2026-09-07まで運用されており、
> 2026-09-03〜04の課金事故（HANDOFF 219番）でこの個人アカウントのクレジットが枯渇した。
> **Anthropicの会社アカウントへの移管は2026-09-07に別途完了した**（下記234番）。
> 他の4サービス（GitHub/Cloudflare/Supabase/Gmail）は記載どおり2026-07-13完了で相違ない。

（参考）別アカウントへ改めて載せ替える場合の手順。コード変更は不要で、以下の差し替えのみ。

1. **GitHub**: リポジトリを会社 org へ移管（Actions の Secrets は移管先で再登録）
2. **Cloudflare**: 会社アカウントで API トークン/アカウント ID を発行し Secrets を差し替え → Deploy 実行（新アカウント側に Worker が作られる。URL のサブドメインが変わる点に注意）
3. **Supabase**: 会社アカウントでプロジェクト作成 → `supabase/schema.sql` を適用 → users を再登録 → SUPABASE 系 Secrets 差し替え
4. **Anthropic**: 会社アカウントの API キーに `ANTHROPIC_API_KEY` を差し替え
5. **Gmail**: 会社の Google Cloud で OAuth クライアント作成 →「本番」公開 → リフレッシュトークン取得 → GMAIL 系 Secrets 差し替え

---

## 6. 残タスク・改善候補

- [x] **安全なリンクで共有を実機で試してもらう（333番。2026-10-26）**: 2026-11-10 依頼元が PC での作業として OK（スマホでの受け取り・SMS は確かめていない）。 検針マスタ（またはテナント）の画面 →「安全なリンクで共有」で
  自分あてに1件作り、スマホでリンクを開いてパスコードで PDF が落ちるか、「共有リンクの一覧」に開いた記録が出るかを見る。
  受け取りページは模擬データのテストのみで、本番の Supabase に対する通しの確認はまだ。
  パスコードの SMS は「SMS を作る」ボタン（334番）で端末の SMS アプリを開く方式。**iPhone・Android で宛先と文面が入るかも確認してほしい**
  （アプリからの自動送信は Twilio 等で1通10円前後の課金になるため入れていない）
- [ ] **検針（FileMaker「検針記録」の移植。`docs/meter-plan.md`。306番〜）**: Phase 1（マスタと移行）は入れた。
  Phase 1 は本番で取込・照合済み（2026-10-20。11-A 退去済みの1セル差のみ）。Phase 2（写真取込・入力・写真PDF。307番）も入れた。
  Phase 2 の写真の取込・読み上げ・数字の欄は、検針は PC だけで行うので PC での確認で OK とした（2026-11-10 依頼元）。
  Phase 3（空調データの取込・検針データ／修理データの xlsx・提出メールの Gmail 下書き。352番）も入れた。
  **Phase 3 は 2026-11-10 依頼元が本番で確認し OK**（宛先の登録・空調CSV取込・11月分の照合・Gmail 下書き〔添付 xlsx は無圧縮のため FileMaker より大きい約155KB。中身は同じ〕）。確認した手順: ①検針一覧 →「出力と報告」→「宛先・件名・本文を変える」で、FileMaker のコンスタントマスタ
  （検針総合データ送信の A_TO・A_CC・A_CONT）の宛先と本文を貼って保存（返信先も必要なら）。②「空調データ」で 10/1〜10/31 の CSV を取り込む（11月度）。
  ③11月分の検針データ xlsx を FileMaker の xlsx と突き合わせ（全セル一致が条件）、④「Gmail に下書きを作る」で添付2つ入りの下書きができるか。
  **③は 2026-11-10 済み**: 11月分は FileMaker 側のマスタ（75・76号室の面積、空調機20・23・24 の割当て→「割当先メータ最新化」）と77号室の値をそろえたうえで、
  残りは請求に影響しない 検針時刻52（撮影が別々）・退去済み2（52-1・52-2。アプリのみ退去日あり）・67.68 の桁数1（アプリのみ修正）の55セルだけ（請求書Excelは46・23・34列を参照しない）。
  Phase 4（ガス・水道のお渡し票PDF・ガス検針票のメール下書き。353番）も入れた。**依頼元の確認待ち**: ①検針一覧 →「ガス・水道」→ ガス検針票の送付メールの
  「宛先・件名・本文を変える」で FileMaker のコンスタントマスタ「検針票」（B_TO・B_CC・B_CONT）を貼って保存。②次の月の半ばの検針（12月度）で、写真取込・入力のあと
  お渡し票 PDF を FileMaker のものと見比べ、スキャンした検針票を添付した下書きができるか。12/1 から並行運用が目標
- [x] **検針の入力画面の自動の読み上げ（327番）**: 検針は PC だけで行うため、PC での確認で OK（2026-11-10 依頼元。iPhone の Safari は確かめない）
- [ ] **【要確認】業務マニュアルの添付ファイルを実機で試してもらう（327番。2026-10-26）**: 追加・削除・画像/PDF のプレビュー・その他のダウンロード。
  Storage の使用量は Supabase のダッシュボード（supabase.com → プロジェクト「Eiwapublic Project」→ Storage）で見る（無料枠1GB）
- [x] **廃棄物のGoogleドライブ取込を使えるようにする（2026-09-30。`docs/waste-plan.md` 10-7。287番）**:
  依頼元が Drive API の有効化と `drive.readonly` を加えたトークンの再発行を実施し、本番で取込を確認済み。
  **Playground のリダイレクトURIの削除（`docs/google-oauth-scope-update.md` 手順7）は実施未確認**（残っていても実害は無い）
- [ ] **【要確認】リマインダー機能の実機確認（235番。2026-09-07）**: 画面・登録・対応済み切替は
  Playwrightで確認済みだが、**実際のWeb Push配信（通知タイミングの日にちゃんと端末へ届くか、
  タップして該当リマインダーへジャンプできるか）は実機での確認が必要**（このAI環境では
  検証できない）。登録済みの2件（Anthropic APIキー更新・年次バックアップ復元ドリル）は
  いずれも期限が1年近く先のため、動作確認したい場合は**テスト用のリマインダーを1件作り、
  通知タイミング（1回目）を今日の日付にして翌朝の巡回で通知が届くかを見る**のが早い
  （確認後は削除するか、通知タイミングを本来の日付に戻すこと）
- [ ] **【要確認】Gemini移行 Phase 1 の稼働確認（232番。2026-09-05）**: プロバイダ抽象化と
  `cost_usd` 方式へのリファクタを本番反映済み。**挙動は変えていない**が、実際の分類を伴う
  巡回は翌営業日の8時以降にしか動かない（実施が18時以降だったため）。
  **翌朝の処理ログで、①赤いエラーが増えていないこと、②新規タスクが従来どおり作られること、
  ③従量課金事項の画面の金額がそれまでと同じ水準で表示されること**を確認してほしい。
  クレジット不足のエラーはチャージするまで残る（これはこの変更とは無関係）。
  異常があれば `git revert` で1コミット戻すだけで元に戻せる（DBの `cost_usd` 列は
  残っていても旧コードの動作に影響しない）
- [ ] **Gemini移行 Phase 2 以降（229〜232番。着手は社長との調整後）**: Phase 1（抽象化）まで完了。
  残りは②Gemini実装（`worker/lib/ai/gemini.js`＋切り替えUI。1日）、③過去データでの精度検証（1日）、
  ④任意のシャドー運用、⑤切り替え。**判断材料は `docs/ai-cost-and-alternatives.md` 10〜11章に集約済み**
  （費用は年約1,540円→約405〜550円、前払い方式はAnthropicと同形、有料枠は学習に使われない、
  移行しても判定ロジックは組み直しにならない）。**実装時の必須条件として、Geminiは出力課金に
  思考トークンが含まれるため thinking を明示的に最小/オフにすること**（11-9）
- [ ] **【要確認】サブリクエスト上限対策の効果確認（225番。2026-09-05）**: Cloudflareのログで
  `Too many subrequests by single Worker invocation` が9/3の巡回で毎回出ており、返信検知・カレンダー
  登録・アーカイブ・**利用量の記録**・操作ログの書き込み・`last_fetch_at`の更新が失敗していた
  （＝223番の「取得窓の凍結」の根本原因）。予算方式で打ち切るよう修正しデプロイ済み。
  **9/5 09:10 JST の巡回で確認済み**（`subrequests {used:25, limit:50}`・`Too many subrequests` 消滅・
  手順7まで完走・アーカイブ実行）。残るエラーはクレジット残高不足のみのため、
  **チャージ後に改めて、①赤い「メール取得エラー」が消えること、②返信検知が実際にタスクへ
  反映されること**を確認してほしい。
  「次回へ繰り越し（…）」がログ本文に毎回出るようなら繰り越しが常態化しているので、
  **①進行中タスクの整理 → ②`settings.reply_scan_days` を短く → ③`REPLY_CHECK_SWEEP_TASKS` を
  減らす → ④Workers Paidへ移行し `subrequest_limit` を上げる**、の順で検討する（226番）。
  226番の対策により、返信検知が読むスレッド数は**進行中タスクの件数ではなく「直近に動きのあった
  スレッドの数」にしか比例しない**ため、タスクが増えても使用数はほとんど増えない。
  なお**使用数が上限の8割（40回）を超えた日は処理ログに赤い警告が1回出る**ので、
  それが出るまでは特に何もしなくてよい
- [ ] **【要確認】APIクレジット浪費バグ修正後の再発監視（219番。2026-09-04）**: 業務外メールの
  再分類ループを修正しデプロイ済み。**チャージ後、Anthropicコンソールの日別コストが平常値
  （$0.06〜0.08/日）に戻るかを1〜2日確認してほしい**。$0.2/日を超えるようなら再発を疑うこと。
  なお、修正の反映直後の1巡回だけは、現在たまっている業務外メールを1回ずつ判定し直すため
  多少の費用が出る（以降は`processed_messages`に記録されるため再課金されない）
- [x] **1日あたりのAI利用上限（サーキットブレーカー）の実装（220番。2026-09-04）**: 実装・デプロイ済み。
  設定画面「AI利用の1日あたり上限」で変更可（既定0.50ドル/日）
- [ ] **【要確認】サーキットブレーカー・通知の実機確認（220〜222番。2026-09-04）**: ①**従量課金事項の
  画面**（`/usage`。221番でタスク設定から移設）に「AI利用の1日あたり上限」が表示され保存できるか、
  ②上限に達したときにダッシュボードにバナーが出るか、③**上限到達・クレジット不足のプッシュ通知が
  端末に届くか**（222番。ハンバーガーメニューで通知がオンになっている端末のみ届く）。
  **動作テストをしたい場合は、上限を一時的に極小値（例: 0.05ドル）にすれば意図的に発火させられる**
  （確認後は元に戻すこと）。このAI環境ではブラウザ操作ができずlint・buildの確認までしか行えていない
- [ ] **【要確認】221番の表示まわりの実機確認（2026-09-04）**: ハンバーガーメニューから「廃棄物」が
  消えていること（入口はダッシュボードの廃棄物カード）、処理ログでエラーを伴う取得が赤い「エラー」
  バッジ＋「メール取得エラー」表記になること（**過去に記録済みのログは「メール取得」のまま**。
  今後発生した分から変わる）

- [ ] **【要確認】廃棄物実測値管理の実機確認（214〜217番。2026-09-03〜04。256・257番で一部更新）**:
  「入力シートを印刷」で添付PDFと同じ体裁のPDFが出るか、iPhone幅での編集グリッドの操作感（月別一覧は
  日・曜日列を固定したので横スクロールしても日付が追えるはずだが実機での見た目は未確認）、異常値の
  色分け（20kg超・50kg以上）が実データで意図通りに出るかを実機で試してほしい。
  **手書きシートのスキャン読み取り（Claude Vision）は実際の筆跡で読み取り失敗が続いたため
  2026-09-09にExcelアップロード方式へ廃止・置き換え済み**（254番以降。ツールバーのキャプションも
  「スキャン」から「Excelアップロード」に変更）。過去データ（2025年1月〜2026年8月分）も
  移行済み（252〜255番）。**新しいExcelアップロードの操作感・過去データが月別/年度別集計に
  正しく反映されているかは実機で試してほしい**。このAI環境ではブラウザ操作ができずlint・build
  の確認までしか行えていない
- [ ] **【要確認】PDFプレビューの「プリント」ボタン・アイコンボタン化を実機で確認する（256・257番。
  2026-09-09）**: 全PDFプレビュー共通の`AttachmentPreview.jsx`に追加した「プリント」ボタン
  （プレビュー中のiframeを`print()`）が通常のSafari/Chromeタブで印刷ダイアログを正しく開くか、
  iPhone/iPadのホーム画面追加アプリ（standalone）ではボタン自体が表示されないこと（`window.print()`
  系が無反応になる既知の制約のため、押しても反応しないボタンを出さないよう検出して隠している）を
  確認してほしい。あわせて、共有・ダウンロードをアイコンのみのボタンに変えた見た目（共有→
  ダウンロード→プリントの順、プリントだけ青）も実機で確認してほしい
- [ ] **【要確認】ビルメン画面のタイトル・機能ヘッダの見た目を実機で確認する（257番。2026-09-09）**:
  PC幅のページタイトルが省略なしの「ビルメンテナンス管理」で表示されるか（狭幅では従来どおり
  必要に応じて…で省略される想定）、機能ヘッダのボタン順（今月の注釈／日程表・連絡票・
  テナントへの報知〈枠で囲んだひとまとまり〉／予定の自動作成／＋）と、日程表・連絡票・
  テナントへの報知を囲む枠線がPC幅・iPhone幅の両方で意図通り見えるかを確認してほしい
- [x] **日程表PDFの複数件日付セル（CSS Grid化）を実機で確認する（262・263番。2026-09-14）**:
  実機（iPhone）で「複数件の日付は直っている」との回答を得た（264番の報告冒頭）。
  ただし同じ回答の中で「別の場所だが祝日名がはみ出している」という新しい指摘があり、
  これは263番のCSS Grid化自体の副作用だった（264番で対応・表示自体を削除）。今回の
  確認は複数件日付セルの表示に絞ったもので、日程表PDF全体を隅々まで確認したわけではない
  点は留意
- [x] **報知メールの返信先（Reply-To）が実際に効くかを両方式で確認する（280番。2026-09-29）**:
  **結果: メールソフト方式は効いた・Gmail方式は効かなかった**（編集なしで送っても付かない）。Gmail方式は
  本文の末尾に返信先を書く方針に決定（282番）。Gmail方式の説明文も「送信元は、eiwa.public@gmail.com となります。」に
  変更済み。返信先の値`bkb@eiwa-up.com`は**`.com`で正しいと確認済み**。以下は記録:
  メール設定で宛先を自分宛て1件だけ有効にするなどして実際に送り、受け取ったメールで「返信」を押したときに
  返信先が`bkb@eiwa-up.com`になるか。**メールソフト方式**（使っているメールアプリが`mailto:`の reply-to を
  取り込むか）と**Gmail方式**（下書きを Gmail の画面で開いて送ったときに Reply-To が残るか）の両方。
  効かなかった方式は`docs/bilmen-plan.md` 7-3-2 の代替案（本文に返信先を書く／Gmail の返信先設定／
  アプリから直接送信）から選んでもらう。あわせて**Gmail方式の説明文「現在ログインしているGmailアカウントが
  送信元になります」**を、実際の動き（常に共有アドレスが送信元）に合わせて直すかも確認する

- [ ] **【運用で評価中】案内メールのメールソフト方式・Gmail方式の採否を判断する**（2026-09-29〜。
  依頼元の方針で**しばらく両方式を併用して運用で評価**する。Gmail 連携そのもの（下書き作成・PDF添付・受信側で
  添付が正しく表示されること）は実機で確認済み）。以下は当初の確認項目:
- [x] **案内メールの方式A（Gmail下書き）を実際に使い、方式A・Bの採否を判断する
  （279番。2026-09-29）**: ビルメン →「報知」で、方式Aの「Gmail に下書きを作成」を押し、
  ①エラーなく「下書きを作成しました（宛先N件）」と出るか（**ここが Gmail 連携の初の実地確認**。
  403 なら`gmail.compose`がトークンに無い）、②「Gmail で下書きを開く」で**その下書きが直接開くか**
  （開かなければ「下書きフォルダを開く」で代用できるか）、③下書きの BCC に宛先名つきで全員入っているか・
  件名本文が文字化けしていないか・連絡票PDFが添付され開けるか、④**iPhone のホーム画面アプリから**押したときに
  どこ（Safari／Gmail アプリ）で開くか。そのうえで**方式A・Bのどちらにするか、併用するか**を決めてもらう
  （評価の観点表は`docs/bilmen-plan.md` 7-3-1）。**確認用に作った下書きは送信せず Gmail で削除**してもらうこと

- [x] **連絡票カード版の文字の大きさを実物で評価する（278番。2026-09-29）**:
  **「文字の大きさはバッチリです」との回答を得た（2026-09-29）**。日付15pt・時刻11pt・作業名15ptで確定。以下は記録:
  カード版の連絡票を出力・印刷して貼り出し、日付・時刻・作業名が離れた位置から読めるか。
  大きさは依頼元が実物で評価して決める前提（「どの程度大きくすれば良いかは視認性を再確認して評価したい」）。
  調整は`.bnc-sheet`の`--bnc-date-size`（15pt）・`--bnc-time-size`（11pt）・`--bnc-name-size`（15pt）の3行だけ

- [ ] **【要確認】違反車両のテナント欄の移動・自動セット・表記統一を確認する
  （276番。2026-09-28）**: ①2画面（日報詳細のカード／違反車両一覧の詳細モーダル）とも
  **テナント欄が違反の種類の下に来ているか**。②新規の記録で**「無断駐車」を押すと
  テナント欄に`（不明）`が入るか**。③**既にテナント名が入っている記録で「無断駐車」を
  押しても、その名前が消えないか**（**この仕様は依頼元の確認OK済み**＝わざと上書きしない）。
  ④一覧・候補選択（Combobox）に出るテナント名から「不明」「2階不明」と**空欄**が消えて
  `（不明）`に揃っているか（計130件）。
  **⑤`（外部？）`14件・`5F`2件はそのまま残す方針で確定**しているので、この2つが
  消えていないことも併せて見てほしい

- [ ] **【要確認】違反車両の入力画面の押しやすさを実機で確認する（274番。2026-09-28）**:
  違反車両一覧 → 明細をタップして開く詳細モーダルで、①**違反の種類が2列のグリッドになり、
  1つずつが枠で囲われて指で押しやすくなっているか**（枠のどこを押しても選択が切り替わる）、
  ②選択中の項目が枠と下地の色で分かるか、③「日時」＋日付＋時刻が1行に収まっていて、
  日付・時刻とも従来どおり訂正できるか。**④275番（2026-09-28）で日報詳細のカード側
  （日報から入る違反車両の欄）も同じ見た目にした**ので、そちらも合わせて見てほしい
  （日時の1行化は詳細モーダル側だけ。カード側は日付・時刻の入力欄を持たないため）

- [x] **連絡帳の編集画面の発信アイコン・携帯電話アイコンを実機で確認する
  （272・273番。2026-09-16）**: 実機確認で **「OKです」との回答を得た**。
  携帯電話のアイコンをスマートフォンの形（`IconMobile`）に変えた273番も同じ回答に含まれる。
  **ただし本番データには電話番号・CC・ホームページが1件も入っていない**（21件すべて
  `email_to`のみ）ため、**この確認で実際に押せたのはメールアイコンだけの可能性が高い**。
  電話・地球儀は番号やURLを手で入れれば（保存前でも）出る仕様なので、
  実データが入った後にもう一度見てもらうとより確実。以下は確認してもらった内容の記録:
  ①連絡先を開いて**会社電話番号に番号を入力すると、見出しの右に電話アイコンが出るか**
  （保存前でも出る）。押してダイヤラーが起動するか。②メールの見出しの右のアイコンから
  メール作成が開き、**TOとCCがそれぞれ入っているか**（CCは現状どの連絡先にも入っていないので、
  確認するならCC欄に何か入れてから押してほしい）。③ホームページアドレスに
  `www.〜`のようにスキーム抜きで入れても地球儀アイコンから開けるか（`https://`を補っている）。
  **アプリ外のブラウザで開く**ので、ホーム画面に追加したアプリからだとSafariに出る。
  ④`TO:`／`CC:`の並びと見出し「メール」の見え方が意図どおりか

- [x] **作業マスタの入力エラーと、予定の自動作成の既定年月を実機で確認する
  （271番。2026-09-15）**: 実機確認で **「確認OKです」との回答を得た（2026-09-16）**。
  **⑤の「当月に押すと当月が既定になる（翌月ではない）」という運用の変更も含めてOK**との
  回答なので、翌月を既定に戻す必要はない。以下は確認してもらった内容の記録:
  ①作業マスタの編集で「何年に1回」だけ入れて保存するとエラーが
  **「保存する」の真上**（スクロールしない位置）に出るか。②続けて「起点の年」を入れると
  **保存を押さなくてもエラーがその場で消えるか**。③両方入れた状態で保存でき、
  周期が保存されるか（`master_no=28`「建築/防火設備定期検査」は 3年に1回・起点2019 の想定）。
  ④一覧の年月を**2026/11**に移してから「予定の自動作成」を押すと、モーダルの
  「対象年月」が**2026-11**になっているか。⑤当月のまま押すと**当月**が既定になる
  （以前の「翌月」ではない）。**翌月分を作るときは▶で1つ進めてから押す運用に変わる**ので、
  この使い勝手で問題ないか合わせて教えてほしい（従来どおり翌月を既定に戻すこともできる）

- [x] **差し替え版の「変更表記」と機能ヘッダーの文言・配色を実機で確認する
  （270番。2026-09-15）**: 実機確認で **「メール・PDFのフォーマット等OKです」との回答を得た**。
  **日程表が出力日の上・連絡票の従来版がタイトル下の中央揃え、という2つの回り込みも
  そのままで良い**という確認が取れている。以下は確認してもらった内容の記録:
  ①「注釈と変更表記」に**変更日付**を入れて保存し、
  **日程表・連絡票（従来版・カード版）の3つとも**タイトル右に赤字で「（yyyy/mm/dd 変更版）」が
  出るか。**日程表は出力日の上に出る**（見出しの直後に置くと建物名の長さで折り返して切れるため。
  270番の本文参照）、**連絡票の従来版はタイトルの下に中央揃えで回り込む**（見出しが15pt・
  ほぼ全幅のため）。この2つの出方で問題ないか合わせて見てほしい。②日付を消して保存すると
  表記が消えるか（注釈だけ・変更日付だけ、という入れ方もできる）。③ボタンが「注釈と変更表記」
  「報知」になっているか。④「日程表・連絡票・報知」を囲う枠が薄いグリーンで、狙いどおり
  目立つか（濃さが足りない／強すぎる場合は調整します）
- [x] **報知メールの宛先表示名・作業マスタの周期の自動判定を
  実機で確認する（269番。2026-09-15）**: ①「報知」→「②メールを作成」で開く
  メールソフトのBCCに、アドレスだけでなく**宛先名が出ているか**（使っているメールソフトに
  よっては表示のされ方が違う可能性がある）。②**【確認済み】**メール設定画面の宛先一覧の並び順は
  **「OKです」との回答を得た**。あわせて**狙いは厳密な五十音順ではなく「同じ会社の宛先が
  固まって並ぶこと」**だと判明（「厳密な順序にこだわっておらず同じ会社が並ばせることが目的」との
  回答）。**この意図があるので読み仮名の欄を足す必要はない**。実データでも「(株)ジェット 1・2」
  「小泉 ○○」5件・「川村電機／電気工業」「備後町松本法律事務所1・2」が隣接することを確認済み。
  ③**予定の自動作成で2026年10月を
  選んだとき、「雑排水管洗浄」が「2026年は対象外」として最初からチェックが外れているか**
  （これが今回のいちばんの確認ポイント。従来は作成してから手で消していた作業）。
  ④作業マスタの編集画面に「周期（毎年でない作業）」の枠が出て、値を入れると実施年の
  プレビューが出るか。**他にも数年に1回の作業があれば、この枠に設定すれば同じように
  自動判定されるようになる**（現状は雑排水管洗浄の1件だけ設定済み）
  → **すべて確認済み**。①は「メール・PDFのフォーマット等OKです」との回答。
  ③は **「OKです」との回答を得た（2026-09-15）**——**この機能のいちばんの要である
  「雑排水管洗浄が2026年10月で自動的に対象外になる」ことが実データで確認できた**ので、
  `cycle_years` / `cycle_anchor_year` による判定は本番で動いているとみてよい。
  他に数年に1回の作業が見つかったら、マスタ編集の「周期（毎年でない作業）」枠に
  2列を入れるだけで同じように自動判定される。④は実機で触った結果
  **271番の2つの不具合（エラーが消えない・エラーが画面外に隠れる）が見つかり、修正済み**
- [x] **日程表PDFの祝日名はみ出しが直っているか確認する（264番。2026-09-14）**:
  「直りました」との回答を得た
- [x] **日程表の「入室*」表記・連絡票カード版の外枠と連番削除・メンテナンス予定の
  「予定通り」統一/マスタジャンプ/見出し帯統一を実機で確認する（265〜267番。2026-09-14）**:
  実機確認で **「OKです」との回答を得た**。とくに **267番の「閉じて予定に戻る」
  （`window.close()` でタブを閉じる戻り道）が実機で動作することを確認済み**
  ——`window.close()` はブラウザによって拒否されうる仕様のため、ここが動いたことの
  確認価値が高い。なお一連の指摘（連番が残っている・土曜が水色でない等）はすべて
  この実機確認の往復で出てきたもので、都度修正済み
- [x] **連絡票PDF「カード版」を実機で確認する（259・260番。2026-09-14）**:
  実機確認で **「確認OKです」との回答を得た（2026-09-16）**。**件数が多い月のページ分割・
  留意事項が長い月の溢れ・版の記憶・日付の曜日と配色**のいずれも問題なしとの回答で、
  下に「実際のReactアプリからPDFを出力しての確認は未実施」と書いていた点も解消した。
  以下は確認してもらった内容の記録:
  ビルメン → 連絡票 で版を選ぶモーダルが出ること、**「従来版」を選んだときの出力がこれまでと
  完全に同じ**であること、「カード版」の出力（2段組・グリーンの見出し帯・大きな年月・
  琥珀色の注釈枠）が意図通りに出ることを確認してほしい。特に見てほしいのは
  **①件数が多い月（報知対象が15件を超える月）でのページ分割**が破綻していないか
  （2件＝1行単位で詰める処理を新設したため）、**②留意事項が長い作業を含む月**でカードから
  文字が溢れていないか（`overflow: hidden` のため溢れると見えずに消える）、
  **③選んだ版が次回も既定として選ばれているか**（localStorageに保存。プライベートウィンドウでは
  保存されず従来版に戻る仕様）、**④カード版の日付表記**が「09/04（金）」のように曜日を括弧書きにし、
  土曜が水色系・日曜祝日がピンク系の文字になっているか（260番）。A4実寸・フッター位置・
  4曜日パターンの配色はヘッドレスChromiumで実測・レンダリング確認済みだが、
  **実際のReactアプリからPDFを出力しての確認は未実施**
- [x] **ビルメン Phase 1 のスキーマ適用（210番。2026-09-02）**: 本番 Supabase へ適用済み・稼働中
- [x] **ビルメン一覧の修正・掲示PDF・テナントへの報知の実機確認（211・212番。2026-09-03）**:
  実機確認で見つかった不具合3件（予定時刻セルの罫線ずれ・メール本文欄の高さ・連絡票PDFのインデント）は
  212番で修正・デプロイ済み。「②メールを作成」が押せない件は宛先0件が原因と判明し、
  受領済みの`テナント宛先.xml`34件を本番へ投入して解消（212番）。設定画面・報知モーダル自体の
  実機確認はOKとの回答を得た
- [ ] **【要確認】ビルメンのカレンダー反映を実機で確認する（286番。2026-09-29。2026-10-05更新）**:
  **Claris Connect 側のフローは2026-10-05に依頼元が停止済み**（294番。11月分の一括登録より前に止まったので二重登録は起こらない）。
  **①は2026-10-06に確認済み**（299番。詳細画面フッターの強制登録で10月分4件を登録し、依頼元が「栄和共通」に載ったことを確認。
  当日分の「空気環境測定」は既存の仕組みでタスク T-359 にもなった）。⑤は298番で強制反映ができたため「通常の反映・月まとめは拒否される」の確認に読み替える。
  残りは②〜⑤の実機確認:
  ①11月の予定を1件開き「保存してカレンダーに登録」→ Google カレンダー「栄和共通」に載るか（**`calendar.events`の初の実地確認**。
  権限が無ければ「カレンダーへの書き込み権限がありません」と出る）。タイトル・時刻・場所・説明（`(by 担当会社)`＋`created by 栄和業務管理システム`）
  が現行のイベントと同じ見た目か。②時刻を変えて「保存してカレンダーに再反映」で**予定が二重にならず**書き換わるか。
  ③「カレンダーから削除」で消えるか。④「カレンダー」ボタンの月まとめ（11月）。⑤**10月は拒否される**こと。
  ~~そのうえで、10月中旬（11月分の一括登録）より前に Claris Connect 側のフローを止める~~ → **2026-10-05に停止済み**。
  開始月＝2026年11月は依頼元に確認済み（2026-10-01）。
  開始月を変える場合は`settings.bilmen_calendar_start_month`
- [ ] **【要確認】備品の在庫警告の Web Push が実機に届くか（293番。2026-10-02）**: 在庫が警告数量を下回る出庫をしたときに、
  通知をオンにしている端末へ「在庫警告」が届き、タップで在庫一覧が開くか。**グロースタータ（在庫5・警告数量5）は次の入出庫で
  1回鳴る**はずなので、それで確認できる。テストしたい場合は、備品マスタで任意の備品の警告数量を現在庫以上にして保存すればその場で鳴る
  （確認後は元の値に戻すこと。戻して在庫が上回れば次回また鳴る状態に戻る）
- [x] **備品の出庫モーダルまわりの実機確認（295・297番。2026-10-05）**: **実機確認で「OKです」との回答を得た（2026-10-05）**。以下は確認してもらった内容の記録: ①署名済みの記録を開くと注釈が
  「署名済みのため修正できません（備考欄を除く）」になり、備考だけ直して「備考を保存」で保存できるか（295番）。
  ②共用部の「設置場所」など、モーダル下端に近い候補リストが**入力欄の上に開いてフッターに隠れない**か（297番。
  共通部品の変更なので、テナント・担当者など他の候補欄も上下どちらかに正しく開くか）。
  2列レイアウト（296番）は依頼元に確認済み
- [ ] **【要確認】業務マニュアルと連絡帳の移行分を実機で確認する（300番。2026-10-13）**: ①ハンバーガーの「業務マニュアル」から開き、
  キーワード（例: 鍵、ブレーカー、セコム）で探せるか、定例作業「終業前点検」の「関連」から手順へ移れるか、電話番号・URLを押せるか。
  ②取り込んだ中身は元のExcelのままなので、**古くなった記述**（例: 対応マニュアル7の「iPadのFileMaker備品管理アプリ」）は「修正」から直してほしい。
  ③連絡帳に移行した23件と、空欄を補った3件（福井さん・久原さん・山本さん）が意図どおりか。栄和の社員7名も「有限会社 栄和」（業務分類＝自社）で入れている
- [ ] **【要確認】残留塩素の写真ライブラリの撮影日時（302番。2026-10-14）**: iPhone・iPad で「ライブラリから選ぶ」から過去の写真を選び、
  測定日時がその写真の撮影日時になるか（「写真の撮影日時（…）を測定日時にしました」と出るか。「作成日時」と出たら EXIF が読めていない）。
  あわせて、色・濁り・臭気・味のどれかを選ばずに「記録する」を押すと止まるか
- [ ] **ビルメン Phase 5（211番。2026-09-03。2026-09-29更新）**: 残りは**実施報告書ファイル・現行データのCSV移行**（Phase 5）。
  **Phase 3（カレンダー反映）は2026-09-29に実装済み**（上の要確認を参照）。
  内容は `docs/bilmen-plan.md` 12章。あわせて13-19で提案した宛先とテナントマスタの任意リンク（`tenant_id`）も未実装のまま。
  **済んだもの**: Phase 3 のうち「今月の注釈」は2026-09-09に実装済み（のち「注釈と変更表記」。5-4）。
  **Phase 4'（案内メールの Gmail 下書き・PDF自動添付）は2026-09-29に実装済み**で、メールソフト方式と併用して
  運用で評価中（279〜284番。`docs/bilmen-plan.md` 7-3-1〜7-3-3）
- [ ] **【要確認】雛形ファイル機能（189〜192番。2026-08-30）の実機確認**: 登録・一覧（分類グルーピング・資料名称順・2行組みレイアウト）・原本ボタン（ダウンロード）／PDFボタン（プレビュー）・原本とPDF版の2ファイル登録（登録画面・一覧からの追加/差し替え双方、原本自体の差し替えも含む）・削除の一連の流れを、実際のWord/Excel/PDFファイルで試してほしい。特にPDFプレビュー（`AttachmentPreview`のiframe）がブラウザ・OSごとに問題なく表示されるかは、このAI環境ではPlaywright（Chromiumのみ）でAPIレスポンスをモックした画面確認しか行えていない
- [ ] **雛形ファイルのファイル本体はバックアップ対象外（189番）**: 日次バックアップ（`pg_dump`）は`document_templates`テーブルの行データ（資料名称・分類・備考等のメタ情報。PDF版のファイル名・サイズ等も含む）は自動的に含むが、Supabase Storage（`work-templates`バケット）に置いたファイル本体（原本・PDF版とも）はバックアップの対象外。ファイル本体も世代管理したい場合は、バックアップワークフローにStorageオブジェクトのダウンロード処理を追加する等の別対応が必要（依頼元の要望次第で検討）
- [ ] **雛形ファイルのOffice文書→PDF自動変換は未実装（191番。2026-08-30）**: 現状は依頼元が自分の環境でPDF化したファイルを別途登録する運用（依頼元の「ユーザーのアクションを挟んでも良い」という許可のもとでの実装判断）。もし将来的に完全自動変換（アップロード時にサーバー側でPDF化）が必要になった場合、Cloudflare Workers上では実行できないため、外部の変換API（有償サービス等）との連携を別途検討する必要がある
- [ ] **自主検査表画面（`/reports/inspections`）の今後の扱い（190番。2026-08-30）**: 導線をすべて削除したが画面・ルート自体は残置した（「今後使われないと判断すれば廃止する」との位置づけ）。しばらく使われない状態が続くようなら、依頼元に廃止してよいか改めて確認し、ルート・画面・関連コードごと削除するか判断する
- [x] GitHub Secrets の `VITE_SUPABASE_URL` / `SUPABASE_URL` を正しい URL に修正（2026-07-06 対応済み。VITE_SUPABASE系は2026-07-16に不要になり削除）
- [x] **日次DBバックアップ（180番。2026-08-27）の初回セットアップ**: リポジトリ作成・PAT発行・Secrets登録は依頼元が完了。ただし`backup.yml`がmain未マージだったため「Daily backup」がActionsに表示されない不具合と、poolerホスト名の誤り（`aws-0-`→`aws-1-`）による初回実行失敗が発生し、いずれも対応済み（181番）
- [x] **日次DBバックアップ（181番。2026-08-27）のpoolerホスト名修正後の再実行確認**: `aws-1-ap-southeast-2.pooler.supabase.com`への修正後、`workflow_dispatch`で再実行し成功を確認済み。`eiwapublic-admin/task_management-backups`へ`schema.sql`(44K)/`data.sql`(3.4M)/`auth_data.sql`(4.0K)がコミットされ、`activity_logs`にも`log_type='backup'`で記録されていることをDBから確認した。**残るのは年1回の復元ドリル（`docs/disaster-recovery.md`7章）の予定入れ**
- [x] **【要確認→確認済み】日次バックアップの`schedule`イベントによる自動発火（184番。2026-08-27→186番で確認済み。2026-08-29）**: cronを一時変更した試験発火はGitHub側の疑いで確認できなかった（詳細は184番）。cronは本来の`0 18 * * *`に戻し済み。**本番スケジュールでの初回自動発火を186番で確認**（`event:"schedule"`, 実行#3, 成功。ただし本来の予定時刻から約7時間38分遅れての発火だった）
- [ ] **【要確認】会議室予約表PDF（187・188番。2026-08-29〜30）の紙の原本との細部の見比べ**: A4横への変更・記入例の両矢印・毎時00/30間の点線化は、いずれも依頼元が確認し「OKです」との回答済み。**プリンタで印刷して実際に使える体裁か（列幅・行の高さ・文字サイズ等）**は、このAI環境ではPlaywrightでの静的な見た目確認しかできないため、引き続き依頼元に確認してほしい
- [ ] 実運用での振り分け精度を見ながら org_context を調整
- [ ] **「業務外」への誤判定によるタスク取りこぼしの疑い（2026-08-18。上記「経緯の要約」133番、T-148）**: 西川が送った明確な業務連絡（あおば薬局宛「9月 定期清掃のお知らせ」）がタスク化されず、消去法での調査からAIが「業務外」に誤分類した可能性が高いと判断し手動復旧した。業務外判定は詳細ログを残していないため、今回は断定できていない。同様のケースが今後も発生するようなら、業務外判定の理由もactivity_logsやtasksとは別の形で記録し、後から検証できるようにすることを検討する
- [x] **あおば薬局（133番の続き）からの返信（8/19 11:02）が共有Gmailに未反映だった件（2026-08-24。上記「経緯の要約」145番）**: 原因はGmailの「迷惑メール」フォルダへの誤判定と判明（ユーザーが確認・救出済み）。取得パイプラインはGmail APIの`q`検索を既定のまま使っており`in:spam`を含めていないため、スパム判定されたメールは業務外判定（AI）以前の問題として自動取得の対象に乗らない。タスクへの手動反映も完了済み
- [x] **パイプラインでスパムフォルダを定期的に確認する仕組みを追加するか要検討（2026-08-24。145番の派生）**: 2026-08-24（147番）で対応済み。「現状は件数が多くないので迷惑メールも見るようにしてほしい」との指示を受け、取得クエリに`in:spam`を追加した。実際に迷惑メールの件数が増えてきた場合は、分類コスト（Claude API呼び出し）の増加や誤タスク化が無いか運用の中で観察する
- [ ] 返信検知の精度を実運用で観察（誤検知・検知漏れがあれば操作ログとタスクの「AI判定の理由」を手がかりに調整）
- [ ] 社員による評価運用（2026-07-15〜）。評価ユーザーは `hyoka` 登録済み。追加は Supabase `users` に INSERT。気づき（返信検知・本文/添付の見え方・モバイル操作性など）は操作ログと「AI判定の理由」を手がかりに調整
- [x] 会社アカウントへの移管（2026-07-13 完了。上記 5 章）
- [ ] （任意）ロゴを原本の配色で使いたい場合は `public/logo.svg` を差し替え（原本の枠線版は `public/logo_black.svg` に保管済み）
- [x] セキュリティ審査の致命的・危険・注意（コード対応分）への是正（2026-07-16 完了。C1/C2/H1〜H3/N1・N2。上記「経緯の要約」20番、設計書8章）
- [x] FAXの取り込み設定変更: メーリングリスト形式のエイリアス `if@eiwa-up.jp` 経由だとGmail APIで取得できない問題に対応し、共有アカウント `eiwa.public@gmail.com` への直接転送に変更済み（2026-07-18。上記「経緯の要約」19番・33番）
- [ ] 上記の設定変更後、実際のFAX着信での取り込み精度（タスク化・添付内容の一致）を確認する
- [ ] FAX読み取り失敗時のハルシネーション対策（2026-07-21実装。上記「経緯の要約」34番）の実運用での効果を確認しつつ、FAX読み取りのみ上位モデル（Sonnet等）へ切り替えるかどうか方針を検討する（トークン単価上昇のため保留中）
- [ ] セキュリティ審査の N3〜N7（運用ルール整備）: Anthropicへの送信データ最小化の検討／秘密情報の定期ローテーション手順化／アカウント運用ルール（パスワード強度・退職時の即失効運用）／操作ログのPII保持ルール／依存関係(`npm audit`)の定期監査。コード変更を伴わないため未着手
- [x] **Anthropicのクレジットを前払い・上限付きに設定する**（2026-08-06検討。上記「経緯の要約」86番、`docs/ai-cost-and-alternatives.md`）: 「従量課金であること自体が社長に納得してもらえない」件への対応。
  **2026-09-07完了**: 会社アカウントへの移管（234番）にあわせ、前払い・オートチャージOFFで運用開始した。
  アプリ側の1日あたりの上限（220番。既定$0.50/日）と合わせて二重の歯止めになっている
- [ ] **【要確認】新しいAnthropicAPIキー（会社アカウント）の有効期限管理（234番。2026-09-07）**:
  有効期限を2027-09-07（1年後）に設定した。**期限が近づいたら（例: 2027年8月頃）Anthropic Console
  で新しいキーを再発行し、GitHub Secretsを更新する**必要がある。期限切れで自動更新はされない点に注意
  （切れた場合はメール取得が401エラーで失敗し、処理ログに赤い「メール取得エラー」として出るため、
  気づかずに放置され続けることはない）
- [ ] 添付プレビュー（画像・PDF）を **Android（Chrome）** で実機検証する（iOS Safari・Mac Safari・Mac Chrome・**Windows**は確認済み。上記「経緯の要約」60番）。不具合があればプロジェクトスキル `.claude/skills/multi-env-attachment-preview/` のマトリクスに症状・原因・対処を追記して対応する。※Windows版Firefoxを未使用の場合は、PDFをpdf.jsで内蔵描画しエンジンが異なるため、機会があれば併せて確認したい
- [ ] **顧客からの返信検知**（2026-07-29実装。上記「経緯の要約」67番）の実運用での精度を観察する。自社発信で登録されたタスクに顧客が返答した際、本文が更新されステータスが「未処理」に戻るかを確認する。同一スレッドに複数顧客が混在するケースでの誤反映が無いかも併せて見る
- [ ] **スパム機能**（2026-07-30実装。上記「経緯の要約」69〜71番）の運用を観察する。実際にスパム判定した件数・誤判定（解除した件数）を操作ログで振り返り、判定基準（どういうFAX・メールをスパムとするか）を整理する。傾向がまとまれば、AI側の分類プロンプトや自動除外への反映を検討する
- [ ] **タスクID**（2026-07-29実装。上記「経緯の要約」68番）が実際の調査依頼・問い合わせで使われているか確認する。桁数が増えた場合の表示崩れ（カード・アーカイブ一覧）も念のため見る
- [ ] **日報機能の実機確認（最優先）**: 2026-08-04〜05に実装したPhase 1〜3（作業記録・写真・自主検査表）と2回のUIの見直し（上記「経緯の要約」74〜78番）は、**このセッションの環境からは本番URLへ到達できず実機・実ブラウザでの動作確認が一度もできていない**（ローカルの静的プレビュー画像による目視確認のみ）。特に、行タップで開く自主検査表の詳細モーダル・休館日の切替スイッチ・写真欄のドラッグ＆ドロップ／モバイルでの撮影ボタン切替・定型文ドロップダウンの操作感を実機で確認し、使いにくい点があれば教えてほしい
- [ ] **違反車両（Phase 4）の実機確認**: 2026-08-05に着手した登録UI・一覧画面・AIによるナンバー/車種の読み取り（`POST /api/report/parking/recognize`）は実機・実ブラウザでの検証ができていない。特にAI読み取りの実際の精度（ナンバープレートの判読率、誤検知の有無）は運用しながら見極める必要がある。ハルシネーション対策（判読に自信が無ければnullを返す方針）はFAX読み取りと同じ考え方だが、こちらは初回実装のため実運用での挙動は未確認
- [x] **残留塩素等検査の実機不具合（2026-08-10。上記「経緯の要約」107〜110番）**: 日報詳細ヘッダーのはみ出し・PDF作成中の無反応感・PDFの帳票取り違え（保存キー競合）・自主検査ボタンの位置・対象年ラベル・違反車両カードの区切り、いずれも110番で「OKです」と確認済み。一覧・入力モーダルの基本操作（測定日時の`datetime-local`、撮影ボタン、測定施設の択一ボタン、濃度のドロップダウン、測定日の日報自動作成）についても、107〜109番の3ラウンドにわたるフィードバックの中で操作性自体への指摘は無かった
- [ ] **残留塩素等検査の運用面の確認が未実施**: ①検査薬の色変化が縮小後（長辺720px・JPEG q0.8）の写真で判別できるか（判別しづらければ違反車両と同じ1280pxへ上げる）、②帳票PDFが現行のFileMaker帳票の代わりとして小泉産業様へ実際に提出できる体裁か（列幅・行数）。この2点はまだユーザーから言及が無い
- [ ] **日報 Phase 5の残り〜Phase 6は未着手**: メンテナンス実績（カレンダー由来タスクとの紐付け）／オーナー（小泉産業様）アカウントの発行／現行FileMakerアプリの停止判断。優先度・スケジュールは `docs/daily-report-plan.md` 7章を参照（**備品のFileMaker連携APIは2026-08-17に実装済み。下記参照**）
- [x] **備品FileMaker連携のシークレット登録・本番デプロイ（2026-08-17。上記「経緯の要約」131・132番）**: `EQUIPMENT_API_KEY`・`EQUIPMENT_TENANT_SYNC_API_KEY`をGitHub Secretsへ登録し、`main`へマージ・デプロイ完了。ユーザーによるcurlでの疎通確認も実施済み
- [ ] **FileMaker側のテナント同期スクリプト設定は未確認**: **設置実績提供API（`GET /api/equipment/installations`）は FileMaker 側から取得に成功し、運用開始済み（2026-10-02に依頼元から報告。293番）**。テナント同期（`POST /api/equipment/tenants/sync`）の受け口はできているが、FileMaker側（管理者）でテナントレイアウトの保存時トリガースクリプトを設定したかは未確認（equipment-plan.md 7-1の準備表）
- [ ] **備品入出庫データ移行（829件。2026-08-17）の実データ検証**: 移行元CSV自身の残高計算と完全一致することは確認済みだが、**現行FileMaker側の実際の在庫数表示と当システムの在庫一覧を突き合わせての最終確認はまだ**。特に`予備40型（在庫管理外）`が在庫-2になっている点（`track_stock=false`のため実害は無い想定）を含め、実機で違和感が無いか見てほしい
- [ ] **日報の過去データ移行方針が未確定**: 不正駐車は累計回数の連続性のため移行推奨、作業記録・写真は移行するかどうか未確認（`docs/daily-report-plan.md` 8章「残る確認点」）。**残留塩素等検査も過去データ（FileMakerに2023年以降の記録あり）を移行するかどうか未確認**（年単位の帳票を過去分も出したい場合は移行が必要）
- [ ] 日報の祝日API（`holidays-jp.github.io`。2026-08-05追加）は無料・無認証の外部サービスへの依存。長期的にサービス終了・仕様変更のリスクはゼロではない点は認識しておく（失敗時は空データにフォールバックする設計のため、落ちても自主検査表自体は使える）
- [ ] **自主検査表のPDF出力を実機で確認する**（2026-08-06。上記「経緯の要約」90番）: このセッションからは本番URLに到達できないため、Playwrightで実際に`html2canvas`＋`jsPDF`を動かしてPDFを生成し、2ページ・A4縦・画像が無劣化であることまでは確認済み（ダミーデータ）。ただし**iPhoneの実機（ホーム画面アプリ／Safariタブの両方）でPDFが開けるか、文字が読める大きさか、印刷して紙の様式として使えるか**は未確認。特に、点検者名が3文字を超える場合の列幅（1列 約8.6mm）と、PDF作成に数十秒かかっていないかを見てほしい
- [ ] **日報一覧・日報詳細の新構成、休館日のプロジェクト共通化を実機・実データで確認する**（2026-08-07。上記「経緯の要約」94・95・96番）: 静的プレビューでの目視確認のみで、実データでの動作確認ができていない。特に、①未入力の行タップでの新規作成・詳細画面ヘッダの自主点検登録/修正・削除ボタンがiPhone幅で問題なく操作できるか、②日報一覧・自主検査表のどちらから休館日にしても両画面に正しく反映されるか、③既に日報がある日を休館日にしようとした際のエラーメッセージが分かりやすいか、④半年〜1年以上前の月まで`‹`で遡ったときの挙動、⑤日報詳細で何も入力せずホームボタンで戻ったときに本当に空の日報が消えるか（ロールバック動作）、⑥「作業者・時間」欄の「休館日」ボタンで実データのある日報を誤って削除してしまわないか（確認メッセージが十分に伝わるか）、を確認してほしい
- [x] 96番の「日報一覧の行アイコンに自主点検アイコンを追加」の対象画面解釈（日報一覧に実装）はOKと確認済み（2026-08-07。97番）
- [x] **共通ヘッダーのモバイル整列（2026-08-07。100番）を実機で確認する**: `grid-template-areas`方式（1行目=タイトルのみ／2行目=タスク・日報切替が左端、ハンバーガーが右端で固定）に書き換え、実機で問題なしと確認済み（2026-08-07。101番）
- [x] **カレンダー型（2026-08-07。102番）の1マスに出す作業記録の表示分量を調整する**: 「枠の高さを伸縮させて全件表示」で決着（103番）。件数の省略（「ほか N 件」）は廃止済み
- [x] **カレンダー型・詳細モーダル（2026-08-07。102・103番）を実データ・実機で確認する**: 実機で「ほぼOKです」と確認済み（2026-08-08。104番のフィードバック3点を経て105番で全項目OK）
- [x] **「自主検査PDF」ボタン（2026-08-07。104番）を実機で確認する**: 実機で問題なしと確認済み（2026-08-08。105番）。一覧画面（`/reports/inspections`）自体は削除せず残したまま、通常の遷移導線が無い状態を様子見中（残す/削除するかは今後判断）
- [ ] **作業記録の検索（2026-08-08。106番）を実機で確認する**: 虫眼鏡アイコンで検索欄が開くか、日報全般（表示中の月に限らない）から作業記録の内容で検索できるか、検索結果をタップして詳細が開くか、iPhone・iPadでの操作感（キーボード表示時のレイアウト崩れが無いか）を見てほしい
- [x] **リスト/カレンダーの表示選択の永続化（2026-08-07。104番）を実機で確認する**: 実機で問題なしと確認済み（2026-08-08。105番）
- [x] **自主検査表PDFのアプリ内プレビュー化（2026-08-07。100番）を実機で確認する**: 共有シートを自動起動する方式（99番）から、既存の添付ファイルプレビューと同じ「実URLへの`<iframe>`プレビュー＋×で閉じる」方式に変更し、実機で問題なしと確認済み（2026-08-07。101番）
- [ ] **メール取得の新しい取りこぼしパターンを観察**（2026-08-06。上記「経緯の要約」87番）: 取得クエリの対象時間内に届いていたメールが、その回のGmail検索結果に含まれず取得自体がされていない事象を1件確認した（原因未確定。Gmail検索インデックスの反映遅延が有力候補だが未検証）。既存の復旧手順（`last_fetch_at`を巻き戻して再取得）で回収済みだが、根本原因は特定できていない。再発する場合は、①取得クエリの`after:`に数分程度のオーバーラップを持たせて同じ窓を2回検索する、②取得のたびに直近数分を毎回再検索して`gmail_message_id`のUNIQUE制約で重複排除する、等の恒久対策を検討する
- [ ] **モーダルの見出しが画面上端の外へ隠れる不具合の修正（2026-08-11。112番）を実機で確認する**: 日報詳細・タスク詳細のモーダル高さ計算方式（`max-height:100%`）の変更が、実際のiPhone（WebKit）で症状を解消しているか。Chromiumでの検証は済んでいるが、実機での再確認はまだ行われていない
- [ ] **違反車両一覧の詳細モーダル・残留塩素の写真操作/PC幅レイアウト（2026-08-11。115番）を実機で確認する**: 明細クリックで開く詳細モーダル（`ParkingViolationDetail`）の閲覧・編集・写真読み取り、写真削除ボタンの新しい配置、PC幅での備考欄レイアウトを見てほしい
- [ ] **カンバン・アーカイブ・違反車両一覧・残留塩素一覧・日報一覧・カレンダーのヘッダー固定表示（2026-08-11。113〜114番）を実機で確認する**: スクロールしてもタイトル・絞り込み・列見出しが画面上部に残るか、カンバンの列を横スワイプ・縦スクロールしたときに見出しが正しい位置に留まるか（下にずれない・カードが透けない）を見てほしい。Chromiumでの機械的な検証は済んでいるが、iOS Safari特有の挙動までは保証できない
- [ ] **備品管理機能（2026-08-12。118番）の実機再確認**: Phase 1実装＋テナント設置・署名の前倒し実装＋2ラウンドの実機フィードバック対応まで完了し本番デプロイ済み。今回の修正（Combobox化・数量スピナー非表示・署名欄の強調・出庫理由の短縮表記と新規入替解禁・明細表のnowrap化/日付列固定）を実機（iPad・iPhone・Mac）で再確認してほしい。残るのは新規入替の実際の運用確認、帳票（修理伝票PDF・修理データ）、在庫警告のWeb Push、FileMaker連携（テナント同期・実績提供API）（2026-10-02 追記: 修理伝票PDF・在庫警告のWeb Push・実績提供APIの運用開始までは済み。293番）
- [ ] **`koizumi`（owner）・`staff`（equipment_out_staff）両アカウントの実機ログイン・権限境界の確認（158〜160番。2026-08-25）**: コードロジックの検証・静的HTMLでのPlaywright確認までは実施済みだが、実アカウントでのログインと、書き込みボタンが出ない／出庫だけ登録・当日入力分だけ修正できるといった権限境界の実機確認はまだ
- [ ] **備品：テナント設置＋署名の一連の不具合修正（161〜164番。2026-08-25〜26）の最終実機確認**: 署名のタップ入力・サムネイル表示・署名済み当日記録の修正・新規テナント設置の署名込み保存・登録済み記録の備品変更、いずれも164番までの修正で解消したはずだが、依頼元による実機での最終確認はまだ届いていない
- [x] **備品：「階」の表示・編集追加とレイアウト圧縮・必須入力化（165〜167番。2026-08-26）を実機で確認する**: 166番の階幅縮小がCSS詳細度の問題で実機に反映されておらず167番で修正、その修正結果を含めて実機で「OKです」と確認済み（2026-08-26）。**入庫の「調達先」を必須にしていない判断も依頼元に確認済み（正しいとの回答）**
- [ ] **日報詳細・日報一覧・タスク詳細の4件の使い勝手改善（168番。2026-08-26）を実機で確認する**: 静的HTMLでのPlaywright確認までは実施済みだが、①作業記録の「＋」「定型文から追加」が見出しバー「作業記録」の右側に収まっていること（訂正依頼を受けて配置を修正済み。狭いiPhone幅でも折り返さないか）、②作業記録バナーに件数が出ていないこと、③日報一覧（リスト表示・作業記録の検索結果）の担当者がカレンダーと同じ丸いアバターで表示されること、④「本日」ボタンを別の月から押したときに今月へ切り替わってから本日の行/マスまでスムーズにスクロールすること（`loading`の非同期処理を挟むため、静的HTMLでは再現できていない部分）、⑤タスク詳細のステータス選択でスパムの上の区切り線がiPhoneで折り返さず1行に収まること、をそれぞれ見てほしい
- [ ] **日報：写真ライブラリから選ぶボタン（169番。2026-08-26）を実機で確認する**: モバイルで「撮影して追加」の隣に「ライブラリから選ぶ」ボタンが表示され、タップすると（カメラではなく）写真アプリ/ファイルの選択画面が開くかを見てほしい
- [x] **PWAアプリシェル化によるヘッダーの霞解消（170番。2026-08-26）を実機で確認する**: 実機で「直っていない」との再報告があったが、原因はiOSがホーム画面アイコン追加時にしか`apple-mobile-web-app-status-bar-style`等を読み込まないこと（アイコンが2026-08-19より前からの既存のものだった）と判明。ホーム画面アイコンを削除して追加し直したところ霞の解消を確認済み（171番）。②〜⑤（各画面の縦スクロール・モーダルの裏スクロール固定・カンバンの横スワイプ・設定画面の内部スクロール）についても、171番のやり取りの中で特に問題の指摘は無かった
- [ ] **タスク画面（カンバン）下部の余分な空白の修正（171番。2026-08-26）を実機で確認する**: モバイル版カンバンの列高さを`100dvh`からの手計算からflexboxの`align-items: stretch`方式に変更した。静的HTMLのPlaywright確認では列下部の余白が意図した20px（`--space-3`+`--space-2`）のみになることを確認したが、実機（iPhone）で余分な空白が無くなっているか、列の横スワイプ・列内の縦スクロール・最後のカードがホームインジケータに隠れず見えるかを確認してほしい
- [x] **違反車両：並び順/検索/＋の移動（172番。2026-08-26）を実機で確認する**: 実機で「OKです」と確認済み（173番）
- [x] **備品：年月順表示・修理伝票PDF出力（172番。2026-08-26）を確認する**: 実機で「OKです」と確認済み（173番）
- [ ] **備品：テスト明細削除に伴う署名画像の孤児ファイル（166番・173番。2026-08-26）**: `report-photos`バケットの`equipment/signatures/496860b0-d137-4215-9665-25b73ff5c9d0.png`（166番）・`98f8256a-....png`・`76543a77-....png`（173番）が、対応するDB行を削除した後も残っている（Supabaseの`storage.objects`はSQLからの直接削除を拒否するため、このセッションからは消せなかった）。実害はないが、気になるようならSupabaseダッシュボードのStorageから手動削除できる
- [x] **備品：テナント候補の20件上限修正・テナントマスタ一覧の新設（174番。2026-08-26）を実機で確認する**: 174〜176番の一連の修正について実機で「OKです」と確認済み（177番の依頼メッセージ内で言及）
- [x] **【全画面】スクロールバーの位置修正（177番。2026-08-26）を実機で確認する**: `html`から`.app-scroll`／`.settings-container`への`scrollbar-gutter`移設と、`.ui-container`の中央寄せ方式変更（`margin-inline: auto`→パディング拡大）について、実機で「以前お願いした時どうしてもできなかったのですが今回、完璧に直りました」と確認済み
- [ ] **日報：エビデンス写真の枠サイズ変更（178番。2026-08-26）を実機で確認する**: `.photo-grid`を`.parking-grid`と同じ値に揃えた。日報詳細の写真アップロード欄の枠が、PC・モバイルとも違反車両の写真欄と同じ大きさで表示されるか見てほしい
- [x] **`<datalist>` の Safari 不具合が違反車両一覧にも波及している可能性（2026-08-12発見。118番）**: 2026-08-19（140番）で対応済み。地域・メーカー・車種・所有会社（`ReportParkingViolations.jsx`/`ParkingViolationDetail.jsx`）を`Combobox.jsx`へ置き換えた。**ナンバーだけは依頼文の対象外のため`<datalist>`のまま残っている**（同じSafari不具合を抱えている可能性は残る。実機で症状が出れば同様にCombobox化する）
- [ ] **通常メールのスレッド単位重複判定の修正（2026-08-17。129番）を実運用で観察する**: 「進行中のタスクを持つスレッドのみスキップ」に変更したことで、完了済みタスクの陰に隠れて別件が取りこぼされる事故は防げるはずだが、実際のメール量での挙動（Gmail検索インデックス遅延との重複発生時の見え方等）は本番運用の中で見ていく必要がある。**残課題（129番に既知の限界として明記済み）**: 同一の進行中スレッドに複数の別件（同じ担当者から複数の異なる外部宛先へ、同じ件名で送るケース等）が束ねられるパターンは今回の修正では解消していない。再発したら同じ手順（Supabase MCPでのDB照会＋Gmail MCPでの実メール確認→内容をSQLで直接`tasks`へ挿入して手動復旧）で個別対応する
- [ ] **`settings.last_fetch_at` が更新されずに固まる不具合の原因調査（2026-08-17発見。129番）**: 巻き戻し後の復旧フェッチ（13件処理・約5秒以上要した可能性）が正常終了したにもかかわらず、`last_fetch_at`の最終更新ステップに到達していなかった。今回は緊急対応で直接補正したが、根本原因（Workerの実行時間予算切れ、途中でのエラー、等）は未特定。再発する場合は運用上の注意点として「巻き戻し後は必ず`last_fetch_at`が現在時刻付近まで進んだかを確認する」ことを徹底しつつ、原因調査（Cloudflareの実行ログ確認等）を行う
- [ ] **連絡帳（198〜202番。2026-09-01）の自動作成を運用しながら継続確認する**: 会社名・担当者名の分離、自社アドレス・FAXゲートウェイの誤登録、修正タイミングのズレによる連絡先1件（セコム久原様）の誤登録は、いずれも実機報告を受けて特定・修正済み（**依頼元の回答は「OKですがしばらく様子を見ます」**。202番）。今後も「連絡帳を自動作成」を実行するたびに、②検索・行クリックでの編集・削除、③メールアイコンからCC付きの新規メール作成画面が開くか、④iPhoneで電話アイコンをタップして発信できるか（**2026-09-16時点では電話番号が1件も登録されておらず、アイコン自体が出ない**。番号を手で入れてからでないと確認できない）、⑤owner（`koizumi`）・備品出庫限定ロール（`staff`）に連絡帳が一切見えないこと、⑥新しく作られた連絡先の会社名・担当者名・主担当者が実態と合っているか、を確認してもらう。**連絡帳のデータ不具合を修正した際は、既存の連絡先を直接補正するか削除して自動作成をやり直す必要がある**（タスク側だけ直しても、修正前に既に作られた連絡先には自動反映されない。202番で踏んだ落とし穴）
