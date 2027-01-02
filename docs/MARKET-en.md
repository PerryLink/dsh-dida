# dsh-dida — TickTick Task Bridge

Manage TickTick (Dida365) tasks directly from the DeepSeek Harness session header—filter lists, quick-add, complete, reschedule, and drag-reorder—backed by 11 `ticktick_*` agent tools.

## Highlights

- **Session-Header Task Panel**: Switch open/completed views, search tasks, quick-add with due dates, drag-reorder, and paste an API token inline when unconfigured.
- **11 Agent Tools**: Full coverage for status, lists, open/completed tasks, search, single/batch creation, completion, deletion, due-date updates, and reordering.
- **Hot Token Reload & Protected Tasks**: Re-reads tokens per request, resets on HTTP 401 without restart, and blocks mutations to `protectedTaskIds` before any network call.

## 30-Second Quick Start

1. Install: `dsh plugin --profile web add dsh-dida`, then restart `dsh web`.
2. Create a `dp_` API token in TickTick Web and configure it via **Plugins → TickTick → Configure** (`token`), `DIDA365_TOKEN`, or `$DSH_HOME/.ticktick-token`.
3. Click `ticktick` in the session header or call `ticktick_lists` in chat.

## Security Boundaries & Permissions

- Declared permissions: `browser:local-storage`, `settings:read`, `settings:write`, and network egress restricted to the official TickTick MCP endpoint `mcp.dida365.com`.
- Tokens remain local, are masked via `role('secret')` in settings, and no local task database is created.
- International TickTick MCP endpoints are untested; click **Clear Credentials** on the Configure card before uninstalling to remove saved tokens.
