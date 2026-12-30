import { ArrowUpRight, File, Plus, Printer, Share } from 'lucide-react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Badge } from '@/shared/components/ui/badge';
import { ButtonLink } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { quotePath } from '@/shared/constants/routes.constants';
import { formatAmount } from '@/shared/utils/format-currency';
import { paymentOf } from '../vehicle-interest.utils';
import { notify } from '@/shared/utils/notify';
import { VEHICLE_INTEREST_TEXT, WORKSHEET_STATUSES } from '../vehicle-interest.constants';
import { LinkedTrade } from './linked-trade';
import { PanelSection } from './panel-section';
import { QuoteHistory } from './quote-history';
import type { InterestSectionProps } from './vehicle-interest-props.types';

const BORDERED = 'border-line border bg-white size-8.5!';

/** The current worksheet, its earlier versions and the trade-in it uses. */
export function WorksheetPanel({ vehicle }: InterestSectionProps) {
  const [current] = vehicle.worksheets;
  const { trade_in: trade } = vehicle;
  const quoteUrl = quotePath(vehicle.lead_id, vehicle.id);
  const payment = current && paymentOf(current);
  const lines = current?.lines.filter(({ is_selected: isSelected }) => isSelected !== false) ?? [];
  const amountOf = (amount: number | null) => (amount === null ? '—' : formatAmount(amount));

  return (
    <>
      <PanelSection
        icon={File}
        title={VEHICLE_INTEREST_TEXT.WORKSHEET_TITLE}
        subtitle={[vehicle.name, vehicle.inventory && `#${vehicle.inventory.stock_number}`]
          .filter(Boolean)
          .join(' · ')}
        action={
          <ButtonLink href={quoteUrl} variant="dark" size="sm">
            <Plus size={15} />
            {current ? VEHICLE_INTEREST_TEXT.NEW_QUOTE : VEHICLE_INTEREST_TEXT.CREATE_WORKSHEET}
          </ButtonLink>
        }
      >
        {!current && <p className="text-muted text-xs">{VEHICLE_INTEREST_TEXT.NO_WORKSHEET}</p>}
        {current && (
          <>
            <div className="flex items-center justify-between bg-slate-100 gap-2 rounded-md px-3 py-1.5">
              <h4 className="text-sm font-bold">
                {VEHICLE_INTEREST_TEXT.WORKSHEET} V{current.version_number}
              </h4>
              <Badge tone={WORKSHEET_STATUSES[current.status].tone}>
                {WORKSHEET_STATUSES[current.status].label}
              </Badge>
            </div>
            <dl className="flex flex-col gap-0.5 px-3 [&>:nth-last-child(2)]:pb-1.5 text-sm">
              {lines.map(({ label, amount }) => (
                <div key={label} className="flex justify-between gap-2">
                  <dt className="truncate">{label}</dt>
                  <dd className="font-medium">{amountOf(amount)}</dd>
                </div>
              ))}
              <div className="border-line flex justify-between gap-2 border-t pt-2 pb-1 text-subheading font-bold">
                <dt>{VEHICLE_INTEREST_TEXT.AMOUNT_FINANCED}</dt>
                <dd>{amountOf(current.total)}</dd>
              </div>
            </dl>
            <div className="flex flex-col gap-0.5 rounded-md bg-slate-100 px-3 py-2">
              <p className="text-muted text-xs">{VEHICLE_INTEREST_TEXT.ESTIMATED}</p>
              {payment ? (
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-heading font-bold whitespace-nowrap">{payment}</p>
                  <p className="truncate text-compact">
                    {current.apr_percent}% · {current.term_months} {VEHICLE_INTEREST_TEXT.MONTHS}
                  </p>
                </div>
              ) : (
                <p className="text-sm">{VEHICLE_INTEREST_TEXT.NO_PAYMENT}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <ButtonLink href={quoteUrl} variant="dark" className="mr-auto min-w-0 shrink px-6">
                {VEHICLE_INTEREST_TEXT.OPEN_WORKSHEET}
                <ArrowUpRight size={15} />
              </ButtonLink>
              <IconButton
                icon={Printer}
                label={VEHICLE_INTEREST_TEXT.PRINT}
                iconSize={16}
                className={BORDERED}
                onClick={() => window.print()}
              />
              <IconButton
                icon={Share}
                label={VEHICLE_INTEREST_TEXT.SHARE}
                iconSize={16}
                className={BORDERED}
                onClick={() =>
                  void navigator.clipboard
                    .writeText(new URL(quoteUrl, window.location.origin).href)
                    .then(() => notify.success(VEHICLE_INTEREST_TEXT.LINK_COPIED))
                }
              />
              <ActionMenu
                label={VEHICLE_INTEREST_TEXT.WORKSHEET_ACTIONS}
                actions={[VEHICLE_INTEREST_TEXT.COPY_NUMBER]}
                hasBorder
                onSelect={() =>
                  void navigator.clipboard
                    .writeText(current.worksheet_number)
                    .then(() => notify.success(VEHICLE_INTEREST_TEXT.NUMBER_COPIED))
                }
              />
            </div>
          </>
        )}
      </PanelSection>
      <QuoteHistory vehicle={vehicle} />
      {trade && <LinkedTrade leadId={vehicle.lead_id} trade={trade} />}
    </>
  );
}
