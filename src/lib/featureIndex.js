// アプリ内の機能検索（2026-12-23。依頼「細かい機能がかなり増えたので、アプリ内機能の検索ができるように」）。
//
// ヘッダーの虫眼鏡（components/FeatureSearch.jsx）から開き、機能名を打つと下の一覧が絞り込まれる。
// 1項目 = 1つの機能。画面そのものだけでなく、画面の中のボタン・タブ（「掲示用PDF」「年度集計」など）も
// 載せ、どこにあるかを where に書く（選ぶとその画面へ移る）。
//
//   title     … 一覧に出す機能名
//   group     … どの業務の機能か（一覧で機能名の右に小さく出す）
//   where     … 画面のどこにあるか（画面を開くだけの項目は省略）
//   to        … 移動先のパス。月度などその日によって変わるものは関数にする
//   state     … 移動先へ渡す指示（openNew＝新規入力を開く、featureTab＝タブを切り替える 等。
//                受け取る側は useFeatureSearchState か location.state を見る）
//   keywords  … 機能名に含まれない言い方（別名・よく使う言葉）。ひらがな・カタカナは区別しない
//   staffOnly … 社員だけの機能（owner・備品出庫限定ロールには出さない。App.jsx の RequireStaff と揃える）
//
// 新しい画面やボタンを足したら、ここにも1行足すこと（足さないと検索で見つからないだけで、害は無い）。

import { defaultMeterMonth } from './meter'
import { todayJST } from './reports'

const meter = (sub = '') => () => `/meter/${defaultMeterMonth()}${sub}`

