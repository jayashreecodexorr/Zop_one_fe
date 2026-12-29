import { numberOf, textOf, textOrDash } from '@/shared/utils/display-value';
import { APPRAISAL_TEXT, CONDITION_OPTIONS } from './appraisals.constants';
import { formatNumber } from '@/shared/utils/format-currency';
import type { Appraisal, AppraisalFields } from './appraisals.types';
import type { AppraisalForm } from './components/appraisal-props.types';

/** 2019 Toyota Corolla LE; a trade-in opened with the lead has no details yet. */
export const vehicleName = (appraisal: Appraisal): string =>
  [appraisal.year, appraisal.make, appraisal.model, appraisal.trim].filter(Boolean).join(' ') ||
  APPRAISAL_TEXT.NO_VEHICLE;

/** The label of a condition code, or the text as it was written. */
export const conditionText = (value: string | null): string =>
  CONDITION_OPTIONS.find((option) => option.value === value)?.label ?? textOrDash(value);

export const kmOrDash = (km: number | null): string =>
  km === null ? '—' : `${formatNumber(km)} km`;

export const appraisalFormOf = (appraisal: Appraisal | undefined): AppraisalForm => ({
  type_code: appraisal?.type_code ?? 'trade',
  appraisal_date: appraisal?.appraisal_date ?? '',
  vin: appraisal?.vin ?? '',
  year: textOf(appraisal?.year ?? null),
  make: appraisal?.make ?? '',
  model: appraisal?.model ?? '',
  trim: appraisal?.trim ?? '',
  odometer_km: textOf(appraisal?.odometer_km ?? null),
  exterior_colour: appraisal?.exterior_colour ?? '',
  interior_colour: appraisal?.interior_colour ?? '',
  key_count: textOf(appraisal?.key_count ?? null),
  recon_estimate: textOf(appraisal?.recon_estimate ?? null),
  expected_price: textOf(appraisal?.expected_price ?? null),
  market_low: textOf(appraisal?.market_low ?? null),
  market_high: textOf(appraisal?.market_high ?? null),
  wholesale_value: textOf(appraisal?.wholesale_value ?? null),
  retail_potential: textOf(appraisal?.retail_potential ?? null),
});

const textOrNull = (text: string): string | null => text.trim() || null;

/** The body of POST or PATCH from the form. */
export const appraisalBodyOf = (form: AppraisalForm): Partial<AppraisalFields> => ({
  type_code: form.type_code || null,
  appraisal_date: form.appraisal_date || null,
  vin: textOrNull(form.vin.toUpperCase()),
  year: numberOf(form.year),
  make: textOrNull(form.make),
  model: textOrNull(form.model),
  trim: textOrNull(form.trim),
  odometer_km: numberOf(form.odometer_km),
  exterior_colour: textOrNull(form.exterior_colour),
  interior_colour: textOrNull(form.interior_colour),
  key_count: numberOf(form.key_count),
  recon_estimate: numberOf(form.recon_estimate),
  expected_price: numberOf(form.expected_price),
  market_low: numberOf(form.market_low),
  market_high: numberOf(form.market_high),
  wholesale_value: numberOf(form.wholesale_value),
  retail_potential: numberOf(form.retail_potential),
});
