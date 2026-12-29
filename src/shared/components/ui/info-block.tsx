import type { InfoBlockProps } from './record-panel.types';

/** A section with its icon on the left; sections in a row are split by a line. */
export function InfoBlock({ icon: Icon, title, badge, action, children }: InfoBlockProps) {
  return (
    <section className="border-line flex gap-3 border-t py-4 first:border-t-0 first:pt-0 last:pb-0">
      <Icon size={20} className="mt-0.5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <header className="flex min-h-7 items-center gap-2">
          <h3 className="text-section font-bold whitespace-nowrap">{title}</h3>
          {badge}
          {action && <div className="ml-auto">{action}</div>}
        </header>
        {children}
      </div>
    </section>
  );
}
