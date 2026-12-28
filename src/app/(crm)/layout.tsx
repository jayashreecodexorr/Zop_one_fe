import { AppShell } from '@/shared/components/layout/app-shell';
import type { ChildrenProps } from '@/shared/types/common.types';

export default function CrmLayout({ children }: ChildrenProps) {
  return <AppShell panel="crm">{children}</AppShell>;
}
