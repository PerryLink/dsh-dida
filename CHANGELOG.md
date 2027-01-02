# Changelog

## [Unreleased]

## [0.2.21] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.20] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.19] - 2026-12-26

- feat(dsh-0.4): add optional ctx.credentials token lookup with backward-compatible fallback

## [0.2.18] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.17] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.16] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.15] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.2.14] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.13] - 2026-12-15

### Fixed

- Docs/assets: refreshed the flow-v5 diagram version for 0.2.13.
- Docs: verified-host row in all five READMEs points to `dsh-v0.3.0-rc.1` (2026-12-12); host pin and checkout aligned to `0.3.0-rc.1`.
- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.12] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.

## [0.2.11] - 2026-12-13

### Fixed

- **The configuration page renders on DeepSeek Harness 0.3.0-rc.1.** The host replaced the `plugins.row.config` render prop's value: the page owner now hands over a `ConfigPageForm` of shape `{ state, mutate }` (a plain accepted-value snapshot plus the write queue), while the plugin still called the pre-0.3 live form's `form?.getSnapshot()` / `form.subscribe()`. The page threw `TypeError: form?.getSnapshot is not a function`, the slot rendered an empty `[data-slot-error="plugins.row.config"]`, and the whole Dida row page was unusable. `src/client/config-form.ts` now declares both host lines and the card normalizes over them (`formSnapshot`/`formSubscribe`); the legacy live form still subscribes and re-seeds, and the 0.3.0 form reads its snapshot during render. The stored-token label on the 0.3.0 line asks the Host's `ticktick/status` read (the page snapshot carries no secret ledger). Regression: `tests/settings-card.spec.tsx` renders both form shapes, seeds the accepted values, and asserts the single path-addressed `mutate` save.
- **The task panel is no longer clipped by the host's session header.** On 0.3.0 the title cluster computes `overflow: clip`, so the popup mounted under `button.tkt-button` with a correct bounding box but was painted nowhere (the earlier real-capture noted this as a blocked surface). The panel now portals into `<body>` as a fixed-positioned popover placed from the trigger's viewport rect, with height capped to the remaining viewport; outside-pointer, Escape, scroll, and resize dismiss it, and a click on the trigger still toggles instead of being eaten by outside-dismiss. The anchor no longer contains `.tkt-panel`, so no ancestor's clipping can crop it. Regression: `tests/panel-portal.spec.tsx` pins the portal parent, the fixed placement, and every dismissal path.

### Changed

- **Both real screenshots are re-captured after the fixes.** `docs/assets/dsh-dida-hero-real.png` now shows the TickTick task panel open over a real session header, and the new `docs/assets/dsh-dida-config-real.png` shows the Plugins Configure page with its five form controls; all five READMEs, `screenshots.json`, and `capture.json` describe the real surfaces (1440×900, `dsh-v0.3.0-rc.1`, 2026-12-13), and `capture.json#blockedSurfaces` is empty again.

## [0.2.10] - 2026-12-13

### Changed

- **The README hero is now a real DSH Web UI screenshot.** `docs/assets/dsh-dida-hero-real.png` is a 1440×900 framebuffer capture of the Plugins page on `dsh-v0.3.0-rc.1` (2026-12-13) with the Dida plugin installed and enabled; all five READMEs reference it and label it as a real screenshot instead of the synthetic banner. The old synthetic hero WebPs stay in `docs/assets/` but are no longer referenced. `screenshots.json` and `capture.json` now record `real: true`, the capture command, the Playwright selector, and the two host-side limitations observed while capturing: the session-header popup mounts but is clipped by the 0.3.0-rc.1 title cluster, and the Plugins Configure page throws `form?.getSnapshot is not a function` against the 0.3.0 host form API. No code/API change.

## [0.2.4] - 2026-12-09

### Fixed

