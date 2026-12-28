import { Search } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SearchInputProps } from './ui.types';

/** `className` sets the size and color of the box, `children` are shown after the text. */
export function SearchInput({ label, className, children, ...props }: SearchInputProps) {
  return (
    <label
      className={cn(
        'border-line flex min-w-0 items-center gap-2 rounded-xl border px-3',
        className,
      )}
    >
      <Search size={18} className="text-muted shrink-0" />
      <input
        type="search"
        aria-label={label}
        className="placeholder:text-muted min-w-0 flex-1 bg-transparent outline-none"
        {...props}
      />
      {children}
    </label>
  );
}
