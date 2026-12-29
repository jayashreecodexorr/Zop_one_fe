import { cn } from '@/shared/utils/cn';
import type { PanelSectionProps } from './vehicle-interest-props.types';

/** A part of a card of the tab: its title row, then the content; a line splits it from the last one. */
export function PanelSection({
  icon: Icon,
  title,
  subtitle,
  badge,
  action,
  isIndented = false,
  children,
}: PanelSectionProps) {
  return (
    <section className="border-line flex flex-col gap-2 border-t py-3 first:border-t-0 first:pt-0 last:pb-0">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Icon size={22} strokeWidth={1.75} className="shrink-0" />
          <div className="min-w-0">
            <h3 className={cn('truncate font-bold', subtitle ? 'text-heading' : 'text-section')}>
              {title}
            </h3>
            {subtitle && (
              <p className="text-muted truncate text-xs" title={subtitle}>
                {subtitle}
              </p>
            )}
          </div>
          {badge}
        </div>
        {action}
      </header>
      {/* Starts below the title, not below the icon */}
      {isIndented ? <div className="flex flex-col gap-2 pl-8.5">{children}</div> : children}
    </section>
  );
}