export const FEATURES = [
  // ---- タスク ----
  { title: 'タスク（カンバン）', group: 'タスク', to: '/', staffOnly: true, keywords: ['案件', 'メール', 'todo', 'やること', '依頼'] },
  { title: 'メールを今すぐ取得', group: 'タスク', to: '/', where: '右上のメニュー（≡）→「今すぐ取得」', staffOnly: true, keywords: ['受信', '取り込み', '更新'] },
  { title: 'アーカイブタスク', group: 'タスク', to: '/archive', staffOnly: true, keywords: ['完了', '過去のタスク', 'スパム'] },
  { title: 'タスク設定', group: 'タスク', to: '/settings', staffOnly: true, keywords: ['更新頻度', '時間帯', '担当者名', '判定ワード', '振り分けルール', '業務の背景'] },
  { title: '管理者通知（警告・エラーの通知先）', group: '設定', to: '/settings', where: 'タスク設定の「管理者通知」', staffOnly: true, keywords: ['プッシュ', 'アラート'] },
  { title: '「タスク」の仕組み', group: 'タスク', to: '/', where: '右上のメニュー（≡）→「「タスク」の仕組み」', staffOnly: true, keywords: ['構成図', 'システムについて'] },

  // ---- 日報 ----
  { title: '日報', group: '日報', to: '/reports', keywords: ['作業記録', '日誌', 'カレンダー'] },
  { title: '本日の日報', group: '日報', to: () => `/reports/${todayJST()}`, keywords: ['今日', 'きょう'] },
  { title: '作業記録の検索', group: '日報', to: '/reports', where: '日報の虫眼鏡ボタン', keywords: ['過去の作業'] },
  { title: '休館日の設定・解除', group: '日報', to: '/reports', where: '日報の「休館日」ボタン（日報の詳細では「休館日にする」）', staffOnly: true, keywords: ['休み', '休業日', '祝日'] },
  { title: '会議室予約表（PDF）', group: '日報', to: '/reports', where: '日報の「会議室予約表」ボタン', staffOnly: true, keywords: ['会議室', '予約'] },
  { title: '自主検査表を紙の様式でPDFに出力', group: '日報', to: '/reports', where: '日報の「自主検査」ボタン', staffOnly: true, keywords: ['点検', '印刷'] },
  { title: 'eWorks（勤怠管理）を開く', group: '日報', to: '/reports', where: '日報の「eWorksを開く」ボタン（新しいタブで開く）', keywords: ['勤怠', '出勤', '打刻', 'イーワークス'] },
  { title: '日報用作業定型文', group: '日報', to: '/reports/templates', staffOnly: true, keywords: ['定型文', 'テンプレート', 'マスタ'] },
  { title: '自主検査表（自主点検の記録）', group: '日報', to: '/reports/inspections', keywords: ['点検', '検査'] },

  // ---- 違反車両・残留塩素 ----
  { title: '違反車両', group: '違反車両', to: '/reports/parking', keywords: ['駐車', '無断駐車', 'ナンバー', '車'] },
  { title: '違反車両を記録（本日分）', group: '違反車両', to: '/reports/parking', state: { openNew: true }, staffOnly: true, keywords: ['駐車', '登録', '新規', '追加'] },
  { title: 'テナント別の違反履歴表（PDF）', group: '違反車両', to: '/reports/parking', where: '違反車両のテナント別ランキングの行をタップ', keywords: ['駐車', '印刷', '履歴'] },
  { title: '残留塩素等検査', group: '残留塩素', to: '/reports/chlorine', keywords: ['水質', '塩素', 'グラフ'] },
  { title: '残留塩素の測定を記録', group: '残留塩素', to: '/reports/chlorine', state: { openNew: true }, staffOnly: true, keywords: ['水質', '塩素', '登録', '新規', '追加'] },
  { title: '残留塩素等検査実施記録表（PDF）', group: '残留塩素', to: '/reports/chlorine', where: '残留塩素の各年月の見出しのダウンロードボタン', keywords: ['水質', '塩素', '印刷'] },
  { title: 'BKB塩素注入レベル', group: '残留塩素', to: '/reports/chlorine', where: '残留塩素の推移グラフの「BKB塩素注入レベル」ボタン', staffOnly: true, keywords: ['塩素', '注入'] },

  // ---- ビルメン ----
  { title: 'ビルメンテナンス管理（メンテナンス予定）', group: 'ビルメン', to: '/bilmen', keywords: ['ビルメン', '点検予定', '保守', '業者'] },
  { title: '予定の自動作成', group: 'ビルメン', to: '/bilmen', where: 'ビルメンの「予定の自動作成」ボタン', staffOnly: true, keywords: ['ビルメン', '作成'] },
  { title: '予定を追加', group: 'ビルメン', to: '/bilmen', where: 'ビルメンの［＋］ボタン', staffOnly: true, keywords: ['ビルメン', '新規', '登録'] },
  { title: '1階掲示用の日程表（PDF）', group: 'ビルメン', to: '/bilmen', where: 'ビルメンの「日程表」ボタン（表型・カレンダー型を選択）', keywords: ['ビルメン', '掲示', '印刷', 'カレンダー'] },
  { title: '連絡票（PDF）', group: 'ビルメン', to: '/bilmen', where: 'ビルメンの「連絡票」ボタン', keywords: ['ビルメン', 'テナント', 'お知らせ', '休館日のお知らせ'] },
  { title: 'テナントへ報知（連絡票のメール）', group: 'ビルメン', to: '/bilmen', where: 'ビルメンの「報知」ボタン', staffOnly: true, keywords: ['ビルメン', '案内メール', '通知', '送付'] },
  { title: 'Google カレンダーへ反映', group: 'ビルメン', to: '/bilmen', where: 'ビルメンの「カレンダー」ボタン', staffOnly: true, keywords: ['ビルメン', '栄和共通', '予定'] },
  { title: '連絡票の注釈と変更表記', group: 'ビルメン', to: '/bilmen', where: 'ビルメンの「注釈と変更表記」ボタン', staffOnly: true, keywords: ['ビルメン', '備考'] },
  { title: 'ビルメン作業マスタ', group: 'ビルメン', to: '/bilmen/masters', keywords: ['ビルメン', '作業', 'マスタ', '業者'] },

  // ---- 備品 ----
  { title: '備品（在庫一覧）', group: '備品', to: '/equipment', keywords: ['在庫', '消耗品', '蛍光灯', '入出庫'] },
  { title: '備品を出庫', group: '備品', to: '/equipment', state: { equipmentMode: 'out' }, keywords: ['在庫', '払い出し', '持ち出し', 'テナント設置', '署名'] },
  { title: '備品を入庫', group: '備品', to: '/equipment', state: { equipmentMode: 'in' }, staffOnly: true, keywords: ['在庫', '仕入れ', '補充'] },
  { title: '備品の入出庫・在庫グラフ', group: '備品', to: '/equipment', state: { equipmentView: 'chart' }, where: '備品の並べ順「グラフ」。各備品の履歴画面の上にも大きなグラフ', keywords: ['グラフ', '在庫推移', '入庫', '出庫', '推移', '棒グラフ', '折れ線'] },
  { title: '修理伝票（PDF）', group: '備品', to: '/equipment', where: '備品の「年月順」表示で、各月の修理伝票ボタン', staffOnly: true, keywords: ['備品', '伝票', 'テナント設置'] },
  { title: '備品マスタ', group: '備品', to: '/equipment/items', staffOnly: true, keywords: ['備品', '品目', '在庫', 'マスタ'] },
  { title: 'テナントマスタ', group: '備品', to: '/equipment/tenants', staffOnly: true, keywords: ['テナント', '入居者', '部屋番号', 'マスタ', '退去'] },
  { title: 'テナント一覧表（PDF・Excel）', group: 'テナントマスタ', to: '/equipment/tenants', where: 'テナントマスタの「テナント一覧表（PDF）」「（Excel）」ボタン', staffOnly: true, keywords: ['テナント', '印刷'] },
  { title: '緊急連絡先一覧表（PDF・Excel）', group: 'テナントマスタ', to: '/equipment/tenants', where: 'テナントマスタの「緊急連絡先一覧表（PDF）」「（Excel）」ボタン', staffOnly: true, keywords: ['テナント', '連絡先', '警備', '印刷'] },
  { title: '安全なリンクで共有', group: 'テナントマスタ', to: '/equipment/tenants', where: '一覧表のPDFのプレビューの上の「安全なリンクで共有」', staffOnly: true, keywords: ['共有', 'パスコード', '期限付き', '送付'] },
  { title: '共有リンクの一覧', group: 'テナントマスタ', to: '/equipment/tenants', where: '右上のメニュー（≡）→「共有リンクの一覧」', staffOnly: true, keywords: ['共有', '停止', '記録'] },

  // ---- 検針 ----
  { title: '検針（一覧・値の入力）', group: '検針', to: meter(), staffOnly: true, keywords: ['メータ', 'メーター', '電気', '指針', '読み上げ'] },
  { title: '検針写真の取込', group: '検針', to: meter('/photos'), staffOnly: true, keywords: ['メータ', '写真', '撮影', 'ドラッグ'] },
  { title: '検針の写真一覧（PDF）', group: '検針', to: meter(), where: '検針の一覧の「写真一覧PDF」ボタン', staffOnly: true, keywords: ['メータ', '写真', '印刷'] },
  { title: '空調データの取込', group: '検針', to: meter('/aircon'), staffOnly: true, keywords: ['空調', 'エアコン', '集中コントローラ', 'csv'] },
  { title: '検針の出力と報告', group: '検針', to: meter('/report'), staffOnly: true, keywords: ['検針データ', '修理データ', 'xlsx', 'excel', '提出', 'filemaker'] },
  { title: '検針データ・修理データ（Excel）', group: '検針', to: meter('/report'), where: '出力と報告の画面', staffOnly: true, keywords: ['xlsx', '提出'] },
  { title: '検針の提出メール', group: '検針', to: meter('/report'), where: '出力と報告の「提出メール」', staffOnly: true, keywords: ['gmail', '下書き', '報告'] },
  { title: 'ガス・水道の検針', group: '検針', to: meter('/gas'), staffOnly: true, keywords: ['ガス', '水道'] },
  { title: 'お渡し票（メータ検針報告書のPDF）', group: '検針', to: meter('/gas'), where: 'ガス・水道の画面', staffOnly: true, keywords: ['ガス', '水道', 'テナント様用', '控'] },
  { title: 'ガス検針票の送付メール', group: '検針', to: meter('/gas'), where: 'ガス・水道の画面', staffOnly: true, keywords: ['ガス', 'スキャン', '下書き'] },
  { title: '検針マスタ（テナント）', group: '検針マスタ', to: '/meter/masters', state: { featureTab: 'tenants' }, staffOnly: true, keywords: ['メータ', 'テナント'] },
  { title: '検針マスタ（メータ）', group: '検針マスタ', to: '/meter/masters', state: { featureTab: 'meters' }, staffOnly: true, keywords: ['メーター', '計器'] },
  { title: '検針マスタ（空調機）', group: '検針マスタ', to: '/meter/masters', state: { featureTab: 'ac' }, staffOnly: true, keywords: ['空調', 'エアコン', '室内機'] },
  { title: '検針マスタ（定数）', group: '検針マスタ', to: '/meter/masters', state: { featureTab: 'constants' }, staffOnly: true, keywords: ['総面積', '外調', '係数'] },
  { title: '検針マスタの変更履歴', group: '検針マスタ', to: '/meter/masters', state: { featureTab: 'history' }, staffOnly: true, keywords: ['履歴', '変更者'] },
  { title: 'FileMaker の取込・照合', group: '検針マスタ', to: '/meter/masters', state: { featureTab: 'import' }, staffOnly: true, keywords: ['filemaker', 'csv', '突き合わせ', '移行'] },

  // ---- 廃棄物・古紙回収 ----
  { title: '廃棄物実測値（入力）', group: '廃棄物', to: '/waste', state: { featureTab: 'month' }, keywords: ['ごみ', 'ゴミ', '実測', '重量'] },
  { title: '廃棄物の年度集計（前年比較）', group: '廃棄物', to: '/waste', state: { featureTab: 'year' }, keywords: ['ごみ', 'ゴミ', 'グラフ', '前年比'] },
  { title: '廃棄物の過去推移', group: '廃棄物', to: '/waste', state: { featureTab: 'history' }, keywords: ['ごみ', 'ゴミ', 'グラフ', '推移'] },
  { title: '廃棄物の手書き集計表を読み取る', group: '廃棄物', to: '/waste', state: { featureTab: 'month' }, where: '廃棄物の入力タブの「手書きの集計表を読み取って登録する」ボタン', staffOnly: true, keywords: ['ごみ', '写真', 'ai', '読み取り', 'csv'] },
  { title: '廃棄物の Excel アップロード', group: '廃棄物', to: '/waste', state: { featureTab: 'month' }, where: '廃棄物の入力タブの「Excelアップロード」', staffOnly: true, keywords: ['ごみ', '取込', 'xlsx'] },
  { title: '廃棄物の記入用シート（PDF）', group: '廃棄物', to: '/waste', state: { featureTab: 'month' }, where: '廃棄物の入力タブのPDFボタン', keywords: ['ごみ', '空欄', '印刷', '用紙'] },
  { title: '廃棄物のこの月を削除', group: '廃棄物', to: '/waste', state: { featureTab: 'month' }, where: '廃棄物の入力タブの「この月を削除」', staffOnly: true, keywords: ['ごみ', 'やり直し', '取り違え'] },
  { title: '古紙回収（入力）', group: '古紙回収', to: '/paper', state: { featureTab: 'input' }, keywords: ['古紙', '段ボール', 'シュレッダ', '雑誌', 'リサイクル'] },
  { title: '古紙回収の年度集計（前年比較）', group: '古紙回収', to: '/paper', state: { featureTab: 'year' }, keywords: ['古紙', 'グラフ', '前年比'] },
  { title: '古紙回収の過去推移', group: '古紙回収', to: '/paper', state: { featureTab: 'history' }, keywords: ['古紙', 'グラフ', '推移'] },

  // ---- その他機能 ----
  { title: '雛形ファイル', group: 'その他', to: '/documents', staffOnly: true, keywords: ['テンプレート', '書式', 'ひな形', 'ダウンロード'] },
  { title: '連絡帳', group: 'その他', to: '/contacts', staffOnly: true, keywords: ['電話帳', '連絡先', '業者', '電話番号'] },
  { title: '連絡帳を自動作成', group: '連絡帳', to: '/contacts', where: '連絡帳の「連絡帳を自動作成」ボタン', staffOnly: true, keywords: ['連絡先', 'メールから'] },
  { title: '業務マニュアル', group: 'その他', to: '/manuals', staffOnly: true, keywords: ['手順', '手引き', 'マニュアル', '対応'] },
  { title: '業務マニュアルに項目を追加', group: 'その他', to: '/manuals', where: '業務マニュアルの表の右上の「＋」（添付ファイルはドラッグ＆ドロップでも可）', staffOnly: true, keywords: ['マニュアル', '新規', '添付'] },
  { title: 'メール送付管理（メール作成）', group: 'メール送付管理', to: '/tenant-mail?tab=compose', staffOnly: true, keywords: ['テナントへのメール', '一斉メール', 'bcc', '案内'] },
  { title: 'メールの雛型', group: 'メール送付管理', to: '/tenant-mail?tab=templates', staffOnly: true, keywords: ['テンプレート', '件名', '本文', '文面'] },
  { title: 'メールの宛先・返信先', group: 'メール送付管理', to: '/tenant-mail?tab=recipients', staffOnly: true, keywords: ['テナントの宛先', 'メールアドレス', '返信先'] },
  { title: 'ガス検針票の送付メールの文面', group: 'メール送付管理', to: '/tenant-mail?tab=templates&edit=meter-gas', staffOnly: true, keywords: ['ガス', '雛型', '件名', '本文'] },
  { title: '落とし物・忘れ物', group: 'その他', to: '/lost-items', staffOnly: true, keywords: ['拾得物', '遺失物', '忘れ物'] },
  { title: '落とし物を登録', group: '落とし物・忘れ物', to: '/lost-items', state: { openNew: true }, staffOnly: true, keywords: ['拾得物', '忘れ物', '新規', '追加'] },
  { title: '落とし物の掲示用PDF', group: '落とし物・忘れ物', to: '/lost-items', where: '落とし物・忘れ物の「掲示用PDF」ボタン', staffOnly: true, keywords: ['拾得物', '忘れ物', '一覧', '掲示', '印刷'] },
  { title: '落とし物の貼り紙（PDF）', group: '落とし物・忘れ物', to: '/lost-items', where: '各落とし物を開いて「貼り紙のPDF」', staffOnly: true, keywords: ['拾得物', '忘れ物', 'お知らせ', '印刷'] },
  { title: '落とし物をテナントへメール', group: '落とし物・忘れ物', to: '/lost-items', where: '各落とし物を開いて「テナントへメール」', staffOnly: true, keywords: ['拾得物', '忘れ物', 'お知らせ'] },

  // ---- 管理 ----
  { title: '処理ログ', group: '管理', to: '/logs', staffOnly: true, keywords: ['ログ', 'エラー', '警告', '履歴', '操作ログ'] },
  { title: '従量課金事項', group: '管理', to: '/usage', staffOnly: true, keywords: ['料金', '費用', 'api', 'ai', '利用状況', 'ストレージ', '上限', 'claude'] },
  { title: 'リマインダー', group: '管理', to: '/reminders', staffOnly: true, keywords: ['期限', '更新期限', '通知', '契約'] },
  { title: 'ダッシュボード', group: '管理', to: '/portal', keywords: ['ポータル', 'トップ', 'ホーム'] },
]

