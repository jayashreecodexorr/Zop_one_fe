import type { PanelSectionProps } from './vehicle-interest-props.types';

/** A part of a card of the tab: its title row, then the content; a line splits it from the last one. */
export function PanelSection({
  icon: Icon,
  title,
  subtitle,
  badge,
  action,
  children,
}: PanelSectionProps) {
  return (
    <section className="border-line flex flex-col gap-1.5 border-t py-2 first:border-t-0 first:pt-0 last:pb-0">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon size={18} className="shrink-0" />
          <div className="min-w-0">
            <h3 className="text-heading truncate font-semibold">{title}</h3>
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
      {children}
    </section>
  );
}
