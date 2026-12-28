import { PASSWORD_MIN } from '@/shared/constants/validation.constants';
import { STRENGTH_LEVELS, TOO_SHORT } from './auth.constants';
import type { StrengthLevel } from './auth.types';

const CHECKS: readonly RegExp[] = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/];

/** Shown under a new password: the more kinds of characters, the stronger. */
export const strengthOf = (password: string): StrengthLevel => {
  if (password.length < PASSWORD_MIN)
    return password ? TOO_SHORT : (STRENGTH_LEVELS[0] ?? TOO_SHORT);
  const passed = CHECKS.filter((check) => check.test(password)).length;
  return STRENGTH_LEVELS[passed] ?? TOO_SHORT;
};

/** The moment, in milliseconds, a code that works for `expiresIn` seconds stops working. */
export const expiresAtOf = (expiresIn: number): number => Date.now() + expiresIn * 1000;

/** 599 → "9:59". */
export const formatSeconds = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
