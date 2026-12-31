import { useGetAppraisalsQuery } from '@/modules/appraisals';
import { Card } from '@/shared/components/ui/card';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { SelectField } from '@/shared/components/ui/select';
import { amountOrDash } from '@/shared/utils/display-value';
import { formatAmount } from '@/shared/utils/format-currency';
import { QUOTE_TEXT as TEXT } from '../quote.constants';
import type { TradeSectionProps } from '../quote.types';

/** The customer's own vehicle; its value and payoff come from the appraisal. */
export function TradeSection({ leadId, form, version, isDirty, onChange }: TradeSectionProps) {
  const { data: appraisals = [] } = useGetAppraisalsQuery(leadId);
  const trades = appraisals.filter(
    ({ type_code: type, accepted_value: value }) => type === 'trade' && value !== null,
  );
  const trade = trades.find(({ id }) => id === form.appraisal_id);

  return (
    <Card title={TEXT.TRADE_IN}>
      <SelectField
        label={TEXT.TRADE_IN}
        placeholder={TEXT.NO_TRADE}
        options={trades.map(({ id, reference, year, make, model, accepted_value: value }) => ({
          value: id,
          label: [reference, year, make, model, value !== null && `· ${formatAmount(value)}`]
            .filter(Boolean)
            .join(' '),
        }))}
        value={form.appraisal_id}
        onChange={(id) => onChange({ appraisal_id: id })}
      />
      <p className="text-muted mt-2 text-xs">
        {trade?.total_payoff === null ? TEXT.TRADE_PAYOFF : TEXT.TRADE_HINT}
      </p>
      {version.appraisal_id && !isDirty && (
        <div className="mt-3 flex flex-col gap-2">
          <DetailGrid
            columns={4}
            items={[
              { label: TEXT.TRADE_VALUE, value: amountOrDash(version.trade_value) },
              { label: TEXT.PAYOFF, value: amountOrDash(version.payoff_amount) },
              { label: TEXT.NET_EQUITY, value: amountOrDash(version.trade_equity) },
              { label: TEXT.TAX_CREDIT, value: amountOrDash(version.trade_tax_credit) },
            ]}
          />
          <p className="text-muted text-xs">{TEXT.TAX_CREDIT_HINT}</p>
        </div>
      )}
    </Card>
  );
}
