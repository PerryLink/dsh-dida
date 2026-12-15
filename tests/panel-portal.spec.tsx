// @vitest-environment jsdom
/**
 * Regression: the task panel must not be a DOM child of the session header's
 * action anchor.
 *
 * On 0.3.0 the host's title cluster computes `overflow: clip`, so a popup
 * absolutely positioned under `button.tkt-button` is laid out at the right
 * coordinates and painted nowhere. The panel portals into `<body>` with
 * fixed viewport coordinates; these specs pin that escape hatch and its
 * dismissal paths.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { createElement as h } from 'react'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { TicktickAction } from '../src/client/TicktickAction.tsx'
import type { TicktickApi } from '../src/client/api.ts'

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

/** The API face the widget receives, stubbed so opening never reaches a wire. */
function fakeApi(): TicktickApi {
  const empty = { tasks: [], warnings: [] }
  return {
    status: async () => ({
      configured: false,
      connected: false,
      mcpUrl: 'https://mcp.dida365.com',
      lastError: null,
      toolNames: {
        projects: '', tasks: '', create: '', complete: '', remove: '', update: '', move: '',
      },
    }),
    projects: async () => ({ projects: [] }),
    tasks: async () => empty,
    completed: async () => empty,
    search: async () => empty,
    add: async () => ({ task: null, verifyWarning: null }),
    complete: async () => {},
    remove: async () => {},
    setDue: async () => {},
    reorder: async () => {},
    batchAdd: async () => ({ created: 0 }),
    probe: async () => ({ ok: true, toolCount: 11, error: null }),
  }
}

describe('TicktickAction panel portal', () => {
  it('mounts the popup into <body>, outside the clipped header anchor', async () => {
    const { container } = render(h(TicktickAction, { api: fakeApi(), setToken: async () => {} }))
    const anchor = container.querySelector('.tkt-anchor')
    expect(anchor).not.toBeNull()
    // Closed: no panel anywhere.
    expect(document.querySelector('.tkt-panel')).toBeNull()

    fireEvent.click(container.querySelector('button.tkt-button') as HTMLButtonElement)
    const panel = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('.tkt-panel')
      expect(found).not.toBeNull()
      return found as HTMLElement
    })

    // The escape hatch: not a descendant of the header action anchor, but a
    // direct child of <body> with viewport coordinates, so no ancestor's
    // `overflow: clip` can crop it.
    expect(anchor?.contains(panel)).toBe(false)
    expect(panel.parentElement).toBe(document.body)
    expect(panel.style.position).toBe('fixed')
    expect(panel.style.top).not.toBe('')
    expect(panel.textContent).toContain('All lists')
  })

  it('closes on Escape and on an outside pointer without touching the trigger', async () => {
    const { container } = render(h(TicktickAction, { api: fakeApi(), setToken: async () => {} }))
    const trigger = container.querySelector('button.tkt-button') as HTMLButtonElement
    fireEvent.click(trigger)
    await waitFor(() => { expect(document.querySelector('.tkt-panel')).not.toBeNull() })

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => { expect(document.querySelector('.tkt-panel')).toBeNull() })

    fireEvent.click(trigger)
    await waitFor(() => { expect(document.querySelector('.tkt-panel')).not.toBeNull() })
    // A pointerdown on the trigger itself belongs to the toggle, not to the
    // outside-dismiss path, so it must not close the panel first.
    fireEvent.mouseDown(trigger)
    expect(document.querySelector('.tkt-panel')).not.toBeNull()
    fireEvent.mouseDown(document.body)
    await waitFor(() => { expect(document.querySelector('.tkt-panel')).toBeNull() })
  })

  it('keeps the panel open while the pointer is inside it', async () => {
    const { container } = render(h(TicktickAction, { api: fakeApi(), setToken: async () => {} }))
    fireEvent.click(container.querySelector('button.tkt-button') as HTMLButtonElement)
    const panel = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('.tkt-panel')
      expect(found).not.toBeNull()
      return found as HTMLElement
    })
    fireEvent.mouseDown(panel)
    expect(document.querySelector('.tkt-panel')).not.toBeNull()
  })

  it('loads the newly selected project immediately after the select changes', async () => {
    const taskCalls: Array<string | undefined> = []
    const api: TicktickApi = {
      ...fakeApi(),
      projects: async () => ({ projects: [{ id: 'p1', name: 'Project One' }] }),
      tasks: async (projectId?: string) => {
        taskCalls.push(projectId)
        return { tasks: [], warnings: [] }
      },
    }
    const { container } = render(h(TicktickAction, { api, setToken: async () => {} }))
    fireEvent.click(container.querySelector('button.tkt-button') as HTMLButtonElement)
    const select = await waitFor(() => {
      const found = document.querySelector<HTMLSelectElement>('select.tkt-select')
      expect(found).not.toBeNull()
      expect(found?.querySelectorAll('option').length).toBe(2)
      return found as HTMLSelectElement
    })
    fireEvent.change(select, { target: { value: 'p1' } })
    await waitFor(() => { expect(taskCalls).toContain('p1') })
  })
})
