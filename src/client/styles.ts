/**
 * Scoped stylesheet for the TickTick panel. Standalone bundles cannot use
 * the in-repo CSS-module pipeline, so one inline <style> element carries the
 * panel's scoped classes (tkt-* prefix).
 *
 * @module dsh-ticktick/client/styles
 */

const TICKTICK_CSS = `
.tkt-anchor { position: relative; }
.tkt-button { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; }
/* Portal-mounted into <body>: the host's session header clips the title
   cluster with overflow: clip, so the popup cannot live under .tkt-anchor.
   Its viewport coordinates and height cap arrive inline from the trigger
   rect; the values here are the fallback for a fixed-positioned panel. */
.tkt-panel {
  position: fixed; z-index: 1200;
  width: 320px; max-height: 70vh; overflow: auto;
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #fff)); color: var(--dsw-alias-label-primary, #222);
  border: 1px solid var(--dsw-alias-border-l2, #d0d0d0); border-radius: 8px;
  box-shadow: var(--dsw-elevation-prominent, 0 8px 24px rgba(0,0,0,.15)); padding: 10px; font-size: 13px;
}
.tkt-row { display: flex; align-items: center; gap: 8px; padding: 6px 2px; border-bottom: 1px solid var(--dsw-alias-border-l2, #eee); }
.tkt-row.dragging { opacity: .45; }
.tkt-title { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tkt-title.done { text-decoration: line-through; opacity: .6; }
.tkt-chip { font-size: 11px; padding: 1px 6px; border-radius: 8px; white-space: nowrap; }
.tkt-chip.today { background: var(--dsw-alias-state-business-tertiary, #e3f2fd); color: var(--dsw-alias-state-business-primary, #1565c0); }
.tkt-chip.tomorrow { background: var(--dsw-alias-state-success-tertiary, #e8f5e9); color: var(--dsw-alias-state-success-primary, #2e7d32); }
.tkt-chip.overdue { background: var(--dsw-alias-state-error-tertiary, #ffebee); color: var(--dsw-alias-state-error-primary, #c62828); }
.tkt-chip.later { background: var(--dsw-alias-bg-layer-2, #f5f5f5); color: var(--dsw-alias-label-secondary, #616161); }
.tkt-list { background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #fff)); }
.tkt-input { width: 100%; box-sizing: border-box; padding: 6px 8px; background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, inherit); border: 1px solid var(--dsw-alias-border-l3, #d0d0d0); border-radius: 6px; }
.tkt-select { padding: 4px 6px; background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, inherit); border: 1px solid var(--dsw-alias-border-l3, #d0d0d0); border-radius: 6px; }
.tkt-warning { margin: 6px 0; padding: 6px 8px; background: var(--dsw-alias-state-warn-tertiary, #fff8e1); color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary, #8d6e63)); border-radius: 6px; font-size: 12px; }
.tkt-error { margin: 6px 0; padding: 6px 8px; background: var(--dsw-alias-state-error-tertiary, #ffebee); color: var(--dsw-alias-state-error-primary, #c62828); border-radius: 6px; font-size: 12px; }
.tkt-iconbtn { border: none; background: transparent; cursor: pointer; padding: 2px 4px; font-size: 13px; color: var(--dsw-alias-label-secondary, #666); }
.tkt-iconbtn:hover { color: var(--dsw-alias-label-primary, #222); }
.tkt-date { background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, inherit); border: 1px solid var(--dsw-alias-border-l3, #d0d0d0); border-radius: 6px; font-size: 12px; padding: 2px 4px; }
`

/**
 * Install the scoped stylesheet once per plugin fiber.
 * @returns the effect disposer that removes the style element.
 */
export function installPanelStyles(): () => void {
  const style = document.createElement('style')
  style.setAttribute('data-dsh-ticktick', '')
  style.textContent = TICKTICK_CSS
  document.head.appendChild(style)
  return () => { style.remove() }
}