// 日本語入力の変換前（ひらがな）でも絞り込めるよう、機能名に出てくる言葉の読み。
// 機能名・業務名・別名の中のこれらの言葉を読みに置き換えたものも検索の対象にする（長い言葉から置き換える）。
// 機能名に新しい漢字の言葉を使ったら、ここにも読みを足すと変換前から見つかるようになる
const READINGS = {
  タスク: 'たすく', 勤怠: 'きんたい', 打刻: 'だこく', 出勤: 'しゅっきん', 日報: 'にっぽう', 違反車両: 'いはんしゃりょう', 違反: 'いはん', 車両: 'しゃりょう',
  残留塩素: 'ざんりゅうえんそ', 塩素: 'えんそ', 備品: 'びひん', 検針: 'けんしん', 廃棄物: 'はいきぶつ',
  古紙回収: 'こしかいしゅう', 古紙: 'こし', 落とし物: 'おとしもの', 忘れ物: 'わすれもの', 拾得物: 'しゅうとくぶつ',
  連絡帳: 'れんらくちょう', 業務: 'ぎょうむ', 雛形: 'ひながた', 雛型: 'ひながた', 処理: 'しょり',
  従量課金: 'じゅうりょうかきん', 事項: 'じこう', 設定: 'せってい', 休館日: 'きゅうかんび', 会議室: 'かいぎしつ',
  予約表: 'よやくひょう', 自主検査表: 'じしゅけんさひょう', 自主検査: 'じしゅけんさ', 自主点検: 'じしゅてんけん',
  検査: 'けんさ', 定型文: 'ていけいぶん', 掲示用: 'けいじよう', 掲示: 'けいじ', 貼り紙: 'はりがみ',
  出庫: 'しゅっこ', 入庫: 'にゅうこ', 修理伝票: 'しゅうりでんぴょう', 伝票: 'でんぴょう', 年度集計: 'ねんどしゅうけい',
  前年比較: 'ぜんねんひかく', 過去推移: 'かこすいい', 入力: 'にゅうりょく', 写真: 'しゃしん', 取込: 'とりこみ',
  空調機: 'くうちょうき', 空調: 'くうちょう', 出力: 'しゅつりょく', 報告: 'ほうこく', 提出: 'ていしゅつ',
  水道: 'すいどう', お渡し票: 'おわたしひょう', 送付: 'そうふ', 文面: 'ぶんめん', 宛先: 'あてさき',
  返信先: 'へんしんさき', 作成: 'さくせい', 登録: 'とうろく', 管理: 'かんり', 予定: 'よてい', 自動: 'じどう',
  追加: 'ついか', 日程表: 'にっていひょう', 連絡票: 'れんらくひょう', 報知: 'ほうち', 反映: 'はんえい',
  注釈: 'ちゅうしゃく', 変更表記: 'へんこうひょうき', 作業: 'さぎょう', 在庫一覧: 'ざいこいちらん', 在庫: 'ざいこ',
  一覧表: 'いちらんひょう', 一覧: 'いちらん', 緊急連絡先: 'きんきゅうれんらくさき', 安全: 'あんぜん', 共有: 'きょうゆう',
  定数: 'ていすう', 変更履歴: 'へんこうりれき', 履歴: 'りれき', 取込・照合: 'とりこみしょうごう', 照合: 'しょうごう',
  手書き: 'てがき', 集計表: 'しゅうけいひょう', 読み取る: 'よみとる', 記入用: 'きにゅうよう', 削除: 'さくじょ',
  本日: 'ほんじつ', 測定: 'そくてい', 記録: 'きろく', 注入: 'ちゅうにゅう', 取得: 'しゅとく', 仕組み: 'しくみ',
  管理者通知: 'かんりしゃつうち', 通知: 'つうち', 警告: 'けいこく', 検索: 'けんさく', 実測値: 'じっそくち',
  値: 'あたい', 解除: 'かいじょ', 紙の様式: 'かみのようしき', 実施記録表: 'じっしきろくひょう', 別: 'べつ',
  メンテナンス: 'めんてなんす', 送付管理: 'そうふかんり', 今すぐ: 'いますぐ', 外調: 'がいちょう', 電気: 'でんき',
  集計: 'しゅうけい', 年度: 'ねんど', 確認: 'かくにん',
}
const READING_WORDS = Object.keys(READINGS).sort((a, b) => b.length - a.length)

