import Link from 'next/link';
import { cn } from '../../utils/cn';
import type { SidebarItemProps } from './layout.types';
import { LeadsBadge } from './leads-badge';
import { NavBadge, ROW } from './nav-badge';

/** One menu item. */
export function SidebarItem({ item, current, isSmall = false, onNavigate }: SidebarItemProps) {
  const { icon: Icon, label, href, badge } = item;
  const isActive = current === item;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={label}
      title={isSmall ? label : undefined}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        ROW,
        isActive
          ? 'bg-nav-active text-nav-active-ink font-bold'
          : 'text-ink font-medium hover:bg-slate-100',
        isSmall && 'justify-center',
      )}
    >
      <Icon size={19} strokeWidth={1.75} className="shrink-0" />
      {!isSmall && <span className="flex-1">{label}</span>}
      {!isSmall && badge === 'leads' && <LeadsBadge isActive={isActive} />}
      {!isSmall && typeof badge === 'number' && <NavBadge count={badge} isActive={isActive} />}
    </Link>
  );
}
