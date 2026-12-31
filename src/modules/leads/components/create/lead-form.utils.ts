import { vehicleName, type Vehicle } from '@/modules/inventory';
import type { Pipeline } from '@/modules/pipelines';
import { amountOf, DEFAULT_FREQUENCY } from '../../lead-profile.constants';
import type { LeadCustomer, LeadDetail, UpdateLeadDto } from '../../leads.types';
import type { SelectOption } from '@/shared/types/common.types';
import { CREATE_LEAD_TEXT, EMPTY_LEAD } from './lead-create.constants';
import type { CreateLeadValues, CustomerValues } from './lead-create.types';

const COUNTRY_CODE = /^\+1\s*/;

/** The phone box shows the number after the country code, which the form adds back on save. */
const localPhone = (phone: string | null): string => phone?.replace(COUNTRY_CODE, '') ?? '';
const fullPhone = (phone: string): string => {
  const number = phone.trim();
  return number && !number.startsWith('+') ? `+1 ${number}` : number;
};

/** An amount as the form shows it; empty when not known. */
const textOf = (amount: number | null | undefined): string =>
  amount === null || amount === undefined ? '' : String(amount);

/** The contact fields of the customer of a lead; a demo lead has only a name, phone and email. */
export const customerValuesOf = ({ customer, name, phone, email }: LeadDetail): CustomerValues => {
  const [firstName = '', ...rest] = name.split(' ');
  return {
    first_name: customer?.first_name ?? firstName,
    last_name: customer?.last_name ?? rest.join(' '),
    phone: localPhone(customer ? customer.phone : phone),
    mobile: localPhone(customer?.mobile ?? null),
    email: customer ? (customer.email ?? '') : email,
    preferred_channel: customer?.preferred_channel ?? '',
    language_code: customer?.language_code ?? '',
    email_opt_out: customer?.email_opt_out ? 'yes' : '',
    sms_opt_out: customer?.sms_opt_out ? 'yes' : '',
  };
};

/** The contact fields as the requests send them. */
export const contactBodyOf = (form: CustomerValues) => ({
  first_name: form.first_name.trim(),
  last_name: form.last_name.trim(),
  phone: fullPhone(form.phone),
  mobile: fullPhone(form.mobile),
  email: form.email.trim(),
  preferred_channel: form.preferred_channel || null,
  language_code: form.language_code || null,
  email_opt_out: form.email_opt_out === 'yes',
  sms_opt_out: form.sms_opt_out === 'yes',
});

/** The body that saves the customer; undefined when the form changed nothing of it. */
export const customerChangeOf = (
  lead: LeadDetail,
  form: CustomerValues,
): LeadCustomer | undefined => {
  if (!lead.customer) return undefined;
  const body = contactBodyOf(form);
  const saved = contactBodyOf(customerValuesOf(lead));
  if (JSON.stringify(body) === JSON.stringify(saved)) return undefined;
  return {
    ...body,
    phone: body.phone || null,
    mobile: body.mobile || null,
    email: body.email || null,
    row_version: lead.customer.row_version,
  };
};

/** The form values of a saved lead. */
export const toValues = (lead: LeadDetail): CreateLeadValues => {
  const { profile, trade_in: tradeIn, fields } = lead;
  return {
    ...EMPTY_LEAD,
    ...customerValuesOf(lead),
    location_id: lead.store_id ?? '',
    pipeline_id: lead.pipeline?.id ?? '',
    stage_id: lead.stage?.id ?? '',
    owner_id: lead.owner?.id ?? '',
    finance_advisor_id: fields?.finance_advisor_id ?? '',
    source_id: lead.source_id,
    subsource_id: fields?.subsource_id ?? '',
    campaign_id: lead.campaign_id ?? '',
    lead_type: fields?.lead_type ?? '',
    purchase_type: lead.purchase_type ?? EMPTY_LEAD.purchase_type,
    budget_min: textOf(profile.budget_min),
    budget_max: textOf(profile.budget_max),
    payment_goal: textOf(profile.payment_goal),
    max_down_payment: textOf(profile.max_down_payment),
    timeframe: profile.purchase_timeframe ?? '',
    payment_frequency: fields?.payment_frequency ?? '',
    max_biweekly_budget: textOf(fields?.max_biweekly_budget),
    cosigner_available: fields?.cosigner_available ?? '',
    store_visit_date: fields?.store_visit_date ?? '',
    has_trade: tradeIn ? 'yes' : (fields?.has_trade ?? ''),
    tradeVehicle: tradeIn?.vehicle ?? '',
    tradeValue: textOf(tradeIn?.trade_value),
    tradePayoff: textOf(tradeIn?.payoff_amount),
  };
};