function withReadings(text) {
  let out = text
  for (const w of READING_WORDS) if (out.includes(w)) out = out.split(w).join(READINGS[w])
  return out
}

// 比べるための正規化: 全角・半角（NFKC）、大文字・小文字、カタカナ・ひらがな、長音・中黒・空白の有無を同じに見る
export function normalizeForSearch(text) {
  return String(text ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[\s・･()（）「」『』［］[\]、,。.:：/／-]/g, '')
}

// 使える機能（権限で絞る）。表示用の順番はこの配列の並び
export function visibleFeatures(isLimited) {
  return FEATURES.filter((f) => !(isLimited && f.staffOnly))
}

// query を空白で区切った語がすべて（機能名・業務名・別名・場所のどこかに）含まれるものを返す。
// 機能名の先頭に当たるもの → 機能名に含むもの → 別名などに含むもの の順に並べる
export function searchFeatures(features, query) {
  const terms = String(query ?? '')
    .split(/[\s　]+/)
    .map(normalizeForSearch)
    .filter(Boolean)
  if (terms.length === 0) return features
  const scored = []
  features.forEach((f, index) => {
    const titles = [normalizeForSearch(f.title), normalizeForSearch(withReadings(f.title))]
    const restText = [f.group, f.where, ...(f.keywords ?? [])].join(' ')
    const rest = normalizeForSearch(restText) + '|' + normalizeForSearch(withReadings(restText))
    let score = 0
    for (const t of terms) {
      if (titles.some((x) => x.startsWith(t))) score += 3
      else if (titles.some((x) => x.includes(t))) score += 2
      else if (rest.includes(t)) score += 1
      else return
    }
    scored.push({ f, score, index })
  })
  scored.sort((a, b) => b.score - a.score || a.index - b.index)
  return scored.map((s) => s.f)
}

export function featurePath(feature) {
  return typeof feature.to === 'function' ? feature.to() : feature.to
}
