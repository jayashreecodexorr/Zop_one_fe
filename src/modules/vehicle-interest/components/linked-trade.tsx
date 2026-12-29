import { CarFront, ChevronRight, CircleCheck } from 'lucide-react';
import { APPRAISAL_STATUSES, useGetAppraisalsQuery } from '@/modules/appraisals';
import { useOpenLeadTab } from '@/modules/leads';
import { Badge } from '@/shared/components/ui/badge';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import { PanelSection } from './panel-section';
import type { LinkedTradeProps } from './vehicle-interest-props.types';

/** The trade-in the worksheet uses; a click opens the Appraisals tab. */
export function LinkedTrade({ leadId, trade }: LinkedTradeProps) {
  const openTab = useOpenLeadTab();
  const { data: appraisals = [] } = useGetAppraisalsQuery(leadId);
  const photo = appraisals.find(({ id }) => id === trade.appraisal_id)?.photos[0];

  return (
    <PanelSection icon={CarFront} title={VEHICLE_INTEREST_TEXT.TRADE_TITLE}>
      <button
        type="button"
        onClick={() => openTab?.('appraisals')}
        className="flex w-full items-center gap-3 rounded-md text-left hover:bg-slate-50"
      >
        <span className="flex h-11 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="size-full object-contain" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-subheading font-semibold">{trade.name}</span>
          <span className="text-muted block text-xs">{trade.reference}</span>
        </span>
        {trade.status_code && (
          <Badge
            tone={APPRAISAL_STATUSES[trade.status_code].tone}
            {...(trade.status_code === 'accepted' && { icon: CircleCheck })}
          >
            {APPRAISAL_STATUSES[trade.status_code].label}
          </Badge>
        )}
        <ChevronRight size={16} className="shrink-0" />
      </button>
    </PanelSection>
  );
}
