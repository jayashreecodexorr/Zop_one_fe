import { AppShell } from '@/shared/components/layout/app-shell';
import type { ChildrenProps } from '@/shared/types/common.types';

export default function AdminLayout({ children }: ChildrenProps) {
  return <AppShell panel="admin">{children}</AppShell>;
}