- **Task text now carries the task id (issue #12).** `ticktick_tasks`, `ticktick_search`, `ticktick_completed` and the `ticktick_add` echo rendered `${title} [${projectId}] due ${due}` with no id, so an agent could read a task but could not address it with `ticktick_complete`, `ticktick_delete`, `ticktick_due` or `ticktick_reorder` — those tools require the id. Every row now starts with `id=<task id>` and keeps the project id. `tests/tools.spec.ts` parses the id out of the rendered list and feeds it to the complete/delete tools. The old repository closed #12 as not_planned four seconds before archiving, without a fix; this release carries the fix in the successor.

### Changed

- **0.2.4 is also the npm release of 0.2.3.** 0.2.3 was tagged and released on GitHub on 2026-12-05 (DSH 0.2.3-alpha.4 compatibility) but never reached npm: the manual `release` workflow (`workflow_dispatch` on a `v*` tag) was not run for that tag, and the last successful publish was v0.2.1 on 2026-11-22. npm `latest` therefore stayed at 0.2.1; 0.2.4 publishes the 0.2.3 docs/locale/package changes together with the #12 fix.
- `dsh.dshWorkshop.compatibility.dshVersions` (both the nested and the top-level copy) now lists `0.2.3-alpha.4`; the README compatibility table is aligned with the alpha.4 verification stamp in all five editions.
- All five READMEs now state the token-file boundary: the file is user-created and user-written (`$DSH_HOME/.ticktick-token` by default), the plugin only reads it and never changes its permissions, and `chmod 600` is recommended on POSIX (Windows: tighten the ACL with `icacls`).

## [0.1.22] - 2026-10-23

### Fixed

- **The client Remote namespace mounts on 0.2.1-rc.2 again (issue #3).** The wire method `ticktick/remove` collided with `RemoteNamespaceService.prototype.remove` (the gateway's bookkeeping disposer), so `assertMethodAvailable` rejected the contribution before any namespace fiber existed and the client entry never activated — the GUI crash dialog only ever showed `phase: running`. The endpoint is now `ticktick/removeTask`; `implementation: 'remove'` keeps host dispatch on `TicktickService.remove`, and the stable wire id `dsh-ticktick#ticktick/remove` is unchanged. The panel API still exposes `remove` to components. Added a regression test that rejects any wire method reserved by the namespace service.

## [0.1.21] - 2026-10-22

### Fixed

- **The nested `dsh.dshWorkshop.compatibility` block now matches the canonical manifest (issue #3).** The copy under `dsh.dshWorkshop` still listed only `0.1.7-rc.1` / `0.1.7-rc.2`, so a consumer reading that path concluded `0.2.1-rc.2` was unsupported while the top-level `dshWorkshop.compatibility` accepted it. Both blocks now carry the same five-line `dshVersions` timeline. No runtime code change; the client-mount investigation continues in the issue.

## [0.1.20] - 2026-10-18

### Changed

- Move `tsdown`/`typescript` (and `@types/react` where present) from runtime dependencies to devDependencies. Git installs still build: pnpm installs devDependencies for a git dependency and runs `prepare`; npm tarballs ship the built `lib/`. The runtime tree no longer carries the build chain.

## [0.1.19] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the test run; `screenshots.json` is an object array and `capture.json` records the command.

## [0.1.18] - 2026-10-18

### Changed

- Compatibility: `engines.dsh` -> `>=0.2.1-0 <0.3.0`; devDependencies to `0.2.1-rc.2`; add `@deepseek-ai/dsh-working-directory`; `dshVersions` includes `0.2.1-rc.2`. The shipped client is already a `__ModuleLoader__` factory.

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.17] - 2026-10-10

### Fixed

- Publish with `npm publish` instead of `pnpm publish`.

  pnpm's publish omits the README and a gitHead from the packument, so the registry
  stored an empty readme and the package page showed no documentation at all.
  Both symptoms are known upstream: pnpm#12966 and pnpm#3373.


## [0.1.16] - 2026-10-10

### Changed

- The README now carries the terminal demo and an animated version of it: the same
  real run, shown assembling line by line. The static image stays as the primary
  one, because a crawler or an assistant can read a PNG and cannot read a GIF.

  Both frames are that plugin's own output — the card is generated by running its
  code over its own fixture, not drawn by hand.


## [0.1.15] - 2026-10-05

### Changed

- Correct the release date in the previous section, which was stamped with the literal string `undefined` by the release stamper. No content or behaviour change; the version is bumped only because npm will not republish an existing version.


## [0.2.9] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.8] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.7] - 2026-12-13

### Fixed

- 修复 client bundle 注册 id 与包名不一致，面板可挂载：`lib/client.js` 的 `__ModuleLoader__.load({ id })` 仍写着旧包名 `@perrylink/dsh-ticktick`，而宿主按 boot graph 行 id（即 npm 包名 `dsh-dida`）认领 bundle，加载时抛 `loaded without registering "dsh-dida"`，于是会话头部的滴答面板在 0.2.2 与 0.3.0 线上都从未挂载。`tsdown.config.ts` 的 `PLUGIN_ID` 改回包名；`verify-artifacts` 的期望 banner 改从 `package.json#name` 推导，并新增离线断言 `check-bundle-id`（执行 bundle 捕获 `load()` 的 id 再与包名比对），随 `pnpm run verify:artifacts` 在 CI 运行。

## [0.2.6] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.14] - 2026-10-04

undefined

## [0.1.13] - 2026-10-04


### Changed

- Host pins move to `0.2.1-alpha.1`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.2.1-alpha.1`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.2.1-alpha.1`, and the compatibility baseline in every README records the `dsh-v0.2.1-alpha.1` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) gain the `|| >=0.2.0-0 <0.3.0 || >=0.2.1-0 <0.3.0` clauses: the previous upper bound was `<0.2.0`, which under semver rejects every 0.2.x host, so the probe host itself was not installable. Nothing was narrowed — the `0.1.x` clauses are unchanged, in place and in order.

## [0.1.12] - 2026-09-25

### Changed

- Host pins move to `0.1.7-rc.2`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.1.7-rc.2`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.1.7-rc.2`, and the compatibility baseline in every README records the `dsh-v0.1.7-rc.2` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) are deliberately **unchanged** — they already admit `0.1.7-rc.2`, and a range is what the manifest accepts, not what has been tested.

