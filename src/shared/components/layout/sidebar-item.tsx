import Link from 'next/link';
import { cn } from '../../utils/cn';
import type { SidebarItemProps } from './layout.types';
import { NavBadge, ROW } from './nav-badge';

/** One menu item. */
export function SidebarItem({ item, current, onNavigate }: SidebarItemProps) {
  const { icon: Icon, label, href, badge } = item;
  const isActive = current === item;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        ROW,
        isActive ? 'bg-tint text-primary font-semibold' : 'text-slate-700 hover:bg-slate-100',
      )}
    >
      <Icon size={17} className="shrink-0" />
      <span className="flex-1">{label}</span>
      {badge !== undefined && <NavBadge count={badge} isActive={isActive} />}
    </Link>
  );
}
