import type { UserSummary } from '@/shared/types/user.types';

/** What the backend keeps about a channel besides its row. */
export interface ChannelMeta {
  created_by: UserSummary;
  created_at: string;
  member_ids: string[];
  adminIds: string[];
  typingIds: string[];
}