## [0.1.11] - 2026-09-24
### Changed

- Host pins move to `0.1.7-rc.1`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.1.7-rc.1`, the `pnpm-lock.yaml` graph is regenerated, `dshWorkshop.compatibility.dshVersions` appends `0.1.7-rc.1`, the monthly Compat workflow and the CI probe install the `0.1.7-rc.1` host, and the compatibility baseline in every README records `dsh-v0.1.7-rc.1`. The declared host ranges (`engines.dsh` and the `peerDependencies` union) are deliberately **unchanged** — they already admit `0.1.7-rc.1`, and a range is what the manifest accepts, not what has been tested.

## [0.1.10] - 2026-09-23

### Changed

- **Re-verified against the `0.1.7-alpha.2` host; the `@deepseek-ai/dsh-*` host pins move to `0.1.7-alpha.2`.** The `alpha.2` wave removes nothing this plugin consumes: the published type surface of every host package it resolves is either byte-identical to `0.1.7-alpha.1` (`@deepseek-ai/cordis` `4.0.3`≡`4.0.4`, `@deepseek-ai/schemastery` `3.18.3`≡`3.18.4`) or strictly additive (`ToolDefinition.projectContent?`, `ClientModuleLoader.importError()`, six added `dsh-client-locale` keys). The wave's only removals are internals no plugin in this family references — `dsh-subprocess-local` privates and its non-entry `bindManagedProcess`, `dsh-client-web` `assertEntriesActive`, `dsh-app-boot`'s `unhandledRejection` event, `dsh-client-ui-plugin-manager` `apply()`, a refined `dsh-client-ui-primitives` `CodeBlock` signature, and the `diff.files.one`/`diff.files.other` locale key pair. Both rulers therefore stay green on the moved pin: `typecheck` against the checkout, `typecheck:ci` against the published `0.1.7-alpha.2` faces.
- The declared host range is deliberately **unchanged**. It already admits `0.1.7-alpha.2` (`0.1.7-alpha.2` satisfies the `>=0.1.7-0 <0.2.0` clause), and the family convention keeps peer ranges wider than the verified line rather than narrowing them to it; a range is what the manifest accepts, not what has been tested.
- Repo documentation (`AGENTS.md`), the workspace graph pin (`pnpm-workspace.yaml`) and the published-line workflow pins move with the manifest, so no file still claims the previous line.


## [0.1.9] - 2026-09-22

### Changed

- Adapt to DeepSeek Harness `dsh-v0.1.7-alpha.1`, whose settings contract replaced `installSection` wholesale. The plugin now declares its live fields as `Volatile<T>` Config references (`token`, `tokenFile`, `mcpUrl`, `protectedTaskIds` carry `.volatile()`), announces the page with `ctx.settings.configure({ auto: false }, ctx.fiber)`, and reads every live value through `.get()` at the moment of use — so a saved edit is committed into the running reference and applies without a restart. The token is still re-read per request, now from the Config reference instead of a settings-namespace source callback. **The four editable fields are the same four as before**: `toolCallTimeoutMs` and the tool-name pins stay plain, and Schemastery omits a plain field from the generated form, so promoting either one would have invented a new editable surface.
- Migrate the browser half's configuration card from the removed `plugins.item` slot to `plugins.row.config` (key `@perrylink/dsh-ticktick#ticktick`), which is where a bundle row's own configuration belongs: the page opens from the **Configure** control on the TickTick row of the Plugins page. The card takes the page owner's `form` render prop instead of the removed `ctx.settingsScope` service, drops `settingsScope` from its `inject` list (its absence would have left the whole browser half unmounted), and writes path-addressed edits through `form.mutate`.
- Handle the token as a redacted secret end to end. The field keeps `role('secret')`, so the Host omits its value from every form response; the page therefore (a) never renders or caches a stored token — the input reads "already stored — type to replace" and a blank box means "keep", (b) writes field-addressed operations rather than rebuilding the section, because a wholesale replace built from a redacted document would silently delete the stored token, and (c) reports configured-ness from the redaction ledger's `set` flag. The probe result and every error message remain sanitized. No credential value is written to the form, the logs, or the wire.
- Converge the Typert wire codec on its single remaining face. `wireStrict` no longer carries the `schema` field (removed from `TypertCodec`'s strict form, dead code when present, and never consulted by the Loader) and emits only `create: () => schema`, which is the one factory the Typert Loader accepts; a strict codec without it is refused at mount.
- Harden the configuration page's validation: `mcpUrl` now carries `.pattern(/\S/)` and `toolCallTimeoutMs` keeps `.min()`/`.max()`, so an invalid form edit is rejected by the Host before persistence and the loaded value is left untouched — the fail-loud semantic of the removed `installSection` `validate` hook, moved onto the schema. `resolveConfig` still re-judges every default and bound at load.
- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.7-alpha.1` line (= the verified host), replacing `0.1.5-rc.2`, and record `0.1.7-alpha.1` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow and the README compatibility tables follow. `@deepseek-ai/schemastery` moves to `^3.18.3` in both the peer and dev ranges because `.volatile()` is called at runtime while building the schema and `3.18.2` has neither the method nor its type. The peer range narrows to `>=0.1.7-alpha.1 <0.2.0`: that release is the first carrying the contract this build uses, and every earlier line still ships `installSection`, so the old range advertised support the code can no longer provide. `@deepseek-ai/cordis` keeps its wide `^4.0.2` peer floor (its `Volatile` is a type-only import) while devDeps pin `^4.0.3`, and `@deepseek-ai/cosmokit ^1.8.4` is now an explicit devDependency.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.7-alpha.1` and describe where the configuration page lives (Plugins page → the TickTick row → **Configure**) and that its four fields now apply live.

## [0.1.7] - 2026-09-12

### Changed

- Rename the four translated READMEs to `README-<lang>.md`. npm selects the package-page readme as the first markdown file matching its `{README,README.*}` glob (`@npmcli/package-json`, publish path), and that glob order puts `README.<lang>.md` ahead of `README.md` — so npm was serving the Simplified-Chinese file for this package too (measured on 15/15 sampled packages of the family). The new names sit outside the glob, so the English source is served again. No content changed apart from the language-switcher link each translation holds to its siblings, and the repo readme gate still passes. Takes effect with the next release; an already-published version cannot gain a corrected readme retroactively.
- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.2` line and record `0.1.5-rc.2` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.2`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

## [0.1.6] - 2026-09-10

### Changed

- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.1` line and record `0.1.5-rc.1` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.1`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-rc.1` (verified 2026-09-10).

## [0.1.5] - 2026-09-09

### Changed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` and pin the dev/test dependencies to the published `0.1.5-alpha.1` line: adaptation to DeepSeek Harness `dsh-v0.1.5-alpha.1` (session format V3, `ctx.agent` removal, `Inbox` type-only interface); runtime behavior is unchanged for every supported host line.
- Record `0.1.5-alpha.1` in `dshWorkshop.compatibility.dshVersions`.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-alpha.1` (verified 2026-09-09).

## [0.1.4] - 2026-09-07

### Docs

- Fix the DSH plugin badge URL: shields.io rejects the four-segment static badge form with "404 badge not found"; the label now uses the documented double-dash form (`dsh--plugin`), rendering identically; no behavior change.


## [0.1.3] - 2026-09-07

### Fixed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0`: the older `>=0.1.0-rc.8 <0.2.0` band resolved to only the `0.1.0-rc.8` prerelease under registry-driven resolution and broke fresh tarball installs; no behavior change.

### Docs

- Repair the mojibake in the es/pt/hi READMEs, complete their sections, and add the five-language readme-sync gate (`check:readmes`); refresh the support-version wording (GitHub tag `dsh-v0.1.3-alpha.1` leads, npm `0.1.2-rc.1` pin) and the Desktop Market install note; no behavior change.


## [0.1.2] - 2026-09-04

### Changed

- Republish under the scoped npm name `@perrylink/dsh-ticktick`: the bare `dsh-ticktick` name is owned by another account (publish E403), so the package, the bundle-patch row, the client bundle id, and the five-language install commands now carry the scoped name; the plugin id (`ticktick`), settings namespace, tools, and repository stay unchanged.
- Align the devDependency pins to the published dsh `0.1.2-rc.1` line and add the `dshWorkshop` omdsh-workshop-package/v1 intake manifest (carried over from the unreleased 0.1.1).

## [0.1.0] - 2026-09-03

### Added

- TickTick (Dida365) task bridge over the official MCP endpoint: minimal streamable-HTTP MCP client (initialize handshake, session-id and protocol-version carry-over, Retry-After on 429, `isError` surfaced).
- `TicktickService` under the `ticktick` Typert Remote namespace: status, projects, tasks (aggregated with per-list warnings), add (with read-after-write verification), complete, remove, setDue (with the measured move-to-inbox detour for the server-side `update_task` crash), reorder (descending sortOrder semantics), completed (30-day window), search, batchAdd.
- Eleven curated agent tools (`ticktick_status/lists/tasks/add/complete/delete/due/reorder/completed/search/batch_add`) plus a system-prompt usage section; Code Mode calls come free via `output.schema`.
- Session-header task panel (`conversation.session.header.actions`): list filter, undone/completed views, full-text search, quick add, complete, delete with confirm, inline due dates with overdue/today/tomorrow chips, drag reorder (undone, single-list views).
- Plugin settings card (keyed settings slot, key `ticktick`; migrated to the `plugins.item` list slot in 0.1.8): secret token, token file, MCP endpoint, protected task ids; live token re-read with 401-triggered client reset.
- Protected task ids refuse every mutating operation before any wire call.
- Zero-dependency live-endpoint probes (`probes/`) for handshake, CRUD, due-date detour, reorder semantics, and query-tool contract discovery.
- Setup UX: DIDA365_TOKEN env fallback, one-step in-panel token setup with a connection status badge, settings-card Test-connection / Clear-credentials buttons, and CN/International endpoint presets.
- Unit specs: domain normalization, MCP client, service workarounds, drag math, due-date presentation, token resolution.
