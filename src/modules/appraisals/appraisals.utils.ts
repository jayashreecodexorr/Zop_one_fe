import { numberOf, textOf } from '@/shared/utils/display-value';
import { APPRAISAL_TEXT, NEEDS_LENDER } from './appraisals.constants';
import type { Appraisal, AppraisalFields, AppraisalLien, LienDto } from './appraisals.types';
import type { AppraisalForm, LienForm } from './components/appraisal-props.types';

/** 2019 Toyota Corolla LE; a trade-in opened with the lead has no details yet. */
export const vehicleName = (appraisal: Appraisal): string =>
  [appraisal.year, appraisal.make, appraisal.model, appraisal.trim].filter(Boolean).join(' ') ||
  APPRAISAL_TEXT.NO_VEHICLE;

export const appraisalFormOf = (appraisal: Appraisal | undefined): AppraisalForm => ({
  type_code: appraisal?.type_code ?? 'trade',
  source_id: appraisal?.source_id ?? '',
  feature_ids: appraisal?.feature_ids ?? [],
  carfax_report: appraisal?.carfax_report ?? '',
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
  seats: textOf(appraisal?.seats ?? null),
  transmission: appraisal?.transmission ?? '',
  drivetrain: appraisal?.drivetrain ?? '',
  fuel_type: appraisal?.fuel_type ?? '',
  recon_estimate: textOf(appraisal?.recon_estimate ?? null),
  expected_price: textOf(appraisal?.expected_price ?? null),
  market_low: textOf(appraisal?.market_low ?? null),
  market_high: textOf(appraisal?.market_high ?? null),
  wholesale_value: textOf(appraisal?.wholesale_value ?? null),
  retail_potential: textOf(appraisal?.retail_potential ?? null),
  approved_value: textOf(appraisal?.approved_value ?? null),
  appraiser_id: appraisal?.appraiser_id ?? '',
});

const textOrNull = (text: string): string | null => text.trim() || null;

/** The body of POST or PATCH from the form. */
export const appraisalBodyOf = (form: AppraisalForm): Partial<AppraisalFields> => ({
  type_code: form.type_code || null,
  source_id: form.source_id || null,
  feature_ids: form.feature_ids,
  carfax_report: textOrNull(form.carfax_report),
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
  seats: numberOf(form.seats),
  transmission: form.transmission || null,
  drivetrain: form.drivetrain || null,
  fuel_type: form.fuel_type || null,
  recon_estimate: numberOf(form.recon_estimate),
  expected_price: numberOf(form.expected_price),
  market_low: numberOf(form.market_low),
  market_high: numberOf(form.market_high),
  wholesale_value: numberOf(form.wholesale_value),
  retail_potential: numberOf(form.retail_potential),
  approved_value: numberOf(form.approved_value),
  ...(form.appraiser_id && { appraiser_id: form.appraiser_id }),
});

export const lienFormOf = (lien: AppraisalLien | undefined): LienForm => ({
  id: lien?.id,
  ownership_status: lien?.ownership_status ?? 'unknown',
  registered_owner: lien?.registered_owner ?? '',
  lender_name: lien?.lender_name ?? '',
  loan_balance: textOf(lien?.loan_balance ?? null),
  payoff_amount: textOf(lien?.payoff_amount ?? null),
  payoff_valid_until: lien?.payoff_valid_until ?? '',
  verification_status: lien?.verification_status ?? 'pending',
  payoff_statement_id: lien?.payoff_statement_id ?? null,
});

export const lienBodyOf = (form: LienForm): LienDto => ({
  id: form.id,
  ownership_status: form.ownership_status,
  registered_owner: textOrNull(form.registered_owner),
  lender_name: textOrNull(form.lender_name),
  loan_balance: numberOf(form.loan_balance),
  payoff_amount: numberOf(form.payoff_amount),
  payoff_valid_until: form.payoff_valid_until || null,
  verification_status: form.verification_status,
  payoff_statement_id: form.payoff_statement_id,
});

/** The rules of the backend, so Save waits until they are met. */
export const isLienComplete = (form: LienForm): boolean => {
  if (NEEDS_LENDER.includes(form.ownership_status) && !form.lender_name.trim()) return false;
  if (form.verification_status !== 'verified') return true;
  return (
    numberOf(form.payoff_amount) !== null &&
    form.payoff_valid_until !== '' &&
    form.payoff_statement_id !== null
  );
};

/** Several photos of one side are numbered: Damage 1, Damage 2. */
export const photoCaptions = (
  photos: Appraisal['photo_items'],
  nameOf: (view: Appraisal['photo_items'][number]['view_code']) => string,
): string[] =>
  photos.map(({ view_code: view }, index) => {
    const isSame = ({ view_code: other }: (typeof photos)[number]) => other === view;
    const hasMore = photos.filter(isSame).length > 1;
    return hasMore
      ? `${nameOf(view)} ${photos.slice(0, index + 1).filter(isSame).length}`
      : nameOf(view);
  });
