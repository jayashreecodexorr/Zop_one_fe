import { FREQUENCY_SHORT, VEHICLE_INTEREST_TEXT } from './vehicle-interest.constants';
import type { Worksheet } from './vehicle-interest.types';

/** $412.50 / month; undefined while no payment option is chosen. */
export const paymentOf = (worksheet: Worksheet): string | undefined => {
  const { payment_amount: amount, payment_frequency: frequency } = worksheet;
  if (amount === null || frequency === null) return undefined;
  return `$${amount.toFixed(2)} ${VEHICLE_INTEREST_TEXT.PER} ${FREQUENCY_SHORT[frequency]}`;
};
