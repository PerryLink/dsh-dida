# dsh-dida

> Manage TickTick tasks right from the session header—filter, quick-add, complete, reschedule, drag-reorder, and hand tasks to 11 agent tools.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-dida/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-dida/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-dida?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-dida) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-dida?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-dida?ref=badge)

```sh
dsh plugin --profile web add dsh-dida
```

> Community plugin, unaffiliated with DeepSeek. Canonical repository: [PerryLink/dsh-dida](https://github.com/PerryLink/dsh-dida) ([Gitee mirror](https://gitee.com/perrylink/dsh-dida)). The legacy `@perrylink/dsh-ticktick` package is deprecated.

![Real DSH Web UI screenshot: dsh-dida TickTick task panel open in a live session header](docs/assets/dsh-dida-hero-real.png)

*Real DSH Web UI capture (2026-12-13, DSH `dsh-v0.3.0-rc.1`): TickTick task panel open in the session header.*

<!-- automd:npm-downloads -->
> npm total downloads: **3,554** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-dida); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Introduction

`dsh-dida` is a TickTick (Dida365) task bridge for DeepSeek Harness. It adds an interactive task panel to the Web session header, a live-editable configuration card on the Plugins page, 11 `ticktick_*` agent tools, and a typed `TicktickService` over the official TickTick MCP endpoint (`https://mcp.dida365.com`). All reads and writes go directly to your TickTick cloud account with no local task database.

## Quick Start

1. Install the plugin into your Web profile and restart `dsh web`:

```sh
dsh plugin --profile web add dsh-dida
```

2. Obtain a `dp_` API token from TickTick Web (Avatar → Settings → Account & Security → API Token) and supply it via any of three sources (highest priority first):
   - Secret `token` field on **Plugins → TickTick → Configure** (live-editable)
   - `DIDA365_TOKEN` environment variable
   - Token file (default `$DSH_HOME/.ticktick-token`)
3. Click the `ticktick` button in the session header or call `ticktick_lists` in chat to verify connectivity.

## Core Capabilities

- **Session-Header Task Panel**: List filtering, open/completed switching, full-text search, quick-add with optional due date, completion toggle, confirmed delete, overdue/today/tomorrow chips, drag-and-drop reordering, and inline one-step token paste when unconfigured.
- **11 `ticktick_*` Agent Tools**: Cover status, lists, open/completed tasks, create, batch add, complete, delete, due-date updates, reordering, and search—automatically available in Code Mode.
- **Hot Token Reload & Protected Task Guard**: Re-reads the Bearer token on every request and resets the client on HTTP 401 so token rotation requires no restart; `protectedTaskIds` blocks mutating calls before any network request.
- **Upstream Workarounds**: Automatically works around TickTick MCP `update_task` project errors (move to Inbox → update → move back) and surfaces per-list validation warnings without silently dropping data.

## How It Works

![dsh-dida architecture: session-header panel, 11 agent tools, and config card funnel through TicktickService guardrails and a streamable-HTTP MCP client to the official TickTick endpoint](docs/assets/dsh-dida-flow-v5-light.svg)

The browser panel (`ctx.remote.ticktick.*`), config card (`ctx.configForms`), and agent tools (`ctx.tools`) all delegate to a single `TicktickService` backed by a minimal streamable-HTTP MCP client speaking to `https://mcp.dida365.com`.

## Commands, Tools & UI

| Surface | Kind | Purpose |
|---|---|---|
| `ticktick` Panel | Session-header UI | Filter lists, quick-add, complete, delete, reschedule, drag-reorder, and check status |
| Configure Card | Plugins page form | Live-edit secret token, token file, endpoint, and protected IDs; test or clear credentials |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | Read-only tools | Inspect connection status, all lists, and open tasks with per-list warnings |
| `ticktick_completed` / `ticktick_search` | Read-only tools | Query recently completed tasks (30-day default) and run full-text search |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | Mutating tools | Create single or batched tasks and mark tasks complete |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | Mutating tools | Delete tasks, set or clear due dates, and assign integer `sortOrder` |

## Configuration

The 6 most common configuration keys are listed below. For all 16 keys (including 11 raw MCP tool name pins), see [docs/configuration.md](docs/configuration.md).

| Key | Default | Description |
|---|---|---|
| `token` | `''` | Secret Bearer token on the config card (highest priority, live-editable) |
| `tokenFile` | `''` | Path to a single-line token file (empty defaults to `$DSH_HOME/.ticktick-token`) |
| `mcpUrl` | `'https://mcp.dida365.com'` | Official TickTick MCP endpoint URL |
| `toolCallTimeoutMs` | `30000` | Per-call `tools/call` timeout in milliseconds (1000–300000) |
| `protectedTaskIds` | `[]` | Task IDs rejected by all mutating calls before hitting the network |
| `tools.projects` | `''` | Raw MCP tool name pin for lists (leave `tools.*` empty for auto-discovery) |

## Security Boundaries, Permissions & Known Limitations

- **Declared Permissions**: `browser:local-storage`, `settings:read`, `settings:write`, `network:https://mcp.dida365.com`; `dsh.capabilities` declares `network:egress` and `tools:register`.
- **Credential Hygiene**: Tokens stay local in host settings or your token file and are sent only as Bearer headers to `mcp.dida365.com`; the config form marks `token` with `role('secret')` so the host masks it on readback.
- **Endpoint Scope**: International TickTick MCP endpoints are untested; re-verify `list_completed_tasks_by_date`, `search`, and `batch_add_tasks` against live tokens with `probes/probe-queries.mjs` before release.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Client `web` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensions & Advanced Usage

- **Guard Critical Milestones**: Add high-value task IDs to `protectedTaskIds` so neither the model nor accidental UI clicks can mutate or delete them.
- **Plugins Config Card**: Open **Plugins → Dida → Configure** to test connectivity or clear stored credentials in one click (captured in `docs/assets/dsh-dida-config-real.png`).

## FAQ

**Q: Do I need to restart DSH after rotating my TickTick API token?**
No. Tokens are re-read on every request and HTTP 401 responses automatically reset the MCP client.

**Q: Does uninstalling leave local task data behind?**
No. All tasks live in your TickTick cloud account; click **Clear Credentials** on the Configure card before removing the plugin to erase the saved token.

## Ecosystem & Interoperability

`dsh-dida` is part of the PerryLink DSH plugin family and pairs smoothly with memory, scheduling, and workflow plugins. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
