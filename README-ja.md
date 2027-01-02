# dsh-dida

> セッションヘッダーから直接 TickTick（Dida365）のタスクを管理——絞り込み、クイック追加、完了、期日変更、ドラッグ並べ替えと 11 個のエージェントツールを提供。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-dida
```

> コミュニティプラグインであり DeepSeek 公式とは無関係です。正規リポジトリ：`PerryLink/dsh-dida`。旧パッケージ `@perrylink/dsh-ticktick` は非推奨です。

![DSH Web UI 実機スクリーンショット：セッションヘッダーで開いた dsh-dida の TickTick タスクパネル](docs/assets/dsh-dida-hero-real.png)

*DSH Web UI 実機キャプチャ（2026-12-13、DSH `dsh-v0.3.0-rc.1`）：セッションヘッダーで開いた TickTick タスクパネル。*

## 概要

`dsh-dida` は DeepSeek Harness 向けの TickTick（Dida365）タスクブリッジプラグインです。Web セッションヘッダーに対話型タスクパネルを、プラグイン画面に即時反映の設定カードを配置し、モデル向けに 11 個の `ticktick_*` ツールと型付き `TicktickService` を公開します。すべての読み書きは公式 TickTick MCP エンドポイント（`mcp.dida365.com`）経由でクラウドと同期され、ローカルにタスク DB を持ちません。

## クイックスタート

1. Web プロファイルへインストールし `dsh web` を再起動します：

```sh
dsh plugin --profile web add dsh-dida
```

2. TickTick Web（アバター → 設定 → アカウントとセキュリティ → API トークン）で `dp_` から始まる API トークンを取得し、以下のいずれかで設定します（上から高優先）：
   - **Plugins → TickTick → Configure** の secret `token` 欄（即時反映）
   - 環境変数 `DIDA365_TOKEN`
   - トークンファイル（既定 `$DSH_HOME/.ticktick-token`）
3. セッションヘッダーの `ticktick` ボタンを開くか、チャットで `ticktick_lists` を呼び出して接続を確認します。

## 主な機能

- **セッションヘッダーのタスクパネル**：リスト絞り込み、未完了／完了切替、全文検索、期日付きクイック追加、完了切替、確認付き削除、期限チップ（期限切れ／今日／明日）、ドラッグ並べ替えに対応。未設定時はパネル内でトークンを貼り付けて保存可能。
- **11 個の `ticktick_*` エージェントツール**：接続状態、リスト、未完了／完了タスク、作成、一括作成、完了、削除、期日更新、並べ替え、検索を網羅し、Code Mode でそのまま利用可能。
- **トークン動的再読込と保護タスクガード**：毎リクエストでトークンを再読込し HTTP 401 時にクライアントを自動リセットするため再起動不要。`protectedTaskIds` に含まれるタスクはネットワーク送信前に更新を遮断。
- **上流 API 仕様への安全な回避策**：プロジェクト内タスクへの直接 `update_task` エラーを受信箱移動 → 更新 → 元リスト移動で自動回避し、検証失敗リストも静かに破棄せず警告を返却。

## 仕組み

![dsh-dida アーキテクチャ図：パネル・11 ツール・設定カードが TicktickService を経由し streamable-HTTP MCP クライアントで公式 TickTick エンドポイントへ接続](docs/assets/dsh-dida-flow-v5-light.svg)

ブラウザパネル（`ctx.remote.ticktick.*`）、設定カード（`ctx.configForms`）、エージェントツール（`ctx.tools`）がすべて単一の `TicktickService` に集約され、内蔵 streamable-HTTP MCP クライアント経由で `mcp.dida365.com` と通信します。

## コマンド・ツール・UI

| サーフェス | 種別 | 用途 |
|---|---|---|
| `ticktick` パネル | セッションヘッダー UI | リスト絞り込み、クイック追加、完了、削除、期日変更、ドラッグ並べ替え、状態確認 |
| Configure カード | プラグイン設定フォーム | secret トークン、トークンファイル、エンドポイント、保護 ID の即時編集、接続テスト・資格情報消去 |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | 読み取り専用ツール | 接続状態、全リスト、未完了タスク（リスト別警告付き）の取得 |
| `ticktick_completed` / `ticktick_search` | 読み取り専用ツール | 直近 30 日の完了済みタスク取得と全文検索 |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | 更新ツール | 単一／一括タスク作成、タスク完了 |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | 更新ツール | タスク削除、期日設定／解除、`sortOrder` 並べ替え |

## 設定

代表的な 6 個の設定キーを以下に示します。全 16 キーの詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

| キー | 既定値 | 説明 |
|---|---|---|
| `token` | `''` | 設定カードの secret 欄に設定する Bearer トークン（最優先・即時反映） |
| `tokenFile` | `''` | 1 行トークンファイルのパス（空の場合は `$DSH_HOME/.ticktick-token`） |
| `mcpUrl` | `mcp.dida365.com` | 公式 TickTick MCP エンドポイント（既定 HTTPS） |
| `toolCallTimeoutMs` | `30000` | 1 回の `tools/call` タイムアウト上限（ミリ秒、1000–300000） |
| `protectedTaskIds` | `[]` | すべての更新呼び出しを送信前に拒否する保護タスク ID 一覧 |
| `tools.projects` | `''` | 生 MCP リストツール名の固定指定（`tools.*` が空なら自動検出） |

## セキュリティ境界・権限・既知の制限

- **宣言権限**：`browser:local-storage`、`settings:read`、`settings:write`、外部通信先は `mcp.dida365.com` のみ。`dsh.capabilities` は `network:egress` と `tools:register`。
- **資格情報の扱い**：トークンはローカル設定または指定ファイルにのみ保存され、`mcp.dida365.com` への Bearer ヘッダーにのみ送信されます。設定フォームでは `role('secret')` により自動マスクされます。
- **エンドポイント制限**：国際版 TickTick MCP エンドポイントは未検証です。リリース前に実トークンで `probes/probe-queries.mjs` を再確認してください。

## 互換性

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · クライアント `web` · プロトコル `harness-profile` · ライセンス `Apache-2.0`

## 拡張と応用

- **重要マイルストーンの保護**：誤削除・誤更新を防ぎたいタスク ID を `protectedTaskIds` に追加すると、モデルからも UI からも更新前に遮断されます。
- **プラグイン設定カード**：**Plugins → Dida → Configure** からワンクリックで接続テストや資格情報消去を行えます（スクリーンショット：`docs/assets/dsh-dida-config-real.png`）。

## FAQ

**Q：TickTick API トークンをローテーションした後に DSH の再起動は必要ですか？**
不要です。毎リクエストでトークンを再読込し、HTTP 401 応答時に MCP クライアントを自動リセットします。

**Q：プラグインをアンインストールするとローカルにタスクデータが残りますか？**
残りません。タスクはすべて TickTick クラウドに保存されます。削除前に Configure カードの「Clear Credentials」を押すと保存済みトークンも消去できます。

## エコシステムと相互運用

`dsh-dida` は PerryLink DSH プラグインファミリーの一員であり、メモリ・スケジュール・ワークフロー系プラグインと組み合わせて利用できます。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスの下で公開されています。
