import { DEMO_EXPIRED_OTP, DEMO_OTP, type CodeSent } from '@/modules/auth';
import type { ApiErrorCode } from '@/shared/types/api.types';

/** Emailed codes work for 10 minutes. */
const CODE_SECONDS = 600;

/** When the code of each key (a reset or invite token) stops working, in milliseconds. */
const EXPIRIES = new Map<string, number>();

export const issueCode = (key: string, seconds = CODE_SECONDS): CodeSent => {
  EXPIRIES.set(key, Date.now() + seconds * 1000);
  return { expires_in: seconds };
};

/** Every code is DEMO_OTP; DEMO_EXPIRED_OTP shows the expired error. */
export const codeError = (key: string, otp: string): ApiErrorCode | undefined => {
  const expiresAt = EXPIRIES.get(key);
  if (expiresAt === undefined || expiresAt < Date.now() || otp === DEMO_EXPIRED_OTP) {
    return 'OTP_EXPIRED';
  }
  return otp === DEMO_OTP ? undefined : 'OTP_INVALID';
};

/** A used code stops working. */
export const dropCode = (key: string): void => {
  EXPIRIES.delete(key);
};
