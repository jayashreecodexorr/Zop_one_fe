import { cn } from '../../utils/cn';
import type { TabsProps } from './ui.types';

const STYLES = {
  underline: {
    list: 'border-line shrink-0 gap-3 border-b',
    tab: 'rounded-t-md border-b-2 px-2.5 py-2 text-tab',
    active: 'border-primary text-primary font-bold',
    idle: 'hover:text-primary border-transparent font-medium',
  },
  /** Underline spacing on top of a box; the line below belongs to the box. */
  boxed: {
    list: 'gap-2',
    tab: 'border-b-2 px-2.5 pb-2 text-tab',
    active: 'border-primary text-primary font-bold',
    idle: 'hover:text-primary border-transparent font-medium',
  },
  /** For narrow columns; the line below belongs to the parent. */
  compact: {
    list: 'gap-1',
    tab: 'border-b-2 px-1 pb-1.5 text-xs',
    active: 'border-primary text-primary font-bold',
    idle: 'hover:text-primary border-transparent font-medium',
  },
  chips: {
    list: 'gap-1',
    tab: 'rounded-md px-2.5 py-1.5 text-xs',
    active: 'bg-tint text-primary font-medium',
    idle: 'font-medium hover:bg-slate-100',
  },
  /** A switch of two or three states, such as Open and Closed. */
  pills: {
    list: 'gap-1',
    tab: 'rounded-full px-3 py-1 text-xs',
    active: 'bg-primary font-semibold text-white',
    idle: 'font-medium text-slate-600 hover:bg-slate-100',
  },
} as const;

/** Count of the active pill, on the solid colour. */
const PILL_COUNT = 'bg-white/20 text-white';

export function Tabs<T extends string>({
  label,
  items,
  value,
  onChange,
  variant = 'underline',
}: TabsProps<T>) {
  const styles = STYLES[variant];
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex overflow-x-auto overflow-y-hidden [scrollbar-width:none]', styles.list)}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={isActive}
            // The icon has a name of its own, so the label replaces both
            aria-label={item.icon ? item.label : undefined}
            title={item.isIconOnly ? item.label : undefined}
            onClick={() => onChange(item.value)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 whitespace-nowrap -outline-offset-2 transition-colors',
              styles.tab,
              isActive ? styles.active : styles.idle,
            )}
          >
            {item.icon}
            {!item.isIconOnly && item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  'min-w-5.5 rounded-full px-1.5 py-0.5 text-center text-xs font-medium',
                  isActive
                    ? variant === 'pills'
                      ? PILL_COUNT
                      : 'bg-tint text-ink'
                    : 'text-ink bg-tint',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
