import { numberOf, textOf } from '@/shared/utils/display-value';
import { MAX_TERM, QUOTE_TEXT as TEXT } from './quote.constants';
import type {
  LineForm,
  OptionForm,
  PreviewLine,
  QuoteDto,
  QuoteForm,
  QuoteVersion,
} from './quote.types';

export const quoteFormOf = (version: QuoteVersion): QuoteForm => {
  const selected = version.options.findIndex(({ is_selected: isSelected }) => isSelected);
  return {
    purchase_type: version.purchase_type,
    selling_price: textOf(version.selling_price),
    appraisal_id: version.appraisal_id ?? '',
    tax_profile_id: version.tax_profile_id ?? '',
    licensing: textOf(version.licensing),
    down_payment: textOf(version.down_payment),
    expires_on: version.expires_on ?? '',
    lines: version.lines.map((line) => ({
      charge_type: line.charge_type,
      category: line.category ?? '',
      product_id: line.product_id,
      label: line.label,
      is_selected: line.is_selected,
      amount: textOf(line.amount),
      tax_code: line.tax_code ?? 'taxable',
    })),
    options: version.options.map((option) => ({
      lender_id: option.lender_id ?? '',
      terms_source: option.terms_source,
      rate_percent: textOf(option.rate_percent),
      term_months: textOf(option.term_months),
      frequency: option.frequency,
    })),
    selected_option: selected < 0 ? null : selected,
  };
};

const isLineComplete = (line: LineForm): boolean =>
  line.label.trim() !== '' &&
  (line.charge_type === 'other_fees' || line.category !== '') &&
  (!line.is_selected || numberOf(line.amount) !== null);

const isOptionComplete = (option: OptionForm): boolean => {
  const term = numberOf(option.term_months) ?? 0;
  return numberOf(option.rate_percent) !== null && term >= 1 && term <= MAX_TERM;
};

/** The body of PATCH; undefined while something that is required is missing. */
export const quoteBodyOf = (form: QuoteForm): QuoteDto | undefined => {
  const price = numberOf(form.selling_price);
  const isFinance = form.purchase_type === 'finance';
  const options = isFinance ? form.options : [];
  if (price === null || !form.lines.every(isLineComplete) || !options.every(isOptionComplete)) {
    return undefined;
  }
  return {
    purchase_type: form.purchase_type,
    selling_price: price,
    appraisal_id: form.appraisal_id || null,
    tax_profile_id: form.tax_profile_id || null,
    licensing: numberOf(form.licensing) ?? 0,
    down_payment: isFinance ? (numberOf(form.down_payment) ?? 0) : 0,
    expires_on: form.expires_on || null,
    lines: form.lines.map((line) => ({
      ...line,
      category: line.category || null,
      label: line.label.trim(),
      amount: numberOf(line.amount),
    })),
    options: options.map((option) => ({
      lender_id: option.lender_id || null,
      terms_source: option.terms_source,
      rate_percent: numberOf(option.rate_percent) ?? 0,
      term_months: numberOf(option.term_months) ?? 0,
      frequency: option.frequency,
    })),
    selected_option: isFinance ? form.selected_option : null,
  };
};

/** The form without one payment option; the choice stays on the same option. */
export const withoutOption = (form: QuoteForm, place: number): Partial<QuoteForm> => {
  const { options, selected_option: chosen } = form;
  const next = chosen !== null && chosen > place ? chosen - 1 : chosen;
  return {
    options: options.filter((_, index) => index !== place),
    selected_option: chosen === place ? null : next,
  };
};

/** Every line of the price, as the backend worked it out; a line of nothing is left out. */
export const previewLines = (version: QuoteVersion): PreviewLine[] => {
  const { discount, net_price: net, balance_due: balance } = version;
  // On a loan the balance is what is left of the down payment
  const isFinance = version.purchase_type === 'finance';
  const optional = (label: string, value: number | null): PreviewLine[] =>
    value ? [{ label, value }] : [];
  const total = (label: string, value: number | null): PreviewLine[] =>
    value === null ? [] : [{ label, value, isTotal: true }];
  return [
    { label: TEXT.ADVERTISED, value: version.advertised_price },
    // A price above the advertised one is no discount for the customer
    ...optional(TEXT.DISCOUNT, discount > 0 ? -discount : null),
    ...version.lines.flatMap(({ is_selected: isSelected, label, amount }) =>
      isSelected && amount !== null ? [{ label, value: amount }] : [],
    ),
    { label: TEXT.SUBTOTAL, value: version.subtotal },
    { label: `${TEXT.TAX} ${version.tax_rate_percent ?? 0}%`, value: version.tax_total },
    ...optional(TEXT.LICENSE, version.licensing),
    ...total(TEXT.TOTAL, version.purchase_total),
    ...optional(TEXT.TRADE_VALUE, version.trade_value && -version.trade_value),
    ...optional(TEXT.PAYOFF, version.payoff_amount),
    ...(version.appraisal_id ? total(TEXT.AFTER_TRADE, net) : []),
    ...optional(TEXT.DOWN, isFinance ? -version.down_payment : null),
    ...total(TEXT.FINANCED, version.amount_financed),
    ...optional(TEXT.RECEIVED, version.deposit_received),
    ...(balance === null
      ? []
      : [{ label: isFinance ? TEXT.DOWN_DUE : TEXT.BALANCE, value: balance }]),
  ];
};
