import { cn } from '@/shared/utils/cn';
import { CUSTOM_COLUMNS_TEXT } from '../views.constants';
import type { ColumnSectionsProps } from '../views.types';

/** Every section whose columns the user can choose; the open one is grey. */
export function ColumnSections({ sections, openSection, onOpen }: ColumnSectionsProps) {
  return (
    <nav
      aria-label={CUSTOM_COLUMNS_TEXT.SECTIONS}
      className="flex min-h-0 min-w-0 flex-col gap-3 p-4"
    >
      <h3 className="text-subheading font-bold max-md:hidden">{CUSTOM_COLUMNS_TEXT.SECTIONS}</h3>
      <ul className="flex min-h-0 gap-0.5 max-md:overflow-x-auto md:flex-col md:overflow-y-auto">
        {sections.map(({ value, label, icon: Icon }) => {
          const isOpen = value === openSection;
          return (
            <li key={value} className="shrink-0">
              <button
                type="button"
                aria-current={isOpen}
                onClick={() => onOpen(value)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left',
                  isOpen ? 'bg-tint font-semibold' : 'font-medium hover:bg-slate-50',
                )}
              >
                <Icon size={16} className="shrink-0" />
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
