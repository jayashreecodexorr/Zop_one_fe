import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useCloseOutside } from '../../hooks/use-close-outside';
import { cn } from '../../utils/cn';
import type { SwitcherMenuProps, SwitcherSectionProps } from './layout.types';

const TRIGGER =
  'border-line text-ink flex w-full items-center gap-2 rounded-lg border bg-white px-2 py-1.5 text-left';

/** Card at the top of the sidebar; with menu content it opens a dropdown, else it only shows where the user works. */
export function SwitcherMenu({ label, current, children }: SwitcherMenuProps) {
  const menuRef = useCloseOutside();
  const [isOpen, setIsOpen] = useState(false);

  if (!children) return <div className={TRIGGER}>{current}</div>;

  return (
    <details
      ref={menuRef}
      className="group relative"
      onToggle={({ currentTarget }) => setIsOpen(currentTarget.open)}
      // A picked option closes the menu
      onClick={({ target }) => {
        if (target instanceof Element && target.closest('[data-close]')) {
          menuRef.current?.removeAttribute('open');
        }
      }}
    >
      <summary
        aria-label={label}
        title={label}
        className={cn(TRIGGER, 'cursor-pointer list-none hover:bg-slate-50')}
      >
        {current}
        <ChevronDown size={14} className="text-muted shrink-0 group-open:rotate-180" />
      </summary>
      {/* Content mounts only while open, so its data loads on demand */}
      {isOpen && (
        <div className="border-line text-ink absolute inset-x-0 z-30 mt-1 flex max-h-[70vh] flex-col overflow-y-auto rounded-xl border bg-white p-1 text-xs shadow-lg">
          {children}
        </div>
      )}
    </details>
  );
}

/** A titled group of options; every group after the first has a line above it. */
export function SwitcherSection({ title, children }: SwitcherSectionProps) {
  return (
    <section className="not-first:border-line not-first:mt-1 not-first:border-t">
      <p className="text-muted px-3 pt-2 pb-0.5 text-[10px] font-semibold uppercase">{title}</p>
      {children}
    </section>
  );
}
