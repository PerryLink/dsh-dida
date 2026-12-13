// @vitest-environment jsdom
/**
 * Regression: the `plugins.row.config` page owner changed shape on 0.3.0.
 *
 * The host now passes `{ state, mutate }` (a plain accepted-value snapshot)
 * instead of the live `ConfigForm` (`getSnapshot`/`subscribe`). The card used
 * to call `form?.getSnapshot()` unconditionally and crashed the whole page
 * with `TypeError: form?.getSnapshot is not a function`. These specs pin both
 * host lines: the 0.3.0 page form renders and writes, the legacy live form
 * still subscribes and re-seeds.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createElement as h } from 'react'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { TicktickSettingsCard } from '../src/client/TicktickSettingsCard.tsx'
import {
  formSnapshot, formSubscribe,
  type TicktickLegacyForm, type TicktickPageForm, type TicktickPathOp,
} from '../src/client/config-form.ts'
import type { TicktickProbeResult } from '../src/wire.ts'

afterEach(() => { cleanup() })

/** A probe that never reaches a network: only the Save path is under test. */
const probe = async (): Promise<TicktickProbeResult> => ({ ok: true, toolCount: 11, error: null })

/** The accepted section the page owner serves on 0.3.0. */
const accepted = {
  tokenFile: '/tmp/dida-token',
  mcpUrl: 'https://mcp.dida365.com',
  protectedTaskIds: ['task-a', 'task-b'],
}

describe('page-owner form normalisation', () => {
  it('reads the 0.3.0 snapshot value and ignores a missing subscription', () => {
    const form: TicktickPageForm = { state: { status: 'ready', value: accepted, revision: 7, writable: true }, mutate: async () => true }
    expect(formSnapshot(form).value).toEqual(accepted)
    // The page owner re-renders on change, so there is nothing to subscribe to.
    expect(formSubscribe(form, () => {})).toBeTypeOf('function')
  })

  it('reads the legacy live form and forwards its subscription', () => {
    const listeners = new Set<() => void>()
    const subscribe = vi.fn((listener: () => void) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    })
    const form: TicktickLegacyForm = {
      getSnapshot: () => ({ value: accepted, secrets: [{ path: ['token'], set: true }] }),
      subscribe,
      mutate: async () => true,
    }
    expect(formSnapshot(form).value).toEqual(accepted)
    const dispose = formSubscribe(form, () => {})
    expect(subscribe).toHaveBeenCalledTimes(1)
    dispose()
    expect(listeners.size).toBe(0)
  })
})

describe('TicktickSettingsCard against the 0.3.0 page form', () => {
  it('renders the page without getSnapshot and seeds the fields from state', () => {
    const form: TicktickPageForm = { state: { status: 'loading', value: undefined }, mutate: async () => true }
    const { container } = render(h(TicktickSettingsCard, {
      view: 'page', form, probe, tokenConfigured: async () => false,
    }))
    // The crash regression: the page renders its own fields instead of
    // bubbling `form?.getSnapshot is not a function` into an empty slot.
    expect(container.querySelectorAll('input').length).toBeGreaterThanOrEqual(3)
    expect(container.textContent).toContain('Endpoint preset')
  })

  it('seeds accepted values and saves only the edited fields via mutate', async () => {
    const mutate = vi.fn(async (_ops: readonly TicktickPathOp[], _revision?: number) => true)
    const form: TicktickPageForm = { state: { status: 'ready', value: accepted, revision: 3, writable: true }, mutate }
    const { container } = render(h(TicktickSettingsCard, {
      view: 'page', form, probe, tokenConfigured: async () => true,
    }))
    const tokenInput = container.querySelector('input[type="password"]') as HTMLInputElement
    // The Host status read is async: the "stored" label arrives on its answer.
    await waitFor(() => { expect(container.textContent).toContain('already stored') })
    const mcpInputs = [...container.querySelectorAll('input')]
      .filter(input => (input as HTMLInputElement).value === 'https://mcp.dida365.com')
    expect(mcpInputs.length).toBeGreaterThan(0)

    fireEvent.change(tokenInput, { target: { value: 'dp_test_token' } })
    fireEvent.click([...container.querySelectorAll('button')].find(button => button.textContent === 'Save') as HTMLElement)
    await waitFor(() => { expect(mutate).toHaveBeenCalledTimes(1) })
    const ops = mutate.mock.calls[0]?.[0]
    expect(ops).toContainEqual({ op: 'set', path: ['token'], value: 'dp_test_token' })
    expect(ops).toContainEqual({ op: 'set', path: ['tokenFile'], value: '/tmp/dida-token' })
    expect(ops).toContainEqual({ op: 'set', path: ['protectedTaskIds'], value: ['task-a', 'task-b'] })
  })

  it('prefers the snapshot secret ledger when an older host publishes it', () => {
    const form = {
      getSnapshot: () => ({ value: accepted, secrets: [{ path: ['token'], set: true }] }),
      subscribe: () => () => {},
      mutate: async () => true,
    } satisfies TicktickLegacyForm
    const { container } = render(h(TicktickSettingsCard, {
      view: 'summary', form, probe, tokenConfigured: async () => false,
    }))
    expect(container.textContent).toContain('API token configured')
  })
})

describe('TicktickSettingsCard against the legacy live form', () => {
  it('re-seeds staging from subscribed snapshot replacements', () => {
    let snapshot: { value: Record<string, unknown> | undefined, secrets?: readonly { path: string[], set: boolean }[] } =
      { value: { tokenFile: '/old' } }
    const listeners = new Set<() => void>()
    const form: TicktickLegacyForm = {
      getSnapshot: () => snapshot,
      subscribe: (listener) => {
        listeners.add(listener)
        return () => { listeners.delete(listener) }
      },
      mutate: async () => true,
    }
    const { container, unmount } = render(h(TicktickSettingsCard, { view: 'page', form, probe }))
    expect((container.querySelector('input[type="text"]') as HTMLInputElement).value).toBe('/old')
    snapshot = { value: { tokenFile: '/new', mcpUrl: 'https://mcp.ticktick.com' } }
    for (const listener of listeners) listener()
    return waitFor(() => {
      expect((container.querySelector('input[type="text"]') as HTMLInputElement).value).toBe('/new')
      unmount()
      expect(listeners.size).toBe(0)
    })
  })
})
