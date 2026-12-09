import { describe, expect, it, vi } from 'vitest'
import type { TicktickService } from '../src/service.ts'
import { buildTicktickTools } from '../src/tools.ts'

/**
 * Regression for issue #12: the text surface listed title + projectId but no
 * task id, so an agent could read a task and still could not address it with
 * the complete / delete / due / reorder tools. The id in the rendered row is
 * the contract; this test parses it back out and feeds it to the mutators.
 */
const TASK = {
  id: 't-abc123',
  title: 'Buy milk',
  done: false,
  projectId: 'p-42',
  dueDate: null,
  sortOrder: 7,
} as const

function fakeService() {
  const tasks = { tasks: [TASK], warnings: [] as string[] }
  return {
    tasks: vi.fn(async () => tasks),
    completed: vi.fn(async () => tasks),
    search: vi.fn(async () => tasks),
    add: vi.fn(async () => ({ task: TASK, verifyWarning: null })),
    complete: vi.fn(async () => ({ ok: true })),
    remove: vi.fn(async () => ({ ok: true })),
  }
}

type FakeService = ReturnType<typeof fakeService>
type Tool = ReturnType<typeof buildTicktickTools>[number]

function toolOf(service: FakeService, name: string): Tool {
  const tool = buildTicktickTools(service as unknown as TicktickService)
    .find(candidate => candidate.name === name)
  if (tool === undefined) throw new Error(`missing tool: ${name}`)
  return tool
}

/** Join the text blocks of one render (the only block kind these tools emit). */
function textOf(blocks: readonly object[]): string {
  return blocks
    .map((block) => {
      const record = block as { type?: unknown, text?: unknown }
      return record.type === 'text' && typeof record.text === 'string' ? record.text : ''
    })
    .join('\n')
}

/** Execute one tool and return the text its renderer produces. */
async function renderOf(tool: Tool, args: object): Promise<string> {
  const value = await tool.execute(args, {} as never)
  return textOf(tool.output.render(args, value as never))
}

describe('ticktick task text carries the task id (issue #12)', () => {
  it('renders id=... and keeps the project id', async () => {
    const service = fakeService()
    const text = await renderOf(toolOf(service, 'ticktick_tasks'), {})

    expect(text).toContain('id=t-abc123')
    expect(text).toContain('Buy milk')
    expect(text).toContain('[p-42]')
  })

  it('lets the complete and delete tools use the id parsed from the list', async () => {
    const service = fakeService()
    const text = await renderOf(toolOf(service, 'ticktick_tasks'), {})

    const id = /id=(\S+)/u.exec(text)?.[1]
    expect(id).toBe('t-abc123')

    await toolOf(service, 'ticktick_complete').execute({ id, projectId: 'p-42' }, {} as never)
    expect(service.complete).toHaveBeenCalledWith('t-abc123', 'p-42')

    await toolOf(service, 'ticktick_delete').execute({ id, projectId: 'p-42' }, {} as never)
    expect(service.remove).toHaveBeenCalledWith('t-abc123', 'p-42')
  })

  it('uses the same id-bearing projection for completed, search and add rows', async () => {
    const service = fakeService()

    for (const [name, args] of [
      ['ticktick_completed', {}],
      ['ticktick_search', { query: 'milk' }],
    ] as const) {
      expect(await renderOf(toolOf(service, name), args), name).toContain('id=t-abc123')
    }

    expect(await renderOf(toolOf(service, 'ticktick_add'), { title: 'Buy milk' })).toContain('id=t-abc123')
  })
})
