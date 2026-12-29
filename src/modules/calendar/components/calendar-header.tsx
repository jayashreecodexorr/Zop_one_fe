import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { SearchInput } from '@/shared/components/ui/search-input';
import { Select } from '@/shared/components/ui/select';
import { todayKey } from '@/shared/utils/format-date';
import { CALENDAR_TEXT, MODE_OPTIONS } from '../calendar.constants';
import type { CalendarHeaderProps } from '../calendar.types';
import { stepDay, titleOf } from '../calendar.utils';

/** Today, back and ahead, the month shown, search and Day / Week / Month. */
export function CalendarHeader({
  mode,
  onModeChange,
  day,
  onDayChange,
  search,
  onSearchChange,
}: CalendarHeaderProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <Button
        variant="outline"
        className="rounded-full px-5"
        onClick={() => onDayChange(todayKey())}
      >
        {CALENDAR_TEXT.TODAY}
      </Button>
      <div className="flex">
        <IconButton
          icon={ChevronLeft}
          label={CALENDAR_TEXT.PREVIOUS}
          onClick={() => onDayChange(stepDay(mode, day, -1))}
        />
        <IconButton
          icon={ChevronRight}
          label={CALENDAR_TEXT.NEXT}
          onClick={() => onDayChange(stepDay(mode, day, 1))}
        />
      </div>
      <h2 className="text-xl font-medium">{titleOf(mode, day)}</h2>
      <div className="ml-auto flex items-center gap-2">
        <SearchInput
          label={CALENDAR_TEXT.SEARCH}
          placeholder={CALENDAR_TEXT.SEARCH}
          value={search}
          onChange={(input) => onSearchChange(input.target.value)}
          className="h-8.5 w-60 bg-white"
        />
        <Select
          label={CALENDAR_TEXT.VIEW}
          options={MODE_OPTIONS}
          value={mode}
          onChange={onModeChange}
          className="w-28"
        />
      </div>
    </div>
  );
}
