import type { LeadCardProps } from '../../lead-profile.types';
import { LeadDetailsCard } from './lead-details-card';
import { RequestedItemsCard } from './requested-items-card';
import { TradeCard } from './trade-card';

/**
 * The deal side of the lead: what the customer wants, trade-in and documents. The credit application
 * has its own tab. Extra details of partners are not shown.
 */
export function LeadInfoCards({ lead }: LeadCardProps) {
  return (
    <>
      <LeadDetailsCard lead={lead} />
      <TradeCard lead={lead} />
      <RequestedItemsCard lead={lead} />
    </>
  );
}
