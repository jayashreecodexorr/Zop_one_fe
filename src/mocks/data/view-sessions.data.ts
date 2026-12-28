import type { MockViewSession } from '../mocks.types';

/** Audit log of read-only views, as the view_sessions table keeps it; access tokens are never stored. */
const VIEW_SESSIONS: MockViewSession[] = [];

/** Reuses the open view of this dealership; a switch to another one ends the open view first. */
export const startViewSession = (adminId: string, tenantId: string): MockViewSession => {
  const open = VIEW_SESSIONS.find((item) => item.adminId === adminId && !item.endedAt);
  if (open?.dealer_id === tenantId) return open;
  endViewSessions(adminId);
  const session: MockViewSession = {
    id: `vs_${crypto.randomUUID().slice(0, 8)}`,
    adminId,
    dealer_id: tenantId,
    started_at: new Date().toISOString(),
    endedAt: null,
  };
  VIEW_SESSIONS.push(session);
  return session;
};

export function endViewSessions(adminId: string): void {
  const now = new Date().toISOString();
  for (const session of VIEW_SESSIONS) {
    if (session.adminId === adminId && !session.endedAt) session.endedAt = now;
  }
}
