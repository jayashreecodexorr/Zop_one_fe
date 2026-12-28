import { AppShell } from '@/shared/components/layout/app-shell';
import type { ChildrenProps } from '@/shared/types/common.types';

export default function MasterLayout({ children }: ChildrenProps) {
  return <AppShell panel="master">{children}</AppShell>;
}
