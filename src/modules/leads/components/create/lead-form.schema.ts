import { z } from 'zod';
import type { Rule } from '@/shared/types/form.types';
import { rulesFromSchema } from '@/shared/utils/schema-rules';
import { email, phone, required } from '@/shared/utils/validation';
import { amountOf } from '../../lead-profile.constants';
import { CREATE_LEAD_TEXT, EMPTY_LEAD } from './lead-create.constants';

/** The backend refuses more, to stop typing mistakes. */
const AMOUNT_MAX = 10_000_000;

const text = (rule: Rule) =>
  z.string().superRefine((value, context) => {
    const message = rule(value);
    if (message) context.addIssue({ code: 'custom', message });
  });
/** Checked only when it is filled in. */
const optional = (rule: Rule) => text((value) => (value.trim() ? rule(value) : undefined));

const amount = optional((value) => {
  const number = amountOf(value);
  return number === null || number < 0 || number > AMOUNT_MAX ? CREATE_LEAD_TEXT.AMOUNT : undefined;
});

/** What must be right before a lead is saved; fields without a rule are lists to choose from. */
const leadFormSchema = z
  .object({
    first_name: text(required),
    phone: optional(phone),
    mobile: optional(phone),
    email: optional(email),
    owner_id: text(required),
    budget_min: amount,
    budget_max: amount,
    max_down_payment: amount,
    payment_goal: amount,
    payment_frequency: z.string(),
    max_biweekly_budget: amount,
    has_trade: z.string(),
    tradeVehicle: z.string(),
    tradeValue: amount,
    tradePayoff: amount,
  })
  .superRefine((form, context) => {
    const issue = (key: keyof typeof form, message: string) =>
      context.addIssue({ code: 'custom', path: [key], message });

    if (![form.phone, form.mobile, form.email].some((value) => value.trim())) {
      issue('phone', CREATE_LEAD_TEXT.PHONE_OR_EMAIL);
    }
    const min = amountOf(form.budget_min);
    const max = amountOf(form.budget_max);
    if (min !== null && max !== null && min > max) {
      issue('budget_max', CREATE_LEAD_TEXT.BUDGET_ORDER);
    }
    if (form.payment_goal.trim() && !form.payment_frequency) {
      issue('payment_frequency', CREATE_LEAD_TEXT.NEEDS_FREQUENCY);
    }
    // The amounts need the vehicle they are for
    const hasAmount = form.tradeValue.trim() || form.tradePayoff.trim();
    const missingVehicle = required(form.tradeVehicle);
    if (form.has_trade === 'yes' && hasAmount && missingVehicle) {
      issue('tradeVehicle', missingVehicle);
    }
  });

export const LEAD_FORM_RULES = rulesFromSchema(leadFormSchema, EMPTY_LEAD);
