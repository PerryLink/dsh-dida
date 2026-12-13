/**
 * The configuration-form contract this browser half consumes, declared
 * structurally.
 *
 * The runtime face belongs to `@deepseek-ai/dsh-client-ui-settings`, but the
 * settings surface moved across harness lines — the per-namespace
 * `ctx.settingsScope` service is gone, `ctx.configForms.get(entryId)` replaced
 * it, and the `plugins.row.config` render prop stopped being the live form
 * itself: on 0.3.0 the page owner supplies a `{ state, mutate }` value while
 * earlier lines passed the `ConfigForm` instance (`getSnapshot`/`subscribe`/
 * `mutate`). A standalone bundle may not take a value import from a plugin
 * package, so both shapes are declared locally and the card normalizes over
 * them; the page owner passes its own instance, which satisfies one of them
 * exactly.
 *
 * @module dsh-ticktick/client/config-form
 */

/** JSON-shaped value a settings field can carry. */
export type TicktickJsonValue = string | number | boolean | null | TicktickJsonValue[] | { [key: string]: TicktickJsonValue }

/** One path-addressed edit: `set` writes at the path, `unset` removes it. */
export type TicktickPathOp =
  | { op: 'set'; path: string[]; value: TicktickJsonValue }
  | { op: 'unset'; path: string[] }

/** One schema-declared secret slot. The VALUE never leaves the Host. */
export interface TicktickSecretView {
  /** Path from the section root to the removed field. */
  path: string[]
  /** Whether the slot currently holds a value. */
  set: boolean
}

/**
 * Accepted Host values for one profile entry, plus the redaction ledger.
 *
 * The required members are the ones both host lines publish; `status`,
 * `base`, `user`, and `secrets` arrived or left across lines and are read
 * defensively. `secrets` is absent on the 0.3.0 page form (the page owner
 * hands over a plain snapshot), which is why the card accepts an injected
 * `tokenConfigured` probe as the fallback for the stored-secret indicator.
 */
export interface TicktickFormSnapshot {
  /** Readiness of the namespace section; older lines omit it. */
  status?: 'loading' | 'ready' | 'unavailable'
  /** Last accepted schema-resolved section; `undefined` before the first acceptance. */
  value: Record<string, unknown> | undefined
  /** Composition layer the Host resolved `value` over, when the owner declared one. */
  base?: unknown
  /** Raw user layer as stored, when one exists. */
  user?: unknown
  /** Every schema-declared secret slot with its configured state. */
  secrets?: readonly TicktickSecretView[]
  /** Namespace revision fencing the next write. */
  revision?: number | undefined
  /** Whether the Host document accepts writes. */
  writable?: boolean
}

/** One atomic namespace mutation: ordered operations share one revision fence. */
export type TicktickMutate = (ops: readonly TicktickPathOp[], expectedRevision?: number) => Promise<boolean>

/**
 * The 0.3.0 page-owner face: a plain accepted-value snapshot plus the write
 * queue. `state` is replaced by the page owner on every settings change, so
 * the card reads it during render and needs no subscription.
 */
export interface TicktickPageForm {
  /** Accepted Host values, replaced whenever the namespace changes. */
  readonly state: TicktickFormSnapshot
  /** Queue one atomic namespace mutation; true for Host acceptance. */
  readonly mutate: TicktickMutate
}

/**
 * The pre-0.3 page-owner face: the live `ConfigForm` instance, read through
 * `getSnapshot` and observed through `subscribe`.
 */
export interface TicktickLegacyForm {
  /** @returns the current sync snapshot. */
  getSnapshot(): TicktickFormSnapshot
  /**
   * Observe snapshot replacements.
   * @param listener - invoked after each snapshot change.
   * @returns the disposer removing this listener.
   */
  subscribe(listener: () => void): () => void
  /** Queue one atomic namespace mutation; true for Host acceptance. */
  mutate: TicktickMutate
}

/** Either host line's page-owner form. */
export type TicktickForm = TicktickPageForm | TicktickLegacyForm

/** The `ctx.configForms.get()` service face: a live form plus single-field helpers. */
export type TicktickFormController = TicktickLegacyForm & {
  /** Queue one field write inside the namespace section. */
  set(field: string, value: unknown): Promise<boolean>
  /** Queue one field clear so it re-inherits the composition layer. */
  unset(field: string): Promise<boolean>
}

/**
 * Read the accepted snapshot from either host line's form.
 * @param form - the page-owner form.
 * @returns the current snapshot.
 */
export function formSnapshot(form: TicktickForm): TicktickFormSnapshot {
  return 'state' in form ? form.state : form.getSnapshot()
}

/**
 * Observe snapshot replacements on the form line that publishes them.
 *
 * The 0.3.0 page form carries a plain value that the page owner replaces and
 * re-renders the page for, so there is nothing to subscribe to and the
 * disposer is a no-op.
 * @param form - the page-owner form.
 * @param listener - invoked after each snapshot change.
 * @returns the disposer removing this listener.
 */
export function formSubscribe(form: TicktickForm, listener: () => void): () => void {
  return 'state' in form ? () => {} : form.subscribe(listener)
}
