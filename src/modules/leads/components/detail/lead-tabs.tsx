import { Tabs } from '@/shared/components/ui/tabs';
import { DETAIL_TEXT, tabCounts } from './lead-detail.constants';
import type { LeadTabsProps } from './lead-detail.types';

/** Tabs of one lead with their counts, for the lead page and the inbox. */
export function LeadTabs({ lead, items, value, onChange }: LeadTabsProps) {
  const counts = tabCounts(lead);
  return (
    <Tabs
      label={DETAIL_TEXT.TABS}
      items={items.map((item) => ({
        value: item.value,
        label: item.label,
        count: counts[item.value] || undefined,
      }))}
      value={value}
      onChange={onChange}
    />
  );
}
