export type DidaRegion = 'cn' | 'global';

export interface DidaEndpointConfig {
  region: DidaRegion;
  apiHost: string;
  mcpHost: string;
  authMode: 'personal-token';
  hasToken: boolean;
}

/**
 * Auto-detects Dida365 (CN) vs TickTick (Global) endpoints for single-user Personal API Token mode.
 */
export function resolveDidaRegionConfig(options: {
  region?: DidaRegion | 'auto';
  locale?: string;
  token?: string;
}): DidaEndpointConfig {
  const { region = 'auto', locale = '', token = '' } = options;
  let resolved: DidaRegion = 'global';
  if (region === 'cn' || region === 'global') {
    resolved = region;
  } else if (/^zh/i.test(locale) || /cn/i.test(locale)) {
    resolved = 'cn';
  }

  const domain = resolved === 'cn' ? 'dida365.com' : 'ticktick.com';
  return {
    region: resolved,
    apiHost: `api.${domain}`,
    mcpHost: `mcp.${domain}`,
    authMode: 'personal-token',
    hasToken: token.trim().length > 0,
  };
}

export interface OfflineMutation {
  id: string;
  op: 'create_task' | 'update_task' | 'complete_task' | 'delete_task';
  taskId?: string;
  projectId?: string;
  payload: Record<string, unknown>;
  enqueuedAt: number;
}

export interface RollbackOutcome {
  rolledBack: boolean;
  warning: string;
  mutation?: OfflineMutation;
}

/**
 * Offline Mutation Queue for SWR local cache with explicit rollback warning (never silent rollback).
 */
export class OfflineMutationQueue {
  private readonly queue: OfflineMutation[] = [];

  enqueue(mutation: OfflineMutation): number {
    this.queue.push(mutation);
    return this.queue.length;
  }

  peekPending(): readonly OfflineMutation[] {
    return [...this.queue];
  }

  markSynced(id: string): boolean {
    const idx = this.queue.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    this.queue.splice(idx, 1);
    return true;
  }

  rollbackWithWarning(id: string, reason: string): RollbackOutcome {
    const idx = this.queue.findIndex((m) => m.id === id);
    if (idx === -1) {
      return { rolledBack: false, warning: `Mutation ${id} not found in offline queue.` };
    }
    const removed = this.queue[idx];
    if (removed === undefined) {
      return { rolledBack: false, warning: `Mutation ${id} not found in offline queue.` };
    }
    this.queue.splice(idx, 1);
    return {
      rolledBack: true,
      warning: `Offline mutation ${removed.op} (${removed.id}) rolled back: ${reason}`,
      mutation: removed,
    };
  }
}

/**
 * Sliding-window destructive operation circuit breaker.
 * Triggers explicit confirmation when >= maxDeletes delete_task calls occur within windowMs.
 */
export class DestructiveOpBreaker {
  private readonly timestamps: number[] = [];

  constructor(
    private readonly maxDeletes = 3,
    private readonly windowMs = 60_000,
  ) {}

  recordDeleteAttempt(nowMs = Date.now()): {
    allowed: boolean;
    requiresConfirmation: boolean;
    recentCount: number;
  } {
    const cutoff = nowMs - this.windowMs;
    while (this.timestamps.length > 0) {
      const oldest = this.timestamps[0];
      if (oldest === undefined || oldest >= cutoff) break;
      this.timestamps.shift();
    }
    this.timestamps.push(nowMs);
    const recentCount = this.timestamps.length;
    const requiresConfirmation = recentCount >= this.maxDeletes;
    return {
      allowed: !requiresConfirmation,
      requiresConfirmation,
      recentCount,
    };
  }
}

/**
 * Blocks destructive mutations against user-designated protected project/list IDs.
 */
export function assertNotProtectedProject(
  projectId: string | undefined,
  protectedIds: readonly string[],
): { allowed: boolean; reason?: string } {
  if (!projectId) return { allowed: true };
  if (protectedIds.includes(projectId)) {
    return {
      allowed: false,
      reason: `Project/list "${projectId}" is in protectedIds and requires explicit override.`,
    };
  }
  return { allowed: true };
}
