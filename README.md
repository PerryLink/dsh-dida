# dsh-dida

> 在会话头部直接管住滴答清单的待办——筛选、快加、完成、改期、拖拽排序，一句话交给 11 个 agent 工具。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-dida/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-dida/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-dida?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-dida?ref=badge)

```sh
dsh plugin --profile web add dsh-dida
```

> 社区插件，与 DeepSeek 官方无关。唯一上游仓库：[PerryLink/dsh-dida](https://github.com/PerryLink/dsh-dida)（[Gitee 镜像](https://gitee.com/perrylink/dsh-dida)）。旧包 `@perrylink/dsh-ticktick` 已弃用。

![DSH Web UI 真实截图：dsh-dida 的 TickTick 任务面板在真实会话头部打开](docs/assets/dsh-dida-hero-real.png)

*DSH Web UI 真实截图（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：会话头部打开的 TickTick 任务面板。*

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,554**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-dida)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 调用 `ticktick_lists` 和 `ticktick_tasks` 查看我的滴答清单与本周待办，按截止日期整理一份优先级列表。

## 简介

`dsh-dida` 是面向 DeepSeek Harness 的滴答清单（TickTick / Dida365）任务桥插件。它在 Web 会话头部挂载交互式任务面板，在插件页提供即时生效的配置卡，并向模型暴露 11 个 `ticktick_*` 工具与类型化 `TicktickService`；所有读写直接经官方滴答 MCP 端点（`https://mcp.dida365.com`）与云端账号多端同步，插件本身不建本地任务库。

## 快速上手

1. 安装插件到 Web profile 并重启 `dsh web`：

```sh
dsh plugin --profile web add dsh-dida
```

2. 在滴答网页版获取 `dp_` 开头的 API 令牌（头像 → 设置 → 账户与安全 → API 令牌），并在以下三处任选其一配置（按优先级从高到低）：
   - 插件页 → TickTick → **Configure** 配置卡的 `token`（secret 字段，即时生效）
   - 环境变量 `DIDA365_TOKEN`
   - 令牌文件（默认 `$DSH_HOME/.ticktick-token`）
3. 点击会话头部的 `ticktick` 按钮打开任务面板，或在对话中调用 `ticktick_lists` 验证连接。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **会话头部任务面板**：支持按清单筛选、未完成/已完成切换、全文搜索、带日期快加、勾选完成、确认删除、截止日期高亮（过期/今天/明天）与拖拽排序；未配置令牌时可直接在面板内一步粘贴保存。
- **11 个 `ticktick_*` Agent 工具**：覆盖连接状态、清单、任务查询、增删改、截止日期、排序、已完成查询、搜索与批量添加，Code Mode 自动可用。
- **令牌热重读与受保护任务门禁**：每次请求动态解析令牌并在 401 时自动重置客户端，轮换令牌无需重启；`protectedTaskIds` 列表中的任务在发出任何网络变更请求前直接被拦截。
- **服务端边界实测兜底**：自动绕行滴答 MCP 对项目内任务直接 `update_task` 的服务端报错（移至收件箱 → 更新 → 移回），对服务端校验失败的异常清单以逐清单警告透传而非静默丢弃。

## 工作原理

![dsh-dida 结构图：会话头部面板、11 个工具与配置卡汇入 TicktickService 三道闸，经 streamable-HTTP MCP 客户端连接官方滴答端点](docs/assets/dsh-dida-flow-v5-light.svg)

浏览器面板通过 `ctx.remote.ticktick.*`（Typert Remote）、配置页通过 `ctx.configForms`、模型工具通过 `ctx.tools` 统一汇入 `TicktickService`，经内置迷你 streamable-HTTP MCP 客户端与 `https://mcp.dida365.com` 通信。

## 命令、工具与界面

| 入口 | 类型 | 作用说明 |
|---|---|---|
| `ticktick` 面板 | 会话头部 UI | 筛选清单、快加、完成、删除、改期、拖拽排序与状态展示 |
| Configure 配置卡 | 插件页配置表单 | 即时修改令牌（secret）、令牌文件、端点与受保护任务 ID，支持测试连接与清除凭据 |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | 只读工具 | 查看连接状态、全部清单与未完成任务（附逐清单警告） |
| `ticktick_completed` / `ticktick_search` | 只读工具 | 查询近 30 天已完成任务与全文搜索 |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | 写入工具 | 单个或批量创建任务、标记任务完成 |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | 写入工具 | 删除任务、设置或清除截止日期、调整 `sortOrder` 排序 |

## 配置

以下列出最常用的 6 个核心配置键；全部 16 个配置键（含 11 个底层 MCP 工具名钉住项）见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `token` | `''` | 配置卡 secret 字段里的 Bearer 令牌（优先级最高，即时生效） |
| `tokenFile` | `''` | 令牌文本文件路径（留空默认 `$DSH_HOME/.ticktick-token`） |
| `mcpUrl` | `'https://mcp.dida365.com'` | 滴答官方 MCP 端点 |
| `toolCallTimeoutMs` | `30000` | 单次 `tools/call` 超时上限（毫秒，1000–300000） |
| `protectedTaskIds` | `[]` | 禁止被任何变更操作修改的任务 ID 列表 |
| `tools.projects` | `''` | 原始 MCP 清单工具名钉住（全部 `tools.*` 留空时自动发现） |

## 安全边界、权限与已知限制

- **声明权限**：`browser:local-storage`、`settings:read`、`settings:write`、`network:https://mcp.dida365.com`；`dsh.capabilities` 为 `network:egress` 与 `tools:register`。
- **凭据安全**：令牌仅存本地设置文档或用户自建令牌文件，仅作为 Bearer 头发送至 `mcp.dida365.com`；配置卡令牌字段带 `role('secret')` 由宿主自动打码。
- **端点限制**：国际版 TickTick MCP 端点尚未实测；`list_completed_tasks_by_date`、`search`、`batch_add_tasks` 契约建议在发布前用真实令牌通过 `probes/probe-queries.mjs` 复验。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 客户端 `web` · 协议 `harness-profile` · 许可证 `Apache-2.0`
<!-- /automd:compat -->

## 扩展与进阶

- **保护关键里程碑任务**：将不可误删或误改的核心任务 ID 加入 `protectedTaskIds`，所有变更工具会在发网前直接拒绝。
- **插件页配置卡预览**：在「Plugins → Dida → Configure」中可随时测试连接或一键清除凭据，见 `docs/assets/dsh-dida-config-real.png`。

## FAQ

**Q：更换滴答 API 令牌后需要重启 DSH 吗？**
不需要。每次请求都会重读令牌，遇到 401 会自动重置客户端连接。

**Q：卸载插件会留下任务数据吗？**
不会。任务数据始终保存在滴答云端，插件不建本地库；卸载前点击配置卡的「清除凭据」即可移除设置中的令牌。

## 生态与互操作

`dsh-dida` 是 PerryLink DSH 插件家族成员，可与记忆、日程与任务编排类插件协同使用。完整 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
