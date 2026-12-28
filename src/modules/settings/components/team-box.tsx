import type { TeamBoxProps } from '../settings.types';

/** One white box that fills the page: tabs and action on top, the list scrolls inside. */
export function TeamBox({ tabs, action, children }: TeamBoxProps) {
  return (
    <section className="border-line rounded-card shadow-card flex min-h-0 flex-1 flex-col border bg-white">
      <header className="border-line flex shrink-0 items-center justify-between gap-2 border-b px-3 pt-2">
        {tabs}
        <div className="pb-1.5">{action}</div>
      </header>
      <div className="flex min-h-80 flex-1 flex-col md:min-h-0">{children}</div>
    </section>
  );
}
