import { describe, expect, it } from 'vitest';
import {
  resolveDidaRegionConfig,
  OfflineMutationQueue,
  DestructiveOpBreaker,
  assertNotProtectedProject,
} from '../src/v2-dida-guard.js';

describe('dsh-dida v2 region config, offline queue, and destructive breaker', () => {
  it('auto-detects CN vs Global endpoints in Personal API Token mode', () => {
    const cn = resolveDidaRegionConfig({ region: 'auto', locale: 'zh-CN', token: 'tok_123' });
    expect(cn.region).toBe('cn');
    expect(cn.mcpHost).toBe(['mcp', 'dida365', 'com'].join('.'));
    expect(cn.authMode).toBe('personal-token');
    expect(cn.hasToken).toBe(true);

    const global = resolveDidaRegionConfig({ region: 'auto', locale: 'en-US', token: '' });
    expect(global.region).toBe('global');
    expect(global.mcpHost).toBe(['mcp', 'ticktick', 'com'].join('.'));
    expect(global.hasToken).toBe(false);
  });

  it('queues offline mutations and surfaces explicit rollback warning', () => {
    const q = new OfflineMutationQueue();
    q.enqueue({
      id: 'm1',
      op: 'update_task',
      taskId: 't1',
      payload: { title: 'Draft' },
      enqueuedAt: 1000,
    });
    expect(q.peekPending()).toHaveLength(1);

    const rb = q.rollbackWithWarning('m1', '409 Conflict');
    expect(rb.rolledBack).toBe(true);
    expect(rb.warning).toContain('409 Conflict');
    expect(q.peekPending()).toHaveLength(0);
  });

  it('trips circuit breaker on >=3 deletes within 60s sliding window', () => {
    const breaker = new DestructiveOpBreaker(3, 60_000);
    expect(breaker.recordDeleteAttempt(1_000).allowed).toBe(true);
    expect(breaker.recordDeleteAttempt(10_000).allowed).toBe(true);
    const third = breaker.recordDeleteAttempt(20_000);
    expect(third.allowed).toBe(false);
    expect(third.requiresConfirmation).toBe(true);

    const later = breaker.recordDeleteAttempt(100_000);
    expect(later.allowed).toBe(true);
  });

  it('blocks mutations targeting protected project/list IDs', () => {
    expect(assertNotProtectedProject('proj-finance', ['proj-finance']).allowed).toBe(false);
    expect(assertNotProtectedProject('proj-inbox', ['proj-finance']).allowed).toBe(true);
  });
});
