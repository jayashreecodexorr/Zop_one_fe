import { AppShell } from '@/shared/components/layout/app-shell';
import type { ChildrenProps } from '@/shared/types/common.types';

/** Pages every signed-in user has, in the user's own panel. */
export default function AccountLayout({ children }: ChildrenProps) {
  return <AppShell>{children}</AppShell>;
}
