-- タスク管理システム DBスキーマ
-- Supabase SQL Editor で実行してください
--
-- 【新しいテーブルを作るときの決まり（2026-10-21〜）】
-- Supabase は 2026-10-30 から、public に新しく作ったテーブルへ API の権限を自動では付けなくなった。
-- このアプリは Worker が service_role だけで読み書きする（画面から Supabase へ直接はつながない）ので、
-- テーブルを作るたびに次の3行をセットで書く（anon/authenticated には権限を付けない）:
--   grant select, insert, update, delete on <テーブル> to service_role;
--   alter table <テーブル> enable row level security;
--   revoke all on <テーブル> from anon, authenticated;
-- 付け忘れると Worker の読み書きが permission denied になる。このファイルの末尾でも全テーブルにまとめて付けている

create extension if not exists pgcrypto;

-- tasks.task_no（人が扱いやすい短い連番）の採番用。テーブル定義より先に作る必要がある。
create sequence if not exists tasks_task_no_seq;

-- tasks: メインのタスク情報
create table if not exists tasks (
  id               uuid primary key default gen_random_uuid(),
  -- 人がタスクを口頭・文面で特定しやすくするための短い連番（画面上は「T-123」と表示）。
  -- 主キーのUUIDは長く会話や依頼文で扱いにくいため別途持たせる（2026-07-29）。
  task_no          bigint not null unique default nextval('tasks_task_no_seq'),
  -- 一意性はスレッドではなくメッセージ（元メール）単位。FAXは同一件名・同一送信元で
  -- Gmailが複数を1スレッドに束ねるため、gmail_thread_id を unique にすると2通目以降の
  -- FAXが取り込めない（insertが弾かれる）。gmail_message_id は全チャネルで一意なので、
  -- 真の重複（同一メールから複数タスク）は防ぎつつ1スレッド複数FAXを許容できる（2026-07-24）。
  gmail_thread_id  text not null,
  gmail_message_id text not null unique,
  title            text not null,
  assignee         text not null,
  status           text not null default '未処理'
                   check (status in ('未処理', '返信済み', '対応中', '完了')),
  due_date         date,
  sender           text not null,
  subject          text not null,
  body_preview     text,
  classification_note text,        -- Claude が付けた判定理由（振り分けルール調整の参考用）
  sender_display   text,           -- 送信元の会社名・氏名（Claude が件名/本文から抽出）
  contact          text,           -- 先方担当者の宛名（会社・氏名＋様。返信メール冒頭に使う。Claude 抽出 or sender_display+様）
  contact_company  text,           -- contactを構造化: 先方（顧客）の会社名・組織名のみ。連絡帳の自動作成に使う（2026-09-01追加）
  contact_person   text,           -- contactを構造化: 先方（顧客）の担当者の氏名のみ（2026-09-01追加）
  sender_email     text,           -- 返信先アドレス（フォーム経由は本文記載のアドレスを優先）
  sender_cc        text,           -- 受信メールのCcに入っていた先方アドレス（自社アドレスは除く。カンマ区切り。
                                    -- 連絡帳の自動作成でメールCC欄の初期値に使う。2026-08-31追加）
  -- スパム（迷惑メール・営業FAX等）と人が判定した目印。カードの「スパム」ボタンで
  -- true にすると同時に完了＋アーカイブへ移る。アーカイブ画面で解除・復帰できる（2026-07-30）。
  is_spam          boolean not null default false,
  -- FAXの詳細画面上部に「このFAXを"当社業務"／"スパム"と判定しました。実際はどちらですか？」を
  -- 表示し、人に業務／スパムを選んでもらうための列（2026-09-08追加）。ai_is_business_verdict は
  -- Claude の生の判定（is_business_task）を FAX に限り保存したもの（読み取り失敗時は判定自体が
  -- 信頼できないため null のまま＝バナーを出さない）。human_is_business_verdict・human_verdict_at は
  -- 人が選んだ結果と回答日時で、この2つと ai_is_business_verdict を突き合わせることでAIの判定精度を
  -- 集計できる（一致率の算出に使う。まだ回答が無いタスクは human_verdict_at が null のままバナーを出し続ける）。
  ai_is_business_verdict    boolean,
  human_is_business_verdict boolean,
  human_verdict_at          timestamptz,
  remarks          text,           -- 留意事項（担当者が詳細画面で自由入力するメモ）
  last_reply_message_id text,       -- 最後に取り込んだ返信メールの Gmail message id（返信検知の冪等化・返信済みへの再返信で本文を上書きするため）
  source           text not null default 'email',  -- 取得元: 'email'（Gmail） / 'calendar'（Googleカレンダー） / 'manual'（手動登録）
  channel          text,           -- カード/詳細画面のアイコン表示用の経路種別: 'email'/'form'/'fax'/'calendar'/'manual'。
                                    -- source='email' の内訳（通常メール/問い合わせフォーム/FAX転送）を区別するために追加。
                                    -- source の値（返信検知等のロジックで使用）とは独立。null の既存タスクは source から表示用に補完する
  completed_at     timestamptz,    -- ステータスが「完了」になった日時（アーカイブ移行の起点。完了以外に戻すと null に戻す）
  archived_at      timestamptz,    -- アーカイブに移行した日時（NULL でない = アーカイブ済み。カンバンから除外しアーカイブ画面で参照）
  received_at      timestamptz not null,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

-- 既存テーブルへの後方互換の追加（Phase 2 で導入）
alter table tasks add column if not exists classification_note text;
alter table tasks add column if not exists sender_display text;
alter table tasks add column if not exists contact text;
alter table tasks add column if not exists contact_company text;
alter table tasks add column if not exists contact_person text;
alter table tasks add column if not exists sender_email text;
alter table tasks add column if not exists sender_cc text;
alter table tasks add column if not exists remarks text;
alter table tasks add column if not exists last_reply_message_id text;
alter table tasks add column if not exists source text not null default 'email';
alter table tasks add column if not exists channel text;
alter table tasks add column if not exists completed_at timestamptz;
alter table tasks add column if not exists archived_at timestamptz;
alter table tasks add column if not exists is_spam boolean not null default false;
alter table tasks add column if not exists ai_is_business_verdict boolean;
alter table tasks add column if not exists human_is_business_verdict boolean;
alter table tasks add column if not exists human_verdict_at timestamptz;

create index if not exists idx_tasks_archived_at on tasks (archived_at);
-- スパムだけを絞り込む用途（アーカイブ画面）。true の行だけの部分インデックス
create index if not exists idx_tasks_is_spam on tasks (is_spam) where is_spam;
-- FAXのAI判定精度の集計用（未回答バナーの対象抽出・一致率の算出）。FAX以外は対象外なので部分インデックス
create index if not exists idx_tasks_fax_verdict on tasks (ai_is_business_verdict, human_is_business_verdict)
  where channel = 'fax' and ai_is_business_verdict is not null;

create index if not exists idx_tasks_status on tasks (status);
create index if not exists idx_tasks_assignee on tasks (assignee);

-- settings: システム設定
create table if not exists settings (
  key   text primary key,
  value text
);

insert into settings (key, value) values
  ('fetch_interval_minutes', '30'),
  ('active_hours_start', '8'),      -- 稼働開始時刻（JST・時）
  ('active_hours_end', '18'),       -- 稼働終了時刻（JST・時、この時刻以降は停止）
  ('assignees', '["橋口","西川","岡田"]'),
  ('business_keywords', ''),
  ('org_context', ''),
  ('shared_gmail', 'eiwa.public@gmail.com'),
  ('company_domains', 'eiwa-up.jp'),  -- 自社ドメイン（カンマ区切り）。このドメイン発のメールは「自社からの返信」とみなす
  ('calendar_name', '栄和共通'),      -- 取得対象の Google カレンダー名 または カレンダーID（@を含む場合はID直接指定）
  ('archive_after_days', '30'),  -- 「完了」からこの日数を超えたタスクをアーカイブに移行（0 で無効）
  ('api_credit_alert', ''),      -- クレジット不足アラート（pipeline が設定/解除）
  -- last_fetch_at と last_run_at は役割が違うので混同しないこと（2026-09-04）。
  --   last_fetch_at … 取得クエリの窓（after:）。取得処理が最後まで完走したときだけ前進する
  --   last_run_at   … 更新間隔ゲート専用。Claude を呼ぶ前に必ず記録するため、
  --                    実行が途中で落ちても次の cron 刻みは間隔ゲートで止まる
  --                    （9/3の課金事故の再発防止。docs/ai-cost-and-alternatives.md 9章）
  ('last_fetch_at', null),
  ('last_run_at', null),
  ('fetch_stall_alert_on', ''),  -- 取得窓の凍結を通知した日（JST・YYYY-MM-DD）。1日1回に絞るため
  -- Cloudflare Workers の「1回の呼び出しあたりの外部リクエスト数」上限（2026-09-04）。
  -- 無料プラン50・Workers Paid 1000。この値を超えないよう、pipeline が重い処理
  -- （メール処理・返信検知・カレンダー）を打ち切って次の巡回へ回す。
  -- プランを上げたときはここを増やす（画面からは変更しない運用向けのキー）。
  ('subrequest_limit', '50'),
  ('reply_check_cursor', '0'),   -- 返信検知の背景スイープをどこまで見たか（task_no。一周したら0に戻る）
  ('reply_scan_days', '3'),      -- 「直近に動きのあったスレッド」を探すGmail検索の日数（返信検知の対象を絞る）
  ('subrequest_warn_on', ''),    -- サブリクエストが上限の8割に達したと通知した日（JST・YYYY-MM-DD）。1日1回に絞るため
  ('cleanup_done_on', ''),       -- 古いログ・判定記録の掃除を実行した日（JST・YYYY-MM-DD）。1日1回に絞るため
  ('calendar_id_cache', ''),     -- カレンダー名→IDの解決結果のキャッシュ（{"name":..,"id":..}）。calendarListの呼び出しを省くため
  -- AI提供元（2026-09-05）。'anthropic'（既定）/ 将来 'gemini'。未実装・未知の値は
  -- 既定へフォールバックするので、設定ミスでAI処理が止まることはない。
  -- docs/ai-cost-and-alternatives.md 11章
  ('ai_provider', 'anthropic')
on conflict (key) do nothing;

-- api_usage: Claude API の月次利用量（推定コスト表示用）
-- fax_* 列（2026-07-18 add_fax_usage_breakdown）: FAX分類（添付PDF/画像の読取を伴う）は
-- メール分類より入出力トークンが多く、将来的にFAXのみ上位モデル（Sonnet等）を使う場合に
-- 単価を分けて試算できるよう、メール/フォームとFAXの利用量を分けて集計する。
-- parking_calls（2026-08-05 add_parking_usage_breakdown）: 違反車両写真のAI読み取り
-- （recognizeVehicle）呼び出し件数。同じ考え方でメール/FAXとは別の内訳として集計する。
-- waste_calls（2026-09-03 add_waste_tracking）: 廃棄物実測集計表のスキャン読み取り
-- （recognizeWasteSheet）呼び出し件数。同じ考え方で内訳として集計する。
create table if not exists api_usage (
  month             text primary key,          -- 'YYYY-MM'（JST基準）
  input_tokens      bigint not null default 0,
  output_tokens     bigint not null default 0,
  calls             integer not null default 0,
  fax_calls         integer not null default 0,
  fax_input_tokens  bigint not null default 0,
  fax_output_tokens bigint not null default 0,
  parking_calls     integer not null default 0,
  waste_calls       integer not null default 0,
  -- 加算した時点の単価で確定させた金額（USD）。2026-09-05 add_cost_usd_to_api_usage。
  -- 画面はこの値を使い、持っていない古い行だけトークン数から試算する（src/lib/pricing.js の rowCostUSD）
  cost_usd          numeric not null default 0,
  updated_at        timestamptz not null default now()
);

-- 月次利用量を原子的に加算するヘルパー（service role から rpc で呼ぶ）
create or replace function add_api_usage(
  p_month text,
  p_input bigint,
  p_output bigint,
  p_calls integer,
  p_fax_calls integer default 0,
  p_fax_input bigint default 0,
  p_fax_output bigint default 0,
  p_parking_calls integer default 0,
  p_waste_calls integer default 0,
  p_cost numeric default 0   -- 加算時に確定させた金額（USD）。2026-09-05 add_cost_usd_to_api_usage
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into api_usage(month, input_tokens, output_tokens, calls, fax_calls, fax_input_tokens, fax_output_tokens, parking_calls, waste_calls, cost_usd, updated_at)
  values (p_month, p_input, p_output, p_calls, p_fax_calls, p_fax_input, p_fax_output, p_parking_calls, p_waste_calls, p_cost, now())
  on conflict (month) do update set
    input_tokens      = api_usage.input_tokens      + excluded.input_tokens,
    output_tokens     = api_usage.output_tokens     + excluded.output_tokens,
    calls             = api_usage.calls             + excluded.calls,
    fax_calls         = api_usage.fax_calls         + excluded.fax_calls,
    fax_input_tokens  = api_usage.fax_input_tokens  + excluded.fax_input_tokens,
    fax_output_tokens = api_usage.fax_output_tokens + excluded.fax_output_tokens,
    parking_calls     = api_usage.parking_calls     + excluded.parking_calls,
    cost_usd          = api_usage.cost_usd          + excluded.cost_usd,
    waste_calls       = api_usage.waste_calls       + excluded.waste_calls,
    updated_at        = now();
$$;

-- activity_logs: 操作ログ（メール取得の実行結果、タスクのステータス変更、DBバックアップ）
create table if not exists activity_logs (
  id         uuid primary key default gen_random_uuid(),
  log_type   text not null check (log_type in ('fetch', 'status_change', 'backup')),
  actor      text not null,          -- 実行者（担当者の表示名、または「システム（自動）」）
  message    text not null,          -- 画面表示用の内容
  detail     jsonb,                  -- 取得サマリー等の生データ
  created_at timestamptz not null default now()
);

-- log_type に 'backup' を追加（マイグレーション allow_backup_activity_log_type 適用済み。2026-08-27）
alter table activity_logs drop constraint if exists activity_logs_log_type_check;
alter table activity_logs add constraint activity_logs_log_type_check check (log_type in ('fetch', 'status_change', 'backup', 'error'));

-- log_type に 'error' を追加（マイグレーション allow_error_activity_log_type 適用済み。2026-09-04）
-- 違反車両・廃棄物のAI読み取りの利用量記録が失敗しても画面から気づけなかったため。

-- ステータス（level: I=情報 / W=警告 / E=エラー）と管理者通知の送信済み日時（notified_at）、
-- 種目 'system' を追加（2026-11-25。/mnt/project-files/logs/add_activity_log_level.sql を SQL Editor で実行）。
-- 旧 'error' 種目は level='E' で表すようにし、既存行は fetch / system へ移した（'error' は互換のため許可のまま）。
alter table activity_logs add column if not exists level text not null default 'I';
alter table activity_logs add column if not exists notified_at timestamptz;
alter table activity_logs drop constraint if exists activity_logs_level_check;
alter table activity_logs add constraint activity_logs_level_check check (level in ('I', 'W', 'E'));
alter table activity_logs drop constraint if exists activity_logs_log_type_check;
alter table activity_logs add constraint activity_logs_log_type_check check (log_type in ('fetch', 'status_change', 'backup', 'system', 'error'));
create or replace function activity_logs_default_level() returns trigger language plpgsql set search_path = public as $$
begin
  if new.log_type = 'error' then new.level := 'E'; end if;
  return new;
end;
$$;
drop trigger if exists activity_logs_default_level on activity_logs;
create trigger activity_logs_default_level before insert on activity_logs for each row execute function activity_logs_default_level();
create index if not exists idx_activity_logs_alerts on activity_logs (created_at) where level <> 'I' and notified_at is null;

-- processed_messages: 業務外（スパム含む）と判定したメールの記録
-- （マイグレーション add_processed_messages 適用済み。2026-09-04）
-- タスクを作らないメールは tasks に gmail_message_id が残らないため、これが無いと
-- 巡回のたびに再取得・再分類され、添付PDF/画像を毎回 Claude へ再送信してしまう。
create table if not exists processed_messages (
  gmail_message_id text primary key,
  reason           text not null default 'non_business',
  subject          text,
  judged_at        timestamptz not null default now()
);
create index if not exists processed_messages_judged_at_idx on processed_messages (judged_at);
alter table processed_messages enable row level security;
revoke all on processed_messages from anon, authenticated;

-- api_usage_daily: 1日あたりのClaude利用量（マイグレーション add_api_usage_daily 適用済み。2026-09-04）
-- サーキットブレーカー（settings.daily_api_cost_limit_usd で指定した金額に達したらAI処理を停止）
-- の判定に使う。api_usage は月次集計のため日単位の判定ができず、別に持っている。
create table if not exists api_usage_daily (
  day           date primary key,
  input_tokens  bigint not null default 0,
  output_tokens bigint not null default 0,
  calls         integer not null default 0,
  -- 加算した時点の単価で確定させた金額（USD）。2026-09-05 add_cost_usd_to_api_usage。
  -- トークン数から都度計算する方式だと、AI提供元を切り替えた日・混在した日の金額が
  -- 出せない（提供元ごとに単価が1桁違う）。docs/ai-cost-and-alternatives.md 11-4
  cost_usd      numeric not null default 0,
  updated_at    timestamptz not null default now()
);
alter table api_usage_daily enable row level security;
revoke all on api_usage_daily from anon, authenticated;

-- 加算して加算後の値を返す（呼び出し側が1件ごとに上限到達を判定できるようにするため）
create or replace function add_api_usage_daily(
  p_day    date,
  p_input  bigint  default 0,
  p_output bigint  default 0,
  p_calls  integer default 0,
  p_cost   numeric default 0
)
returns api_usage_daily
language plpgsql
security definer
set search_path = public
as $$
declare
  result api_usage_daily;
begin
  insert into api_usage_daily(day, input_tokens, output_tokens, calls, cost_usd, updated_at)
  values (p_day, p_input, p_output, p_calls, p_cost, now())
  on conflict (day) do update set
    input_tokens  = api_usage_daily.input_tokens  + excluded.input_tokens,
    output_tokens = api_usage_daily.output_tokens + excluded.output_tokens,
    calls         = api_usage_daily.calls         + excluded.calls,
    cost_usd      = api_usage_daily.cost_usd      + excluded.cost_usd,
    updated_at    = now()
  returning * into result;
  return result;
end;
$$;
revoke all on function add_api_usage_daily(date, bigint, bigint, integer) from public, anon, authenticated;
grant execute on function add_api_usage_daily(date, bigint, bigint, integer) to service_role;

create index if not exists idx_activity_logs_created_at on activity_logs (created_at desc);

-- users: 認証用（カスタム認証。パスワードはbcryptハッシュ）
create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  username      text not null unique,
  password_hash text not null,
  display_name  text not null,
  -- JWT失効用のバージョン番号。ログイン時に発行するJWTへ tv として埋め込み、
  -- 以後のリクエストでこの値と突合する。パスワード変更・退職・トークン漏洩時に
  -- インクリメントすると、有効期限（30日）を待たずに当該ユーザーの全トークンを即時失効できる。
  token_version integer not null default 0,
  created_at    timestamptz default now()
);

alter table users add column if not exists token_version integer not null default 0;

-- push_subscriptions: Web Push通知の購読情報（ブラウザ/端末ごと）。
-- 新しいタスクが自動登録された際に、購読中の全端末へ通知を送るために使う
-- （worker/lib/push.js）。endpoint はブラウザのインストールごとに一意。
create table if not exists push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users(id) on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_push_subscriptions_user_id on push_subscriptions (user_id);

-- updated_at 自動更新
create or replace function set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_tasks_updated_at on tasks;
create trigger trg_tasks_updated_at
  before update on tasks
  for each row execute function set_updated_at();

-- Row Level Security
-- フロントエンドは Supabase を直接読み書きしない（anon key による匿名アクセスは全廃）。
-- tasks/settings/activity_logs/api_usage への読み書きはすべて Worker が
-- service role 経由・JWT 認証必須の /api/* を通して行う。
-- anon(publishable) キーは公開値であり、これに読み書き権限を与えると
-- 未認証の第三者が顧客データを読める／改ざんできてしまうため、
-- RLS は有効のままポリシーを一切持たせず、GRANT もすべて剥奪する。

alter table tasks enable row level security;
alter table settings enable row level security;
alter table users enable row level security;
-- 2026-10-21: users だけ anon/authenticated に権限が残っていた（RLS でポリシー無しのため実害なし）。ほかと揃えて外した
revoke all on users from anon, authenticated;
alter table api_usage enable row level security;
alter table activity_logs enable row level security;
alter table push_subscriptions enable row level security;

-- 過去に存在した匿名向けの緩いポリシーを削除（RLS 有効・ポリシー無し = anon は一切アクセス不可）
drop policy if exists "tasks_select_all" on tasks;
drop policy if exists "tasks_update_status" on tasks;
drop policy if exists "settings_select_all" on settings;
drop policy if exists "api_usage_select_all" on api_usage;
drop policy if exists "activity_logs_select_all" on activity_logs;
drop policy if exists "activity_logs_insert_all" on activity_logs;

revoke all on tasks              from anon, authenticated;
revoke all on settings           from anon, authenticated;
revoke all on api_usage          from anon, authenticated;
revoke all on activity_logs      from anon, authenticated;
revoke all on push_subscriptions from anon, authenticated;

revoke all on function add_api_usage(text, bigint, bigint, integer, integer, bigint, bigint, integer, integer) from public, anon, authenticated;
grant execute on function add_api_usage(text, bigint, bigint, integer, integer, bigint, bigint, integer, integer) to service_role;

-- users テーブルには anon 向けポリシーを一切作成しない（service role key のみが操作可能。従来どおり）

-- ============================================================
-- 日報機能（2026-08-04〜。Phase 1: 権限ロール + 日報ヘッダ/明細 + 定型文マスタ）
-- 詳細は docs/daily-report-plan.md を参照
-- ============================================================

-- 権限ロール。staff=従来どおり全機能 / owner=日報の閲覧のみ（書き込み不可） / admin=将来の分離用
-- 既存ユーザーは既定値 staff になるため、この追加による挙動の変化はない
alter table users add column if not exists role text not null default 'staff';
alter table users drop constraint if exists users_role_check;
alter table users add constraint users_role_check check (role in ('staff', 'owner', 'admin'));

-- 日報ヘッダ。1日1件（BKB＝備後町コイズミビルと小泉本社を1件にまとめる）
create table if not exists daily_reports (
  id          uuid primary key default gen_random_uuid(),
  report_date date not null unique,
  worker_am   text,
  worker_pm   text,
  work_start  time,
  work_end    time,
  created_by  uuid references users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists daily_reports_date_idx on daily_reports (report_date desc);

-- 作業記録の明細（現行の「特記事項」。時刻＋内容）
create table if not exists report_entries (
  id             uuid primary key default gen_random_uuid(),
  report_id      uuid not null references daily_reports(id) on delete cascade,
  entry_time     time,
  content        text not null default '',
  -- タスク管理から転記した場合の元タスク。タスクが消えても明細自体は残す
  source_task_id uuid references tasks(id) on delete set null,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists report_entries_report_idx on report_entries (report_id, sort_order, entry_time);

-- 定型文マスタ（ルーチン業務の文言。現行の「特記事項設定」に相当）
create table if not exists routine_templates (
  id         uuid primary key default gen_random_uuid(),
  label      text not null,
  sort_order integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists routine_templates_order_idx on routine_templates (is_active, sort_order);

drop trigger if exists daily_reports_set_updated_at on daily_reports;
create trigger daily_reports_set_updated_at before update on daily_reports
  for each row execute function set_updated_at();
drop trigger if exists report_entries_set_updated_at on report_entries;
create trigger report_entries_set_updated_at before update on report_entries
  for each row execute function set_updated_at();

-- 既存方針どおり anon/authenticated からは一切アクセス不可（service role のみ）
alter table daily_reports     enable row level security;
alter table report_entries    enable row level security;
alter table routine_templates enable row level security;
revoke all on daily_reports     from anon, authenticated;
revoke all on report_entries    from anon, authenticated;
revoke all on routine_templates from anon, authenticated;

-- 日報の写真（Phase 2。2026-08-04）。実体は Supabase Storage の非公開バケット
-- `report-photos` に置き、DB にはメタ情報のみ持つ。取得は必ず Worker(service role)経由。
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', false, 10485760,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create table if not exists report_photos (
  id          uuid primary key default gen_random_uuid(),
  report_id   uuid not null references daily_reports(id) on delete cascade,
  -- 用途ごとに保存解像度を変えるため区別する（work=720px / parking=1280px）
  category    text not null default 'work' check (category in ('work','parking','chlorine')),
  -- 保管先のオブジェクトキー。保管先を差し替えられるようURLではなくキーだけを持つ
  storage_key text not null unique,
  -- 一覧に写真が並ぶ用途（不正駐車）だけサムネイルを持つ。無ければ本体で代替する
  thumb_key   text unique,
  filename    text,
  mime        text,
  size        integer,
  width       integer,
  height      integer,
  comment     text,
  taken_at    timestamptz,
  sort_order  integer not null default 0,
  created_by  uuid references users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists report_photos_report_idx on report_photos (report_id, category, sort_order);

drop trigger if exists report_photos_set_updated_at on report_photos;
create trigger report_photos_set_updated_at before update on report_photos
  for each row execute function set_updated_at();

alter table report_photos enable row level security;
revoke all on report_photos from anon, authenticated;

-- 自主検査表（日常）。Phase 3。2026-08-04。紙の様式の置き換え。
-- 紙の記入ルール「不備が有る場合は項目に×とし、良好の場合は確認箇所一斉に○とすること」に
-- 合わせ、通常は all_clear=true だけで済み、不備のある項目だけ items に持つ。
create table if not exists fire_inspections (
  id           uuid primary key default gen_random_uuid(),
  building     text not null,           -- BKB（＝備後町コイズミビル）/ 小泉本社
  inspected_on date not null,
  inspector    text,
  all_clear    boolean not null default false,  -- 「点検箇所一斉」に○＝全項目良好
  -- 不備のある項目だけを持つ {"防火区画":"ng"}。ok=良 / ng=不良 / fixed=即時改修（紙の ○×◎）
  items        jsonb not null default '{}'::jsonb,
  note         text,
  -- 6月・12月の定期点検結果。ok=支障無し / ng=支障有り
  periodic_result text check (periodic_result in ('ok','ng')),
  confirmed_by text,
  created_by   uuid references users(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint fire_inspections_building_date_key unique (building, inspected_on)
);
create index if not exists fire_inspections_date_idx on fire_inspections (inspected_on desc, building);

drop trigger if exists fire_inspections_set_updated_at on fire_inspections;
create trigger fire_inspections_set_updated_at before update on fire_inspections
  for each row execute function set_updated_at();

alter table fire_inspections enable row level security;
revoke all on fire_inspections from anon, authenticated;

-- 休館日（2026-08-05に fire_inspections.closed として追加 → 2026-08-07に独立テーブルへ移行）。
-- 自主検査表専用ではなく日報一覧とも共有する「プロジェクト共通」の情報にするため、
-- 建物・点検の有無に関わらず日付単位で持つ独立したテーブルに切り出した。
create table if not exists closed_days (
  closed_on  date primary key,
  created_by uuid references users(id),
  created_at timestamptz not null default now()
);
alter table closed_days enable row level security;
revoke all on closed_days from anon, authenticated;

-- ============================================================
-- 不正駐車（Phase 4。2026-08-05〜）。日報詳細から写真と同様の流れで登録するが、
-- 一覧は日を跨って横断的に見られるよう daily_reports とは独立したテーブルにする。
-- ============================================================
create table if not exists parking_violations (
  id            uuid primary key default gen_random_uuid(),
  report_id     uuid not null references daily_reports(id) on delete cascade,
  checked_at    timestamptz not null default now(),
  -- ナンバープレートの地名・番号。この2列で過去履歴・累計回数を名寄せする
  plate_region  text,
  plate_number  text,
  maker         text,
  model         text,
  owner_company text,
  -- unrecorded=無断駐車 / false_entry=虚偽記入 / long_stay=長時間駐車 / after_hours=時間外 / other=その他
  violations    text[] not null default '{}'::text[],
  note          text,
  created_by    uuid references users(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists parking_violations_plate_idx on parking_violations (plate_region, plate_number);
create index if not exists parking_violations_report_idx on parking_violations (report_id);
create index if not exists parking_violations_checked_idx on parking_violations (checked_at desc);

drop trigger if exists parking_violations_set_updated_at on parking_violations;
create trigger parking_violations_set_updated_at before update on parking_violations
  for each row execute function set_updated_at();

alter table parking_violations enable row level security;
revoke all on parking_violations from anon, authenticated;

-- 写真をどの違反車両レコードの分か紐付ける（category='parking' のときのみ使う）
alter table report_photos add column if not exists parking_id uuid references parking_violations(id) on delete cascade;
create index if not exists report_photos_parking_idx on report_photos (parking_id);

-- ============================================================
-- 残留塩素等検査（Phase 5。2026-08-10）。週1回・建物別に残留塩素濃度と
-- 色/濁り/臭気/味を記録し、年単位・建物別に「残留塩素等検査実施記録表」として
-- PDF出力する（小泉産業様への提出物）。日を跨って一覧するため独立した行として
-- 持つが、写真（report_photos）が日報に属する設計のため report_id で当日の
-- 日報に紐付ける（日報が無い日は API 側で作成してから紐付ける）。
-- ============================================================
create table if not exists chlorine_tests (
  id            uuid primary key default gen_random_uuid(),
  report_id     uuid not null references daily_reports(id) on delete cascade,
  -- BKB（＝備後町コイズミビル）/ 小泉本社
  building      text not null,
  -- 採水場所（1F給湯室 等）
  location      text,
  tested_at     timestamptz not null default now(),
  -- 残留塩素濃度（mg/L）。水道水質基準は遊離残留塩素 0.1mg/L 以上
  concentration numeric(4,2),
  -- 色・濁り・臭気・味の判定。true=OK / false=NG / null=未選択
  color_ok      boolean,
  turbidity_ok  boolean,
  odor_ok       boolean,
  taste_ok      boolean,
  inspector     text,
  note          text,
  created_by    uuid references users(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists chlorine_tests_tested_idx on chlorine_tests (tested_at desc);
create index if not exists chlorine_tests_building_idx on chlorine_tests (building, tested_at desc);
create index if not exists chlorine_tests_report_idx on chlorine_tests (report_id);

drop trigger if exists chlorine_tests_set_updated_at on chlorine_tests;
create trigger chlorine_tests_set_updated_at before update on chlorine_tests
  for each row execute function set_updated_at();

alter table chlorine_tests enable row level security;
revoke all on chlorine_tests from anon, authenticated;

-- 検査薬の色変化の写真をどの検査レコードの分か紐付ける（category='chlorine' のときのみ使う）
alter table report_photos add column if not exists chlorine_id uuid references chlorine_tests(id) on delete cascade;
create index if not exists report_photos_chlorine_idx on report_photos (chlorine_id);

-- ============================================================
-- 備品管理（蛍光ランプの入出庫・設置記録。Phase 1〜。2026-08-12〜）。
-- 現行 FileMaker「備品管理」アプリの移行。詳細は docs/equipment-plan.md 参照。
-- ============================================================

-- カテゴリマスタ（A2 蛍光灯 20 / A4 蛍光灯 40 / …）
create table if not exists equipment_categories (
  code       text primary key,                 -- A2 / A4 / A6 / A9 / B1 / C1 / D1
  name       text not null,
  sort_order int  not null default 99,
  note       text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 備品マスタ
create table if not exists equipment_items (
  id            uuid primary key default gen_random_uuid(),
  -- FileMaker の「備品ID」（2, 3, 5, 42, 53…）。CSV移行・外部APIの突合キーなので必ず保持する
  item_no       int  not null unique,
  category_code text references equipment_categories(code),
  name          text not null,                 -- FLR40SW (白色)
  -- 略称（括弧書きの補足を除いた表記。例: FLR40SW）。FileMaker連携APIの設置実績提供（6-2）で
  -- 品目表記として使う。2026-08-17追加。未指定なら備品名から自動生成する（equipment.js参照）
  short_name    text,
  product_code  text,                          -- FLR40SW/M/36（発注用情報）
  sort_order    int  not null default 99,
  warn_qty      int,                           -- 警告数量。在庫がこの値以下で「発注依頼してください」
                                               -- Web Push のしきい値も兼ねる。null なら通知しない
  -- 在庫警告を最後に通知した日時。「下回っていない→下回った」に変化した時だけ鳴らすために持つ。
  -- 在庫が warn_qty を上回ったら null に戻す（入庫で解消したら次回また鳴らせる）
  warned_at     timestamptz,
  disabled      boolean not null default false, -- 無効（選択肢に出さない。過去の記録は残す）
  -- 「予備40型（在庫管理外）」のように在庫を管理しない備品。一覧では在庫欄を出さない
  track_stock   boolean not null default true,
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists equipment_items_category_idx
  on equipment_items (category_code, sort_order, item_no);

-- テナント（正は FileMaker の検針記録DB。当システムは同期したコピーを持つ）
create table if not exists equipment_tenants (
  -- 主キーは uuid（サロゲート）。実データに請求先コードが空のテナントがあったため NULL を許す
  id              uuid primary key default gen_random_uuid(),
  billing_code    text unique,                 -- 請求先コード（8桁）。NULL 可・あれば一意
  name            text not null,               -- 正式名称（修理伝票に出すのはこちら＋「様」）
  short_name      text,                        -- 略称（入出庫の設置先・請求データの表記はこちら）
  floor           text,                        -- 階（共用エリアは空）
  -- 退去済み。FileMaker からの全件洗い替え同期（6-3・7-1）で、送信された有効テナント一覧に
  -- 含まれなくなった行は自動でこれが true になる（論理削除。物理削除はしない）
  moved_out       boolean not null default false,
  -- ここだけ当システム側の設定値。同期で上書きしない
  default_item_id uuid references equipment_items(id),
  note            text,                        -- 検針に関する備考（同期対象）
  source          text not null default 'filemaker',  -- filemaker / manual
  synced_at       timestamptz,                 -- 最後に FileMaker から同期を受信した日時
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists equipment_tenants_floor_idx on equipment_tenants (floor, billing_code);

-- 入出庫（このテーブルが在庫の唯一の正）
create sequence if not exists equipment_txn_no_seq;

create table if not exists equipment_transactions (
  id          uuid primary key default gen_random_uuid(),
  -- 問い合わせ・調査で特定しやすい短い連番（tasks.task_no と同じ考え方。画面上は「E-123」）
  txn_no      bigint not null unique default nextval('equipment_txn_no_seq'),
  item_id     uuid not null references equipment_items(id),
  kind        text not null check (kind in ('in', 'out')),
  -- in : procure=調達 / deferred=繰延登録 / adjust=在庫調整
  -- out: tenant=テナント設置 / common=共用部設置 / replace=新規入替 / discard=不良品処分
  reason      text not null check (reason in
                ('procure','deferred','adjust','tenant','common','replace','discard')),
  occurred_at timestamptz not null,            -- 入出庫日時（日付＋時刻）
  -- 入庫は正（在庫調整のみ負を許す）／出庫は正。0 は許さない
  quantity    int not null check (quantity <> 0),
  supplier    text,                            -- 調達先（入庫）※実データでは未使用
  -- テナント設置＝請求対象。この欄が入っている＝そのテナントへ請求する、という意味を持つ
  tenant_id   uuid references equipment_tenants(id),
  -- 名称・コードは記録時点のスナップショットも持つ（テナントの改称・退去後も帳票と請求履歴が崩れない）
  tenant_code text,
  tenant_name text,                            -- 正式名称（修理伝票用）
  tenant_short_name text,                      -- 略称（請求データ用。現行の表記に合わせる）
  -- 階・場所は「どこに設置したか」であって請求とは無関係。共用部設置に加え、
  -- 新規入替でも実際に使われている（8-4(2)）ため、reason では縛らない
  floor       text,                            -- 設置階（テナント設置時はテナントの階を写す）
  location    text,                            -- 設置場所（喫煙室 / 通路 / 玄関ホール …）
  staff_name  text,                            -- 担当者（複数名は「廣畑・岡田」のように1欄）
  signature_key text,                          -- 署名画像の Storage キー（テナント設置のみ）
  -- 署名を受け取った時刻。移行データは FileMaker の受領タイムスタンプをそのまま入れる。
  -- 「signed_at あり・signature_key なし」＝署名済みだが画像は現行 FileMaker 側
  signed_at   timestamptz,
  -- 無償交換（2026-10-01〜。テナント設置のみ）。過去の不良品に対する無償の取替で、請求対象外。
  -- FileMaker への設置実績API（/api/equipment/installations）では返さない（docs/equipment-plan.md 6-2）
  free_exchange boolean not null default false,
  -- 移行元 FileMaker の「入出荷ID」。再取込の冪等性と、問い合わせ時の突合のために持つ
  legacy_txn_id int unique,
  note        text,
  created_by  uuid references users(id),
  updated_by  uuid references users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- 区分と理由の整合（入庫の理由で出庫を登録する等の取り違えを DB 側でも止める）
  constraint equipment_txn_kind_reason check (
    (kind = 'in'  and reason in ('procure','deferred','adjust')) or
    (kind = 'out' and reason in ('tenant','common','replace','discard'))
  ),
  -- 負数は在庫調整のときだけ
  constraint equipment_txn_negative_only_adjust check (quantity > 0 or reason = 'adjust'),
  -- 署名はテナント設置のときだけ持つ
  constraint equipment_txn_signature_only_tenant check (signature_key is null or reason = 'tenant'),
  -- 無償交換もテナント設置のときだけ
  constraint equipment_txn_free_exchange_only_tenant check (not free_exchange or reason = 'tenant')
  -- 「請求先（tenant_id等）を持てるのはテナント設置のときだけ」は、あえて DB の CHECK 制約には
  -- しない。過去データに例外が実在したことに加え、この業務ルールは「新規登録の画面でテナントを
  -- 選ばせない」という入力制御が本質であり、DB が一律拒否すると移行のたびに手当てが要る。
  -- worker/lib/equipment.js の保存時バリデーション（アプリ層）でのみ強制する（docs/equipment-plan.md 4-1）
);
create index if not exists equipment_txn_item_idx     on equipment_transactions (item_id, occurred_at desc);
create index if not exists equipment_txn_occurred_idx on equipment_transactions (occurred_at desc);
create index if not exists equipment_txn_tenant_idx   on equipment_transactions (tenant_code, occurred_at desc);
-- 無償交換（2026-10-01 追加。既存DB向け）
alter table equipment_transactions add column if not exists free_exchange boolean not null default false;
do $$ begin
  alter table equipment_transactions add constraint equipment_txn_free_exchange_only_tenant
    check (not free_exchange or reason = 'tenant');
exception when duplicate_object then null; end $$;

drop trigger if exists equipment_transactions_set_updated_at on equipment_transactions;
create trigger equipment_transactions_set_updated_at before update on equipment_transactions
  for each row execute function set_updated_at();

-- 既存方針どおり anon/authenticated からは一切触れない（Worker の service role 経由のみ）
alter table equipment_categories   enable row level security;
alter table equipment_items        enable row level security;
alter table equipment_tenants      enable row level security;
alter table equipment_transactions enable row level security;
revoke all on equipment_categories, equipment_items, equipment_tenants, equipment_transactions
  from anon, authenticated;

-- 現在庫（PostgREST から group by 相当が使えないためビューで持つ）
create or replace view equipment_stock as
  select i.id as item_id,
         coalesce(sum(case when t.kind = 'in' then t.quantity else -t.quantity end), 0)::int as stock_qty,
         max(t.occurred_at) as last_moved_at
    from equipment_items i
    left join equipment_transactions t on t.item_id = i.id
   group by i.id;

-- 年計（画面の「年計： 52  8」）。年は JST 基準
create or replace view equipment_yearly_totals as
  select item_id,
         extract(year from (occurred_at at time zone 'Asia/Tokyo'))::int as year,
         sum(case when kind = 'in'  then quantity else 0 end)::int as in_qty,
         sum(case when kind = 'out' then quantity else 0 end)::int as out_qty
    from equipment_transactions
   group by 1, 2;

-- create or replace はビューの権限を PUBLIC に戻すことがあるため、変更のたびに revoke を必ずセットで流す
revoke all on equipment_stock, equipment_yearly_totals from anon, authenticated;

-- ============================================================
-- 雛形ファイル（業務で使う資料テンプレート。2026-08-30〜）。
-- 「登録していつでもダウンロードできる資料置き場」。日報等の業務データとは無関係の
-- プロジェクト共通情報（closed_days と同じ扱い）。ファイル本体は Storage の
-- `work-templates` バケット（非公開）、このテーブルはメタ情報のみを持つ。
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work-templates', 'work-templates', false, 20971520, null)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create table if not exists document_templates (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,             -- 資料名称（登録時に入力）
  category          text not null,             -- 分類（登録時に入力。既存値からの選択式）
  remark            text,                      -- 備考（登録時に入力）
  -- 以下はアップロードされたファイルそのものから自動取得する（原本。Word/Excel/PDF等どれでも良い）
  original_filename text not null,             -- 物理ファイル名
  file_ext          text,                      -- 拡張子（ドット無し・小文字）
  file_size         integer,                   -- バイト数
  file_modified_at  timestamptz,               -- ファイルの最終更新日時（ブラウザのFile.lastModified）
  mime              text,
  storage_key       text not null unique,
  -- PDF版（任意。2026-08-30追加）。原本がWord/Excel等の場合に、印刷用のPDFを別ファイルとして
  -- あわせて登録できるようにする（原本と別の物理ファイル。常にPDFなので拡張子・mime列は持たない）
  pdf_storage_key         text unique,
  pdf_original_filename   text,
  pdf_file_size           integer,
  pdf_file_modified_at    timestamptz,
  -- サムネイル（任意。2026-08-31追加）。カード一覧に出す縮小画像。ユーザーが任意の画像を
  -- 指定した場合はそれを、PDF（原本 or PDF版）が登録された場合はその1ページ目をブラウザ側で
  -- 縮小したものを自動で貼り付ける。常にJPEGに揃えるので拡張子列は持たない
  thumbnail_storage_key   text unique,
  thumbnail_mime          text,
  created_by        uuid references users(id),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists document_templates_category_idx on document_templates (category, name);

drop trigger if exists document_templates_set_updated_at on document_templates;
create trigger document_templates_set_updated_at before update on document_templates
  for each row execute function set_updated_at();

alter table document_templates enable row level security;
revoke all on document_templates from anon, authenticated;

-- ============================================================
-- 連絡帳（顧客の連絡先台帳。2026-08-31追加）
-- タスク・メールの取得実績（tasks.sender_email 等）から自動作成できるほか、手動でも登録・編集できる。
-- ============================================================

create table if not exists contacts (
  id                  uuid primary key default gen_random_uuid(),
  company_name        text not null,             -- 会社名
  business_category   text,                       -- 業務分類（自由入力。既存値からの選択式候補あり。運用しながら整理する想定）
  contact_person      text,                       -- 顧客担当者名
  staff_name          text,                       -- 当社の主担当者（settings.assignees の値を想定。自由入力可）
  company_phone       text,                       -- 会社電話番号
  mobile_phone        text,                       -- 携帯電話番号
  email_to            text,                       -- メールTO（新規メール作成時の宛先）
  email_cc            text,                       -- メールCC（連絡の際に定例で付く先。カンマ区切りで複数可）
  website_url         text,                       -- ホームページアドレス
  -- 'manual'（画面から手動登録・編集）/ 'auto'（タスク・メール実績からの自動作成。編集すると以後は手動扱いにはしない）
  created_via         text not null default 'manual',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists contacts_company_name_idx on contacts (company_name);
-- タスク・メール実績からの自動作成で同一アドレスの重複登録を防ぐ（大文字小文字は区別しない）
create unique index if not exists contacts_email_to_unique_idx on contacts (lower(email_to))
  where email_to is not null and email_to <> '';

drop trigger if exists contacts_set_updated_at on contacts;
create trigger contacts_set_updated_at before update on contacts
  for each row execute function set_updated_at();

alter table contacts enable row level security;
revoke all on contacts from anon, authenticated;
-- 備考（2026-10-13〜。対応マニュアル.xlsx の連絡先シート「担当」列＝その会社に頼む内容・ログイン情報などの移行先）
alter table contacts add column if not exists note text;

-- ============================================================
-- 業務マニュアル（日常業務の手引書。2026-10-13〜）
-- 依頼元の「対応マニュアル.xlsx」（Numbers から書き出し）の「対応マニュアル」「定例作業」シートと、
-- 定例作業から参照されている手順のシート（検針・終業前点検・ナニワ商事の請求整理）を取り込んだもの。
-- 1つの表に分類（kind）で入れ、分類ごとの項目は fields（jsonb）に持つ:
--   response  … 対応方法（旧シート名「対応マニュアル」）。fields: method（対応方法）/ contact（連絡先）/ note（留意事項）
--   routine   … 定例作業。fields: timing / items（持ち物・準備）/ place（作業場所）/ content（作業内容）/
--               after（事後）/ remark（備考）
--   長い手順の文章は body（どちらの分類でも持てる）。
--   2026-10-13 の依頼で、当初の3つ目の分類「関連手順（procedure）」は定例作業へ統合した（No は定例作業の続き番号に振り直し）
-- related_ids は「この項目から参照している別の項目」（例: 定例作業「終業前点検」→ 手順「終業前点検」）。
-- キーワード検索は件数が少ない（100件未満）ため画面側で全件から絞り込む。
-- 連絡帳と同じく owner・備品出庫限定ロールには見せない（鍵の場所・暗証番号など社内の手順を含むため）
-- ============================================================
create table if not exists work_manuals (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('response', 'routine')),
  no          int,                                  -- 元のシートの No（種類ごとの通し番号。並び順にも使う）
  title       text not null,                        -- 依頼・問い合わせ例 / 作業名 / 手順名
  fields      jsonb not null default '{}'::jsonb,
  body        text,
  related_ids uuid[] not null default '{}',
  created_by  uuid references users(id),
  updated_by  uuid references users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists work_manuals_kind_no_idx on work_manuals (kind, no);
-- 既存DB向け（2026-10-13。関連手順を定例作業へ統合したあとで分類の制約を2つに絞った）
alter table work_manuals drop constraint if exists work_manuals_kind_check;
alter table work_manuals add constraint work_manuals_kind_check check (kind in ('response', 'routine'));

drop trigger if exists work_manuals_set_updated_at on work_manuals;
create trigger work_manuals_set_updated_at before update on work_manuals
  for each row execute function set_updated_at();

alter table work_manuals enable row level security;
revoke all on work_manuals from anon, authenticated;

-- 業務マニュアルの添付ファイル（2026-10-26〜。対応方法・定例作業のどちらにも付けられる）。
-- 本体は Storage の work-templates バケット（非公開）の manuals/ の下。取得は必ず Worker 経由（社員だけ）。
-- 項目を消すと行は消え（on delete cascade）、ファイルは Worker が消す
create table if not exists work_manual_attachments (
  id           uuid primary key default gen_random_uuid(),
  manual_id    uuid not null references work_manuals(id) on delete cascade,
  filename     text not null,
  mime         text,
  file_size    bigint,
  storage_key  text not null,
  created_by   uuid references users(id),
  created_at   timestamptz not null default now()
);
create index if not exists work_manual_attachments_manual_idx on work_manual_attachments (manual_id, created_at);
alter table work_manual_attachments enable row level security;
revoke all on work_manual_attachments from anon, authenticated;
grant select, insert, update, delete on work_manual_attachments to service_role;

-- ============================================================
-- ビルメンテナンス管理（ビルメン。Phase 1。2026-09-02〜）
-- 現行 FileMaker「BKB-Mgt / 作業管理」の移行。詳細は docs/bilmen-plan.md 参照。
-- 建物は「備後町コイズミビル」1棟で確定のため building 列は持たない（同 13-4）。
-- 既存方針どおり anon/authenticated からは一切触れない（Worker の service role 経由のみ）。
-- ============================================================

-- ---------- 作業マスタ（bilmen-plan 2-6・2-7） ----------
create table if not exists bilmen_masters (
  id            uuid primary key default gen_random_uuid(),
  -- FileMaker の「作業マスタID」（1, 2, 3, 5, 14, 21, 28…）。移行の突合キーなので必ず保持する。
  -- 欠番は正常（無効化・統合された作業がありうる）
  master_no     int  not null unique,
  title         text not null,                  -- 作業名（作業タイトル）
  title_note    text,                           -- 作業の補足（連絡票で作業名の下に青文字で出る）
  content       text,                           -- 作業内容（予定詳細の「補足」）
  notice        text,                           -- 注意事項（告知）。連絡票の「(4) 留意事項」
  place         text,                           -- 作業場所。連絡票の「(2) 場所」
  enter_room    boolean not null default false, -- 入室作業（日程表の「入室*」に ✓）
  notify        boolean not null default false, -- 報知対象（掲示・メールに載せるか。3-4）
  jurisdiction  text,                           -- 管轄（'栄和' | '小泉産業'）
  vendor_code   text,                           -- 担当会社コード（K-004 等）
  vendor_name   text,                           -- 担当会社名（セコム / 明和ビル管理 …）
  worker_name   text,                           -- 実施業者名（担当会社の下請け等）
  prep_note     text,                           -- 管理側作業・準備（一覧の青■ラベル）
  plan_start    time,                           -- 既定の予定開始時刻
  plan_end      time,                           -- 既定の予定終了時刻
  -- 定例実施月。{1,3,5,7,9,11}。空配列＝自動作成の対象外（随時作業）
  months        int[] not null default '{}',
  day_pattern   text,                           -- 実施日パターン（'月半ば' 等。フリーテキスト）
  -- 周期のメモ（'２年に１回（奇数年）' 等）。人が読むためのもので、判定には使わない
  cycle_pattern text,
  -- 数年に1回の作業の機械判定用（2026-09-15追加。5-3-1）。
  --   cycle_years       … 何年に1回か（2=隔年）。null＝毎年実施
  --   cycle_anchor_year … 実施年の起点。(年 - この値) % cycle_years == 0 の年が対象
  -- 2つは必ずセット（片方だけでは判定できないため check 制約で縛っている）
  cycle_years       int check (cycle_years is null or cycle_years between 2 and 50),
  cycle_anchor_year int check (cycle_anchor_year is null or cycle_anchor_year between 1900 and 2200),
  constraint bilmen_masters_cycle_pair_check
    check ((cycle_years is null) = (cycle_anchor_year is null)),
  memo          text,                           -- 管理メモ／注意事項（社内専用）
  remark        text,                           -- 備考
  sort_order    int  not null default 999,      -- 表示順（10, 20, 30…。再採番機能あり）
  disabled      boolean not null default false, -- 無効（選択肢に出さない。過去の予定は残す）
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists bilmen_masters_order_idx
  on bilmen_masters (disabled, sort_order, master_no);

drop trigger if exists bilmen_masters_set_updated_at on bilmen_masters;
create trigger bilmen_masters_set_updated_at before update on bilmen_masters
  for each row execute function set_updated_at();

-- ---------- メンテナンス予定・実績（bilmen-plan 2-1・2-2） ----------
create table if not exists bilmen_schedules (
  id            uuid primary key default gen_random_uuid(),
  -- 作業ID（W260901-27）。カレンダー説明欄にも出す識別子。移行時は現行の値をそのまま継承し、
  -- 新規分も現行どおり手入力（自動採番はしない。13-5）。
  -- ★nullable にしてある: 予定の自動作成は複数行を一括生成するため、その時点では
  --   まだ人が作業IDを入力していない。unique は NULL を重複と見なさないので
  --   「未入力の行は複数あってよい／入力された値は一意」をこの1本で表現できる
  work_no       text unique,
  master_id     uuid references bilmen_masters(id) on delete set null,
  -- 対象月 'YYYY-MM'。予定日が未定でも「その月の予定」として一覧・帳票に並べるため必須
  target_month  text not null,
  plan_date     date,                            -- 予定日付（自動作成直後は null＝日付未定）
  plan_start    time,
  plan_end      time,

  -- ↓ マスタからの複写（3-2）。以後マスタを直しても過去の予定は変わらない
  title         text not null,
  title_note    text,
  content       text,
  notice        text,
  place         text,
  enter_room    boolean not null default false,
  notify        boolean not null default false,
  jurisdiction  text,
  vendor_code   text,
  vendor_name   text,
  worker_name   text,
  prep_note     text,
  remark        text,

  memo          text,                            -- 管理メモ（'9/3から9/4に変更されました'）

  -- ↓ 実績
  actual_date   date,
  actual_start  time,
  actual_end    time,
  actual_note   text,                            -- 作業実績報告事項
  report_confirmed_on date,                      -- 報告書確認日付
  canceled      boolean not null default false,  -- 中止
  cancel_reason text,

  -- ↓ Google カレンダー連携（Phase 3。7-2）
  google_event_id  text,
  google_synced_at timestamptz,
  -- 反映した時点のイベント内容の指紋（2026-09-29〜。7-2）。今の内容から作った指紋と違えば「要再反映」。
  -- 更新日時（updated_at）で比べないのは、実績の入力などカレンダーに関係ない変更でも要再反映に見えてしまうため
  google_synced_hash text,

  sort_order    int  not null default 999,       -- 同一日内の並び
  created_by    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists bilmen_schedules_month_idx
  on bilmen_schedules (target_month desc, plan_date, sort_order);
create index if not exists bilmen_schedules_date_idx
  on bilmen_schedules (plan_date);

drop trigger if exists bilmen_schedules_set_updated_at on bilmen_schedules;
create trigger bilmen_schedules_set_updated_at before update on bilmen_schedules
  for each row execute function set_updated_at();

alter table bilmen_masters   enable row level security;
alter table bilmen_schedules enable row level security;
revoke all on bilmen_masters   from anon, authenticated;
revoke all on bilmen_schedules from anon, authenticated;

-- 今月の注釈（月固有の但し書き。連絡票PDFの大見出し直下に表示する。2026-09-09〜）
create table if not exists bilmen_monthly_notes (
  target_month text primary key,                 -- 'YYYY-MM'
  note         text,                             -- 掲示物・メール本文に差し込む月固有の但し書き
  -- 変更版の日付（2026-09-15追加。5-4-1）。入っていると掲示物のタイトル右に
  -- 赤字で「（yyyy/mm/dd 変更版）」が出る。null＝初版。
  -- note と revised_on が両方とも空のときだけ行を消す
  revised_on   date,
  updated_by   text,
  updated_at   timestamptz not null default now()
);
alter table bilmen_monthly_notes enable row level security;
revoke all on bilmen_monthly_notes from anon, authenticated;

-- 案内メールの文面と宛先（Phase 2・4。2026-09-03〜。docs/bilmen-plan.md 7-3・5-6）。
-- 2026-09-03 に本番へ直接適用したまま、このファイルに書き戻していなかった
-- （2026-09-29、本番の定義から起こして追記）。
-- 文面は複数テンプレート管理をせず id='default' の1行だけ
create table if not exists bilmen_mail_settings (
  id         text primary key default 'default',
  subject    text not null default 'ビルメンテナンスのお知らせ（%対象年月%）',
  body       text not null default E'テナント各位\n\nいつもお世話になっております。\n添付の通り備後町コイズミビルのメンテナンスを行いますので、\n何卒ご了承の上ご協力をお願いいたします。',
  -- 返信先（Reply-To。2026-09-29〜。7-3-2）。メールソフト方式は mailto: の reply-to、
  -- Gmail方式は本文末尾の「ご返信は…まで」に使う（Gmail の画面から送ると Reply-To が落ちるため。7-3-3）。
  -- ヘッダーにそのまま入るので、API側（worker/lib/bilmen.js の normalizeReplyTo）で改行・カンマ等を拒否している。
  -- 本番の値は bkb@eiwa-up.com（.jp ではない。依頼元に確認済み）
  reply_to   text,
  updated_at timestamptz not null default now()
);
drop trigger if exists bilmen_mail_settings_set_updated_at on bilmen_mail_settings;
create trigger bilmen_mail_settings_set_updated_at before update on bilmen_mail_settings
  for each row execute function set_updated_at();

create table if not exists bilmen_mail_recipients (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,                -- 宛先名（BCC に「"宛先名" <アドレス>」の形で入る）
  email      text not null,
  note       text,
  disabled   boolean not null default false, -- 削除の代わりに無効化する運用（5-6）
  sort_order integer not null default 999,   -- FileMaker 由来の登録順。画面は宛先名順に並べ替えて表示する
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists bilmen_mail_recipients_email_idx on bilmen_mail_recipients (lower(email));
create index if not exists bilmen_mail_recipients_order_idx on bilmen_mail_recipients (disabled, sort_order, name);
drop trigger if exists bilmen_mail_recipients_set_updated_at on bilmen_mail_recipients;
create trigger bilmen_mail_recipients_set_updated_at before update on bilmen_mail_recipients
  for each row execute function set_updated_at();

alter table bilmen_mail_settings   enable row level security;
alter table bilmen_mail_recipients enable row level security;
revoke all on bilmen_mail_settings   from anon, authenticated;
revoke all on bilmen_mail_recipients from anon, authenticated;

-- ============================================================
-- 廃棄物実測値管理（BKBビル・一般廃棄物。2026-09-03〜。docs/waste-plan.md）
-- ============================================================

create table if not exists waste_scans (
  id           uuid primary key default gen_random_uuid(),
  target_month text not null,             -- 'YYYY-MM'（読み取り対象の月）
  storage_key  text not null,             -- アップロードした画像（report-photos バケット）
  mime         text not null default 'image/jpeg',
  status       text not null default 'pending' check (status in ('pending', 'reviewed')),
  raw_result   jsonb,                     -- Claude の生の読み取り結果（監査用）
  reviewed_by  text,
  reviewed_at  timestamptz,
  created_at   timestamptz not null default now()
);

create table if not exists waste_records (
  id           uuid primary key default gen_random_uuid(),
  record_date  date not null,
  floor        text not null,             -- '1'〜'7'
  weight_kg    numeric(6,2) not null,
  source       text not null default 'manual' check (source in ('manual', 'excel')),
  is_confirmed boolean not null default true,  -- Excel取込直後だけ false。手入力は常に true
  scan_id      uuid references waste_scans(id) on delete set null,
  note         text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (record_date, floor)
);

create index if not exists idx_waste_records_date on waste_records (record_date);
create index if not exists idx_waste_scans_month on waste_scans (target_month);

drop trigger if exists trg_waste_records_updated_at on waste_records;
create trigger trg_waste_records_updated_at
  before update on waste_records
  for each row execute function set_updated_at();

alter table waste_records enable row level security;
alter table waste_scans enable row level security;
revoke all on waste_records from anon, authenticated;
revoke all on waste_scans from anon, authenticated;

-- ============================================================
-- 古紙回収量の記録（備後町コイズミビル＝BKB。2026-09-08）
-- 毎週月曜に段ボール・シュレッダ・雑誌・その他を計量して記録する運用を、
-- 従来のExcel（年度ごとのシート）からそのまま移した。回収予定日は画面側で
-- 年度内の月曜を自動生成するため、実績のある回（＝1件でも入力した回）だけ行を持つ。
-- ============================================================
create table if not exists paper_records (
  id           uuid primary key default gen_random_uuid(),
  collect_date date not null unique,   -- 回収予定日（既定は毎週月曜。月別集計の基準）
  skipped      boolean not null default false,  -- 祝日・休館日等で中止した週
  cardboard_kg numeric(7,1),           -- 段ボール
  shredder_kg  numeric(7,1),           -- シュレッダ
  magazine_kg  numeric(7,1),           -- 雑誌
  other_kg     numeric(7,1),           -- その他
  note         text,                   -- 日程変更・備考（「火曜に変更」等の自由記入）
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists idx_paper_records_date on paper_records (collect_date);

drop trigger if exists trg_paper_records_updated_at on paper_records;
create trigger trg_paper_records_updated_at
  before update on paper_records
  for each row execute function set_updated_at();

alter table paper_records enable row level security;
revoke all on paper_records from anon, authenticated;

-- ============================================================
-- リマインダー機能（2026-09-07）
-- システム運用上、期限のある作業（APIキー更新・年次バックアップ復元ドリル等）を
-- 忘れずに思い出して対応できるようにする。指定した通知タイミングでWeb Pushを送り、
-- 通知からそのリマインダーへ直接ジャンプできるようにする（url: /reminders/:id）。
-- ============================================================
create table if not exists reminders (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,             -- タイトル
  due_date      date not null,             -- 期限日付
  notify_date_1 date not null,             -- 通知タイミング（1回目）
  notify_time_1 time not null default '10:00:00',  -- 通知タイミング（1回目）の時刻。既定10:00
  notify_date_2 date,                      -- 通知タイミング（2回目。任意）
  notify_time_2 time,                      -- 通知タイミング（2回目）の時刻
  detail        text,                      -- 詳細
  how_to        text,                      -- 対応の要領
  done          boolean not null default false,  -- 対応済みフラグ
  done_at       timestamptz,
  -- 通知の送信済み管理。日付ちょうどの一致ではなく「その日以降でまだ送っていなければ送る」
  -- 判定にするため、送信済みかどうかだけを持てば足りる
  notified_1_at timestamptz,
  notified_2_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists reminders_due_date_idx on reminders (due_date);

drop trigger if exists reminders_set_updated_at on reminders;
create trigger reminders_set_updated_at before update on reminders
  for each row execute function set_updated_at();

alter table reminders enable row level security;
revoke all on reminders from anon, authenticated;

-- ============================================================
-- 検針管理（FileMaker「検針記録」の移植。Phase 1。2026-10-20〜。docs/meter-plan.md 4章）
-- テナントは備品と共有する equipment_tenants を使い、検針に要る列だけ足す。
-- 並行運用の間は FileMaker からのテナント同期（name・short_name・floor・note だけを上書き）が
-- 続くが、ここで足す列は同期の対象外なので上書きされない。
-- ============================================================
-- 入居年月日（出力の「c_入居月度」の元）。FileMaker の 1999/1/1 は「古くからの入居」の意味でそのまま持つ
alter table equipment_tenants add column if not exists moved_in_on date;
-- 初月無料にしない（FileMaker の同名項目。請求書Excel側の判断材料）
alter table equipment_tenants add column if not exists first_month_billable boolean not null default false;
-- 防火・連絡先などテナントの基本情報（FileMaker のテナントマスタの残りの項目。9-3 Q13）。
-- 個人情報を含むため、備品のテナントAPI（owner も見られる）では返さず、検針のAPI（社員のみ）だけが返す。
-- キー: security_block, representative, phone, email, usage, capacity, fire_manager, fire_manager_title,
--       fire_manager_appointed_on, fire_manager_note, emergency_contacts[{name, kana, phone, mobile}], legacy_tenant_code, fix_note
alter table equipment_tenants add column if not exists profile jsonb not null default '{}'::jsonb;

-- メータ（FileMaker のメータマスタ。メータ番号＝バーコードの中身）
create table if not exists meters (
  id           uuid primary key default gen_random_uuid(),
  meter_no     text not null unique,            -- メータ番号（例 11-A。バーコードは *11-A*）
  room_no      text,                            -- 部屋番号（21〜23 のような表記もある）
  tenant_id    uuid references equipment_tenants(id),  -- 所属テナント（空室・未割当は null）
  seq          int,                             -- テナント内連番（出力の「請求先コード_連番」の後ろ）
  floor        text,                            -- 階（メータの設置階。B・1〜7）
  room_name    text,                            -- 貸室名
  seal_label   text,                            -- メータシール表記
  detail_note  text,                            -- 請求明細補足（例 21号室）
  kind         text check (kind in ('電気', 'ガス', '水道')),  -- 検針内容。空は検針しない区画
  sort_order   int,                             -- 表示順
  digits       int check (digits between 1 and 9),  -- メーター桁数（桁あふれの計算に使う。Q5）
  max_value    int,                             -- メーター最大値（参考）
  expires_on   date,                            -- メータ有効期限（検定切れ）
  measured     boolean not null default false,  -- 計測対象（空調の割当て・外調按分の対象）
  removed      boolean not null default false,  -- 検針機撤去済み（出力から外す）
  area_m2      numeric,                         -- 部屋面積（㎡）
  area_tsubo   numeric,                         -- 部屋面積（坪）
  oa_share     boolean not null default false,  -- 外調機電気量の按分有無
  oa_ratio     numeric,                         -- 外調機電気量の按分比率
  is_oa_meter  boolean not null default false,  -- 外調機メータ（メータ番号 00。値を2つ持つ）
  note         text,                            -- 備考
  legacy_id    text unique,                     -- FileMaker の主キー（再取込の突合用）
  created_at   timestamptz not null default now(),  -- 移行分は FileMaker の作成日時（出力の並びの最後の決め手）
  updated_at   timestamptz not null default now()
);
create index if not exists meters_tenant_idx on meters (tenant_id, seq);
drop trigger if exists meters_set_updated_at on meters;
create trigger meters_set_updated_at before update on meters
  for each row execute function set_updated_at();

-- 検針値（1メータ・1か月度に1件）
create table if not exists meter_readings (
  id            uuid primary key default gen_random_uuid(),
  meter_id      uuid not null references meters(id),
  month         text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),  -- 検針月度 'YYYY-MM'（10/1 の検針＝10月度）
  read_on       date not null,                  -- 検針日付（ガス・水道は月の半ばで翌月度）
  read_time     time,                           -- 検針時刻
  value         numeric,                        -- メーター値
  value2        numeric,                        -- メーター値_2（外調機のピーク時）
  prev_override numeric,                        -- 前月の修正（あれば前月値の代わりに使う）
  diff_override numeric,                        -- 修正差分値（メータ交換など。あれば差分の代わりに使う）
  -- FileMaker から移した値（前月値・差分）。FileMaker は計算結果を記録時点の状態で保存しており、
  -- 後から同じ式で計算し直しても一致しない月がある（2019〜2020年など）ため、移行分は保存値をそのまま持つ。
  -- アプリで入力した月はここが null で、前月の検針値から計算する（docs/meter-plan.md 4章）
  legacy_prev   numeric,
  legacy_prev2  numeric,
  legacy_diff   numeric,
  legacy_diff2  numeric,
  billing_code  text,                           -- 記録した時点の請求先コード（入退去後も過去の月が変わらないように）
  note          text,                           -- 備考
  recorded_by   text,                           -- 記録者
  verified_by   text,                           -- 検証者（読み上げで確かめた人。Q12）
  verified_at   timestamptz,
  legacy_id     text unique,                    -- FileMaker の主キー
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (meter_id, month)
);
create index if not exists meter_readings_month_idx on meter_readings (month);
drop trigger if exists meter_readings_set_updated_at on meter_readings;
create trigger meter_readings_set_updated_at before update on meter_readings
  for each row execute function set_updated_at();

-- 空調機（室内機。空調機番号は集中コントローラの番号）
create table if not exists meter_ac_units (
  unit_no    int primary key,                   -- 空調機番号（0〜108）
  address    text not null,                     -- アドレス番号（例 1:1-00）
  meter_id   uuid references meters(id),        -- 割当てメータ（その室内機の電力を足し込むメータ）
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists meter_ac_units_set_updated_at on meter_ac_units;
create trigger meter_ac_units_set_updated_at before update on meter_ac_units
  for each row execute function set_updated_at();

-- 空調データ（集中コントローラの CSV。1か月度×1室内機に1件）
create table if not exists meter_ac_usage (
  id             uuid primary key default gen_random_uuid(),
  month          text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),  -- 年月度（9月の使用分＝10月度）
  unit_no        int not null,
  address        text,
  hp_code        text,                          -- 馬力コード（&H2d など）
  day_wh         bigint,                        -- 昼間電力使用量（Wh）。出力に使うのはこれだけ
  night_wh       bigint,
  day_stop_wh    bigint,
  night_stop_wh  bigint,
  gas            bigint,                        -- ガス使用量（1/1000m3）
  meter_no       text,                          -- その時点の割当てメータ番号（マスタを直しても過去の月が変わらないように）
  period_start   date,                          -- CSV の開始日（アプリで取り込んだ分だけ）
  period_days    int,                           -- CSV の日数
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (month, unit_no)
);
drop trigger if exists meter_ac_usage_set_updated_at on meter_ac_usage;
create trigger meter_ac_usage_set_updated_at before update on meter_ac_usage
  for each row execute function set_updated_at();

alter table meters         enable row level security;
alter table meter_readings enable row level security;
alter table meter_ac_units enable row level security;
alter table meter_ac_usage enable row level security;
revoke all on meters, meter_readings, meter_ac_units, meter_ac_usage from anon, authenticated;

-- 定数（FileMaker のコンスタントマスタ）
insert into settings (key, value) values
  ('meter_oa_coefficient', '40'),        -- 外調データ係数
  ('meter_total_area', '3300.07'),       -- 総面積（㎡）
  ('meter_oa_target_area', '2578.28')    -- 外調機按分対象の面積（㎡）
on conflict (key) do nothing;

-- 検針写真（Phase 2。2026-10-20〜）。iPhone 標準カメラで撮った写真をまとめて取り込み、
-- 端末で Code39 を読んでメータへ割り当てる。本体は report-photos バケットの meter/ 以下に
-- 360×480・JPEG画質55（約20KB）で保存し、2年で自動削除する（docs/meter-plan.md 3-1・7章）。
-- 同じメータ・同じ月度に複数あれば撮影日時の新しい方を使う
create table if not exists meter_photos (
  id           uuid primary key default gen_random_uuid(),
  month        text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  meter_id     uuid references meters(id) on delete set null,  -- 割り当て先（読めなかった写真は null）
  barcode      text,                            -- 写真から読めたバーコードの中身
  storage_key  text not null,
  mime         text not null default 'image/jpeg',
  filename     text,
  width        int,
  height       int,
  size_bytes   int,
  taken_at     timestamptz,                     -- 撮影日時（EXIF。無ければファイルの日時）
  uploaded_by  text,
  delete_after date not null default (current_date + interval '2 years'),  -- 自動削除の日
  created_at   timestamptz not null default now()
);
create index if not exists meter_photos_month_idx on meter_photos (month, meter_id);
create index if not exists meter_photos_delete_idx on meter_photos (delete_after);
alter table meter_photos enable row level security;
revoke all on meter_photos from anon, authenticated;

-- テナントの退去日（2026-10-20〜）。退去は今後この日付で表す。前もって入れておけば、その日が来るまでは入居中のまま。
-- この日を過ぎたら moved_out=true（保存のとき・毎日3時の定期実行・FileMaker からの同期のあとに反映）
alter table equipment_tenants add column if not exists moved_out_on date;
comment on column equipment_tenants.moved_out_on is '退去日（2026-10-20〜）。この日を過ぎたら moved_out=true（毎日3時の定期実行と保存時に反映）';

-- ビルメン案内メールの宛先をテナントマスタへ（2026-10-20〜）。メール設定の宛先のうちテナントのもの（26アドレス・23テナント）を
-- ここへ移し、bilmen_mail_recipients には「その他の宛先」（テナントではない宛先）だけを残した。
-- 移す前の宛先は bilmen_mail_recipients_bak_20261020 に丸ごと控えてある（RLS 有効・anon/authenticated 不可）
alter table equipment_tenants add column if not exists notice_emails text[] not null default '{}';
comment on column equipment_tenants.notice_emails is 'ビルメン案内メールの宛先（2026-10-20〜。メール設定の宛先から移行）。未退去のテナントのこのアドレスへ BCC で送る';

-- 外調機の按分の自動計算（2026-10-21〜）。按分対象の面積（settings.meter_oa_target_area）＝ oa_share のメータの部屋面積の合計、
-- 各メータの oa_ratio ＝ 部屋面積 ÷ その合計（小数第4位で丸め。面積の無いメータは0、按分しないメータは null）。
-- Worker がメータの保存・取込のあとに呼ぶ（worker/lib/meter.js の recomputeOaRatios）。メータ最大値は Worker が 10^桁数 にする
create or replace function meter_recompute_oa_ratios() returns numeric
language plpgsql set search_path = public as $$
declare
  total numeric;
begin
  select coalesce(sum(area_m2), 0) into total from meters where oa_share;
  insert into settings (key, value) values ('meter_oa_target_area', total::text)
    on conflict (key) do update set value = excluded.value;
  update meters m set oa_ratio = calc.ratio
  from (
    select id,
      case when not oa_share then null
           when total > 0 and area_m2 is not null then round(area_m2 / total, 4)
           else 0 end as ratio
    from meters
  ) calc
  where calc.id = m.id and m.oa_ratio is distinct from calc.ratio;
  return total;
end
$$;
revoke all on function meter_recompute_oa_ratios() from public, anon, authenticated;
grant execute on function meter_recompute_oa_ratios() to service_role;

-- 「初月無料にしない」の既定を true に（2026-10-21〜。FileMaker の現在の既定=1 に合わせた。デザインレポートで確認）
alter table equipment_tenants alter column first_month_billable set default true;

-- ============================================================
-- service_role の権限（2026-10-21〜。ファイル冒頭の「新しいテーブルを作るときの決まり」）。
-- 2026-10-30 以降の Supabase では、このファイルで作り直したテーブルにも権限が自動で付かないため、
-- 最後にまとめて付ける（何度実行してもよい）。Worker は service_role で全テーブルを読み書きする
-- ============================================================
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ============================================================
-- 検針マスタ（テナント・メータ・空調機）の変更履歴（2026-10-21〜）
-- テナントの入れ替えの経緯を残し、誤りを「取り消す」で戻せるようにする。
-- 記録はトリガーで行う（画面・CSV取込・FileMaker同期・退去日の自動処理のどれでも残る）。
-- 誰が変えたかは各表の updated_by（Worker が書き込みのたびに入れる）から取る。
-- updated_at・synced_at・updated_by と、自動で計算し直す oa_ratio・max_value だけが変わったときは残さない
-- ============================================================
alter table equipment_tenants add column if not exists updated_by text;
alter table meters add column if not exists updated_by text;
alter table meter_ac_units add column if not exists updated_by text;

create table if not exists meter_master_history (
  id bigint generated always as identity primary key,
  table_name text not null,            -- equipment_tenants / meters / meter_ac_units
  row_key text not null,               -- id（空調機は unit_no）
  op text not null,                    -- insert / update / delete
  old_row jsonb,
  new_row jsonb,
  changed_fields text[],
  changed_by text,
  changed_at timestamptz not null default now()
);
create index if not exists meter_master_history_row_idx on meter_master_history (table_name, row_key, changed_at desc);
create index if not exists meter_master_history_at_idx on meter_master_history (changed_at desc);
alter table meter_master_history enable row level security;
revoke all on meter_master_history from anon, authenticated;
grant select, insert, update, delete on meter_master_history to service_role;

create or replace function meter_master_history_log() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  o jsonb;
  n jsonb;
  k text;
  changed text[] := '{}';
  ignored text[] := array['updated_at', 'created_at', 'synced_at', 'updated_by', 'oa_ratio', 'max_value'];
begin
  if tg_op = 'INSERT' then
    n := to_jsonb(new);
  elsif tg_op = 'DELETE' then
    o := to_jsonb(old);
  else
    o := to_jsonb(old);
    n := to_jsonb(new);
    for k in select jsonb_object_keys(n) loop
      if not (k = any(ignored)) and (o -> k) is distinct from (n -> k) then
        changed := changed || k;
      end if;
    end loop;
    if cardinality(changed) = 0 then
      return null;
    end if;
  end if;
  insert into meter_master_history (table_name, row_key, op, old_row, new_row, changed_fields, changed_by)
  values (
    tg_table_name,
    coalesce(n, o) ->> (case when tg_table_name = 'meter_ac_units' then 'unit_no' else 'id' end),
    lower(tg_op), o, n, nullif(changed, '{}'),
    coalesce(n, o) ->> 'updated_by'
  );
  return null;
end $$;
revoke all on function meter_master_history_log() from public, anon, authenticated;

drop trigger if exists equipment_tenants_history on equipment_tenants;
create trigger equipment_tenants_history after insert or update or delete on equipment_tenants
  for each row execute function meter_master_history_log();
drop trigger if exists meters_history on meters;
create trigger meters_history after insert or update or delete on meters
  for each row execute function meter_master_history_log();
drop trigger if exists meter_ac_units_history on meter_ac_units;
create trigger meter_ac_units_history after insert or update or delete on meter_ac_units
  for each row execute function meter_master_history_log();
-- 変更理由（2026-10-21〜）。保存のときに任意で入れるか、変更履歴の画面から後で書き足す
alter table meter_master_history add column if not exists reason text;

-- ============================================================
-- 安全なリンクで共有（2026-10-26〜。worker/lib/secure-shares.js）
-- 個人情報を含む書類（緊急連絡先一覧表など）を、メール添付ではなく期限付き・パスコード付きのリンクで渡す。
-- PDF は Storage の secure-shares バケット（非公開）に置き、取り出しは必ず Worker 経由。
-- リンクの文字列は SHA-256、パスコードは SESSION_SECRET を鍵にした HMAC で持ち、そのままは残さない。
-- 期限切れ・取り消し・回数を使い切ったものは毎日の定期処理で PDF を消し、行（記録）は残す。
-- secure-shares バケットは日次バックアップの対象外（.github/workflows/backup.yml）
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('secure-shares', 'secure-shares', false, 20971520, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create table if not exists secure_shares (
  id               uuid primary key default gen_random_uuid(),
  token_hash       text not null unique,          -- リンクの文字列の SHA-256（16進）
  passcode_hash    text not null,                 -- パスコードの HMAC-SHA256（16進）
  title            text not null,                 -- 書類名（緊急連絡先一覧表 など）
  filename         text not null,                 -- 受け取る側に渡すファイル名
  object_key       text,                          -- バケット内の場所。PDF を消したら null
  size_bytes       bigint,
  recipient_name   text not null,                 -- 送り先（〇〇 様）
  recipient_email  text,
  expires_at       timestamptz not null,
  max_opens        int not null check (max_opens > 0),
  open_count       int not null default 0,
  failed_attempts  int not null default 0,        -- 続けて間違えた回数（正しく開くか再発行で0に戻す）
  locked_at        timestamptz,                   -- 5回間違えて止まった日時
  revoked_at       timestamptz,
  revoked_by       text,
  file_deleted_at  timestamptz,
  last_opened_at   timestamptz,
  created_by       text,
  created_at       timestamptz not null default now()
);
create index if not exists secure_shares_created_idx on secure_shares (created_at desc);
alter table secure_shares enable row level security;
revoke all on secure_shares from anon, authenticated;
grant select, insert, update, delete on secure_shares to service_role;

-- 開いた・間違えた・使えないリンクを開こうとした記録
create table if not exists secure_share_access_log (
  id           bigint generated always as identity primary key,
  share_id     uuid not null references secure_shares(id) on delete cascade,
  accessed_at  timestamptz not null default now(),
  result       text not null check (result in ('opened', 'wrong_passcode', 'expired', 'revoked', 'locked', 'used_up', 'deleted')),
  ip           text,
  user_agent   text
);
create index if not exists secure_share_access_log_share_idx on secure_share_access_log (share_id, accessed_at desc);
alter table secure_share_access_log enable row level security;
revoke all on secure_share_access_log from anon, authenticated;
grant select, insert, update, delete on secure_share_access_log to service_role;
grant usage, select on sequence secure_share_access_log_id_seq to service_role;
-- 送り先は連絡帳から選ぶ（2026-10-26 依頼）。パスコードの SMS 文面を作るため携帯番号も持つ（マイグレーション secure_shares_contact）
alter table secure_shares add column if not exists contact_id uuid references contacts(id) on delete set null;
alter table secure_shares add column if not exists recipient_mobile text;

-- ============================================================
-- テナントへのメール（雛型からの一斉メール。2026-10-29〜。マイグレーション add_tenant_mail_templates）
-- ============================================================
-- 件名・本文の雛型を複数持ち、選んだ雛型から「有効なテナント全員を BCC」にしたメールを作る。
-- ビルメンの案内メール（従来は bilmen_mail_settings の subject/body 1本）は kind='bilmen' の雛型として
-- ここへ移した（連絡票PDFを添付するため、作成はビルメンテナンス管理の「テナントへ報知」から行う）。
-- 返信先（bilmen_mail_settings.reply_to）と「その他の宛先」（bilmen_mail_recipients）は全雛型で共通。
-- bilmen_mail_settings の subject/body 列は移行前の控えとして残しているが、もう読まない
create table if not exists tenant_mail_templates (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null default 'general' check (kind in ('general', 'bilmen')),
  name           text not null,                 -- 雛型名（選ぶときの表示）
  subject        text not null,
  body           text not null,
  include_others boolean not null default true, -- 「その他の宛先」（小泉産業様のご担当者・栄和ML など）も BCC に入れるか
  sort_order     integer not null default 999,
  updated_by     text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create unique index if not exists tenant_mail_templates_bilmen_idx on tenant_mail_templates (kind) where kind = 'bilmen';
drop trigger if exists tenant_mail_templates_set_updated_at on tenant_mail_templates;
create trigger tenant_mail_templates_set_updated_at before update on tenant_mail_templates
  for each row execute function set_updated_at();
alter table tenant_mail_templates enable row level security;
revoke all on tenant_mail_templates from anon, authenticated;
grant select, insert, update, delete on tenant_mail_templates to service_role;
insert into tenant_mail_templates (kind, name, subject, body, include_others, sort_order)
select 'bilmen', 'ビルメンテナンスのご案内（連絡票添付）', s.subject, s.body, true, 0
from bilmen_mail_settings s
where s.id = 'default' and not exists (select 1 from tenant_mail_templates where kind = 'bilmen');

-- ============================================================
-- 落とし物・忘れ物（拾得物）の管理（2026-12-23〜。マイグレーション add_lost_items）
-- 従来 Excel「落とし物・拾得物一覧」で管理し、掲示用の一覧（未返却の拾得物）を印刷していた。
-- status: kept=保管中 / returned=返却済 / disposed=処分・引渡し済（警察へ届けた等）。
-- closed_on は返却・処分した日。掲示の下部に出す連絡先は settings の lost_items_notice_footer。
-- ============================================================
create table if not exists lost_items (
  id          uuid primary key default gen_random_uuid(),
  found_on    date not null,                  -- 拾得日付
  item        text not null,                  -- 拾得物
  place       text,                           -- 拾得した場所
  note        text,                           -- 特記事項（掲示にも出す）
  status      text not null default 'kept' check (status in ('kept', 'returned', 'disposed')),
  closed_on   date,                           -- 返却日・処分日
  closed_note text,                           -- 返却先・処分の内容など（社内用。掲示には出さない）
  created_by  text,
  updated_by  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists lost_items_found_on_idx on lost_items (found_on desc);
drop trigger if exists lost_items_set_updated_at on lost_items;
create trigger lost_items_set_updated_at before update on lost_items
  for each row execute function set_updated_at();
alter table lost_items enable row level security;
revoke all on lost_items from anon, authenticated;
grant select, insert, update, delete on lost_items to service_role;
-- 拾得した時刻（任意。'HH:MM'。1件ごとの貼り紙・テナントへのメールに「14:30ごろ」と出す。2026-12-23 追加。マイグレーション add_lost_items_found_time）
alter table lost_items add column if not exists found_time text;
