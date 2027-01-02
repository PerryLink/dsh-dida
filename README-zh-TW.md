# dsh-dida

> 在對話工作階段標頭直接管理滴答清單待辦——篩選、快加、完成、改期、拖曳排序，並交由 11 個 Agent 工具協作。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-dida
```

> 社群外掛，與 DeepSeek 官方無關。唯一上游倉庫：`PerryLink/dsh-dida`。舊套件 `@perrylink/dsh-ticktick` 已棄用。

![DSH Web UI 真實截圖：dsh-dida 的 TickTick 任務面板於工作階段標頭開啟](docs/assets/dsh-dida-hero-real.png)

*DSH Web UI 真實截圖（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：工作階段標頭開啟的 TickTick 任務面板。*

## 簡介

`dsh-dida` 是面向 DeepSeek Harness 的滴答清單（TickTick / Dida365）任務橋外掛。它在 Web 工作階段標頭掛載互動式任務面板，在外掛頁提供即時生效的設定卡，並向模型暴露 11 個 `ticktick_*` 工具與型別化 `TicktickService`；所有讀寫均經官方滴答 MCP 端點（`mcp.dida365.com`）與雲端帳號多端同步，外掛本身不建立本地任務資料庫。

## 快速上手

1. 安裝外掛至 Web profile 並重新啟動 `dsh web`：

```sh
dsh plugin --profile web add dsh-dida
```

2. 於滴答網頁版取得 `dp_` 開頭的 API 權杖（頭像 → 設定 → 帳戶與安全 → API 權杖），並依優先順序擇一設定：
   - 外掛頁 → TickTick → **Configure** 設定卡的 `token`（secret 欄位，即時生效）
   - 環境變數 `DIDA365_TOKEN`
   - 權杖檔案（預設 `$DSH_HOME/.ticktick-token`）
3. 點擊工作階段標頭的 `ticktick` 按鈕開啟任務面板，或在對話中呼叫 `ticktick_lists` 驗證連線。

## 核心能力

- **工作階段標頭任務面板**：支援依清單篩選、未完成/已完成切換、全文搜尋、帶日期快加、勾選完成、確認刪除、截止日期標示（逾期/今天/明天）與拖曳排序；未設定權杖時可於面板內一步貼上儲存。
- **11 個 `ticktick_*` Agent 工具**：涵蓋連線狀態、清單、未完成/已完成任務查詢、新增、批次新增、完成、刪除、截止日期、排序與搜尋，Code Mode 自動可用。
- **權杖熱重讀與受保護任務閘門**：每次請求動態讀取權杖並在 401 時自動重設用戶端，輪替權杖免重啟；`protectedTaskIds` 清單內的任務會在送出任何網路變更請求前被直接攔截。
- **上游端點邊界兜底**：自動繞過滴答 MCP 對專案內任務直接 `update_task` 的伺服器錯誤（移至收件匣 → 更新 → 移回），並逐清單透傳驗證警告而非靜默丟棄。

## 工作原理

![dsh-dida 結構圖：工作階段標頭面板、11 個工具與設定卡匯入 TicktickService 三道閘，經 streamable-HTTP MCP 用戶端連線官方滴答端點](docs/assets/dsh-dida-flow-v5-light.svg)

瀏覽器面板透過 `ctx.remote.ticktick.*`（Typert Remote）、設定頁透過 `ctx.configForms`、模型工具透過 `ctx.tools` 統一匯入 `TicktickService`，再經內建 streamable-HTTP MCP 用戶端與 `mcp.dida365.com` 通訊。

## 指令、工具與介面

| 入口 | 類型 | 說明 |
|---|---|---|
| `ticktick` 面板 | 工作階段標頭 UI | 清單篩選、快加、完成、刪除、改期、拖曳排序與狀態顯示 |
| Configure 設定卡 | 外掛頁表單 | 即時修改 secret 權杖、權杖檔案、端點與受保護任務 ID，支援測試連線與清除憑證 |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | 唯讀工具 | 查看連線狀態、全部清單與未完成任務（附逐清單警告） |
| `ticktick_completed` / `ticktick_search` | 唯讀工具 | 查詢近 30 天已完成任務與全文搜尋 |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | 寫入工具 | 單筆或批次建立任務、標記任務完成 |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | 寫入工具 | 刪除任務、設定或清除截止日期、調整 `sortOrder` 排序 |

## 設定

下表列出最常用的 6 個核心設定鍵；完整 16 個設定鍵見 [docs/configuration.md](docs/configuration.md)。

| 設定鍵 | 預設值 | 說明 |
|---|---|---|
| `token` | `''` | 設定卡 secret 欄位的 Bearer 權杖（優先權最高，即時生效） |
| `tokenFile` | `''` | 權杖文字檔路徑（留空預設 `$DSH_HOME/.ticktick-token`） |
| `mcpUrl` | `mcp.dida365.com` | 滴答官方 MCP 端點（預設 HTTPS） |
| `toolCallTimeoutMs` | `30000` | 單次 `tools/call` 逾時上限（毫秒，1000–300000） |
| `protectedTaskIds` | `[]` | 禁止被任何變更操作修改的任務 ID 清單 |
| `tools.projects` | `''` | 原始 MCP 清單工具名釘選（全部 `tools.*` 留空時自動探索） |

## 安全邊界、權限與已知限制

- **宣告權限**：`browser:local-storage`、`settings:read`、`settings:write`、外部網路僅限 `mcp.dida365.com`；`dsh.capabilities` 宣告 `network:egress` 與 `tools:register`。
- **憑證安全**：權杖僅存於本地設定或使用者自建權杖檔，僅作為 Bearer 標頭送往 `mcp.dida365.com`；設定卡權杖欄位標記 `role('secret')` 由宿主自動遮罩。
- **端點限制**：國際版 TickTick MCP 端點尚未實測；發布前建議以真實權杖執行 `probes/probe-queries.mjs` 複驗查詢契約。

## 相容性

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 用戶端 `web` · 協定 `harness-profile` · 授權 `Apache-2.0`

## 擴展與進階

- **保護關鍵里程碑任務**：將不可誤刪或誤改的任務 ID 加入 `protectedTaskIds`，所有變更工具會在發送網路請求前直接拒絕。
- **外掛頁設定卡**：於「Plugins → Dida → Configure」可隨時測試連線或一鍵清除憑證（截圖見 `docs/assets/dsh-dida-config-real.png`）。

## FAQ

**Q：更換滴答 API 權杖後需要重啟 DSH 嗎？**
不需要。每次請求均會重讀權杖，遇到 HTTP 401 會自動重設 MCP 用戶端連線。

**Q：移除外掛會留下本地任務資料嗎？**
不會。任務資料始終存放於滴答雲端，外掛不建本地資料庫；移除前於設定卡點擊「清除憑證」即可刪除儲存的權杖。

## 生態與互操作

`dsh-dida` 屬於 PerryLink DSH 外掛家族，可與記憶、日程與任務編排外掛協同使用。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install
pnpm run check
```

基於 [Apache-2.0](LICENSE) 授權開源。
