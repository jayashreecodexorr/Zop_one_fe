import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { SearchInput } from '@/shared/components/ui/search-input';
import { SelectField } from '@/shared/components/ui/select';
import { OPTION_NAME_MAX } from '@/shared/constants/validation.constants';
import { useCloseOutside } from '@/shared/hooks/use-close-outside';
import { cn } from '@/shared/utils/cn';
import { CHANNEL_FILTERS, CONVERSATION_TEXT } from '../conversations.constants';
import type { ChatFiltersProps } from './conversations-props.types';

/** One channel or all, and a search; the icon stays tinted while either is on. */
export function ChatFilters({
  channel,
  search,
  onChannelChange,
  onSearchChange,
}: ChatFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useCloseOutside();

  return (
    <details
      ref={ref}
      className="relative shrink-0"
      onToggle={({ currentTarget }) => setIsOpen(currentTarget.open)}
    >
      <summary
        aria-label={CONVERSATION_TEXT.FILTERS}
        title={CONVERSATION_TEXT.FILTERS}
        className={cn(
          'flex size-8 cursor-pointer list-none items-center justify-center rounded-md transition-colors',
          isOpen || search || channel !== 'all'
            ? 'bg-tint text-primary'
            : 'text-slate-700 hover:bg-slate-100',
        )}
      >
        <SlidersHorizontal size={16} />
      </summary>
      <div className="border-line absolute right-0 bottom-full z-20 mb-1 flex w-64 flex-col gap-3 rounded-md border bg-white p-3 shadow-lg">
        {isOpen && (
          <>
            <SelectField
              label={CONVERSATION_TEXT.SHOW}
              options={CHANNEL_FILTERS}
              value={channel}
              onChange={(value) => value && onChannelChange(value)}
            />
            <SearchInput
              label={CONVERSATION_TEXT.SEARCH}
              placeholder={CONVERSATION_TEXT.SEARCH}
              maxLength={OPTION_NAME_MAX}
              value={search}
              onChange={({ target }) => onSearchChange(target.value)}
              className="h-9 rounded-md"
            />
          </>
        )}
      </div>
    </details>
  );
}
