import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/utils/cn';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { MoreDetailsProps } from './lead-create.types';

/** Fields that are seldom needed, closed until a click. */
export function MoreDetails({ hasError = false, children }: MoreDetailsProps) {
  const [isClicked, setIsClicked] = useState(false);
  const isOpen = isClicked || hasError;

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsClicked(!isOpen)}
        className="flex items-center gap-1 self-start text-xs font-semibold hover:underline"
      >
        {CREATE_LEAD_TEXT.MORE}
        <ChevronDown size={14} className={cn('transition-transform', isOpen && 'rotate-180')} />
      </button>
      {isOpen && <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">{children}</div>}
    </div>
  );
}