/** The pipeline of the form: the chosen one, else that of the purchase type, else the default. */
export const pipelineOf = (
  pipelines: readonly Pipeline[],
  { pipeline_id: id, purchase_type: type }: CreateLeadValues,
): Pipeline | undefined =>
  pipelines.find((pipeline) => pipeline.id === id) ??
  pipelines.find(({ default_rule: rule }) => rule?.purchase_type === type) ??
  pipelines.find(({ is_default: isDefault }) => isDefault);

/** The stage chosen for a new lead: Contacted, found by its rule, else the first open one. */
export const startStageOf = (pipeline: Pipeline | undefined): string => {
  const { stages = [] } = pipeline ?? {};
  const start =
    stages.find(({ auto_rule: rule }) => rule === 'first_contact') ??
    stages.find(({ type }) => type === 'open') ??
    stages[0];
  return start?.id ?? '';
};

/** Year, make, model and trim; two of the same name also show their stock number. */
export const vehicleOptionsOf = (vehicles: readonly Vehicle[]): SelectOption<string>[] => {
  const names = vehicles.map(vehicleName);
  return vehicles.map((vehicle, index) => {
    const name = vehicleName(vehicle);
    const isTwin = names.some((other, at) => at !== index && other === name);
    return {
      value: vehicle.id,
      label: isTwin ? `${name} · ${CREATE_LEAD_TEXT.STOCK}${vehicle.stock_number}` : name,
    };
  });
};

/** The vehicles as the request sends them; also shows whether an edit changed them. */
export const choicesOf = (vehicles: readonly Vehicle[], primaryId: string | undefined) =>
  vehicles.map(({ id }) => ({ inventory_vehicle_id: id, is_primary: id === primaryId }));

/** The part of the body that a new lead and an edit share. */
export const dealBodyOf = (form: CreateLeadValues) => {
  const tradeVehicle = form.has_trade === 'yes' && form.tradeVehicle.trim();
  return {
    source_id: form.source_id,
    subsource_id: form.subsource_id || null,
    campaign_id: form.campaign_id || null,
    lead_type: form.lead_type || null,
    finance_advisor_id: form.finance_advisor_id || null,
    purchase_type: form.purchase_type,
    profile: {
      budget_min: amountOf(form.budget_min),
      budget_max: amountOf(form.budget_max),
      payment_goal: amountOf(form.payment_goal),
      max_down_payment: amountOf(form.max_down_payment),
      purchase_timeframe: form.timeframe || null,
    },
    payment_frequency: form.payment_frequency || DEFAULT_FREQUENCY,
    max_biweekly_budget: amountOf(form.max_biweekly_budget),
    cosigner_available: form.cosigner_available || null,
    store_visit_date: form.store_visit_date || null,
    has_trade: form.has_trade || null,
    trade_in: tradeVehicle
      ? {
          vehicle: tradeVehicle,
          trade_value: amountOf(form.tradeValue) ?? 0,
          payoff_amount: amountOf(form.tradePayoff) ?? 0,
        }
      : null,
  };
};

/** The body of an edit. What moves the lead or needs another permission goes only when it changed. */
export const leadChangesOf = (saved: CreateLeadValues, now: CreateLeadValues): UpdateLeadDto => ({
  ...dealBodyOf(now),
  ...(now.location_id !== saved.location_id && { store_id: now.location_id }),
  ...((now.pipeline_id !== saved.pipeline_id || now.stage_id !== saved.stage_id) && {
    pipeline_id: now.pipeline_id,
    stage_id: now.stage_id,
  }),
  ...(now.owner_id && now.owner_id !== saved.owner_id && { owner_id: now.owner_id }),
  ...(now.note.trim() && { note: now.note }),
});
