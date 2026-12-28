import { ArrowUpRight, ChevronRight, FileText, Layers } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/shared/components/ui/badge';
import { quotePath } from '@/shared/constants/routes.constants';
import { dayOrDash } from '@/shared/utils/display-value';
import {
  FREQUENCY_SHORT,
  REVISED,
  VEHICLE_INTEREST_TEXT,
  WORKSHEET_STATUSES,
} from '../vehicle-interest.constants';
import { PanelSection } from './panel-section';
import type { InterestSectionProps } from './vehicle-interest-props.types';

/** Every version of the worksheet, the newest first; a click shows its payment and author. */
export function QuoteHistory({ vehicle }: InterestSectionProps) {
  if (vehicle.worksheets.length === 0) return null;

  return (
    <PanelSection
      icon={Layers}
      title={VEHICLE_INTEREST_TEXT.HISTORY}
      badge={<Badge tone="neutral">{vehicle.worksheets.length}</Badge>}
    >
      <ul className="divide-line flex flex-col divide-y text-[13px]">
        {vehicle.worksheets.map((worksheet, index) => {
          const isReplaced = index > 0 && worksheet.status !== 'accepted';
          const { label, tone } = isReplaced ? REVISED : WORKSHEET_STATUSES[worksheet.status];
          return (
            <li key={worksheet.id}>
              <details className="group">
                <summary className="flex list-none items-center gap-2 py-0.5">
                  <FileText size={16} className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">
                    V{worksheet.version_number} · {dayOrDash(worksheet.created_at)}
                  </span>
                  <Badge tone={tone}>{label}</Badge>
                  <ChevronRight size={16} className="shrink-0 group-open:rotate-90" />
                </summary>
                <div className="flex items-center justify-between gap-2 pb-1 pl-6">
                  <span className="text-muted min-w-0 truncate">
                    ${worksheet.payment_amount.toFixed(2)}
                    {VEHICLE_INTEREST_TEXT.PER}
                    {FREQUENCY_SHORT[worksheet.payment_frequency]} · {VEHICLE_INTEREST_TEXT.BY}{' '}
                    {worksheet.created_by}
                  </span>
                  <Link
                    href={quotePath(vehicle.lead_id)}
                    aria-label={VEHICLE_INTEREST_TEXT.OPEN_WORKSHEET}
                    title={VEHICLE_INTEREST_TEXT.OPEN_WORKSHEET}
                    className="shrink-0"
                  >
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </PanelSection>
  );
}
