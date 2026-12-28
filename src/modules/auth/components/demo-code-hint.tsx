import { ENV } from '@/shared/constants/env.constants';
import { AUTH_TEXT, DEMO_OTP } from '../auth.constants';

/** Only while the mock API is used: the code it accepts. */
export function DemoCodeHint() {
  if (!ENV.USE_MOCK) return null;
  return (
    <p className="text-muted text-center text-xs">
      {AUTH_TEXT.DEMO_CODE} <span className="font-semibold">{DEMO_OTP}</span>
    </p>
  );
}
