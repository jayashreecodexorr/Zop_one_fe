import { LayoutGrid, List, Plus } from 'lucide-react';
import { TableMenu } from '@/modules/views';
import { SettingsButton } from '@/shared/components/layout/settings-button';
import { ButtonLink } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Tabs } from '@/shared/components/ui/tabs';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { LEAD_TABS, LEADS_TEXT } from '../../leads.constants';
import { tabChanged, viewChanged } from '../../leads.slice';
import type { LeadStatsProps } from './lead-list.types';

/** The tabs on the left; the view switch, the settings and "Add lead" on the right. */
export function LeadListHeader({ stats }: LeadStatsProps) {
  const dispatch = useAppDispatch();
  const { tab, view } = useAppSelector((state) => state.leads);

  return (
    <div className="border-line flex shrink-0 items-end gap-2 border-b max-md:flex-wrap">
      <div className="min-w-0 flex-1 max-md:basis-full">
        <Tabs
          variant="boxed"
          label={LEADS_TEXT.TABS}
          items={LEAD_TABS.map(({ value, label, statKey }) => ({
            value,
            label,
            count: stats?.[statKey],
          }))}
          value={tab}
          onChange={(value) => dispatch(tabChanged(value))}
        />
      </div>
      <div className="flex items-center gap-2 pb-1.5 max-md:ml-auto">
        <div className="border-line flex rounded-md border max-md:hidden">
          <IconButton
            icon={List}
            label={LEADS_TEXT.LIST_VIEW}
            aria-pressed={view === 'list'}
            isActive={view === 'list'}
            onClick={() => dispatch(viewChanged('list'))}
          />
          <IconButton
            icon={LayoutGrid}
            label={LEADS_TEXT.GRID_VIEW}
            aria-pressed={view === 'grid'}
            isActive={view === 'grid'}
            onClick={() => dispatch(viewChanged('grid'))}
          />
        </div>
        <SettingsButton />
        <ButtonLink href={ROUTES.NEW_LEAD}>
          <Plus size={16} />
          {LEADS_TEXT.ADD}
        </ButtonLink>
        {view === 'list' && (
          <span className="max-md:hidden">
            <TableMenu list="leads" />
          </span>
        )}
      </div>
    </div>
  );
}
