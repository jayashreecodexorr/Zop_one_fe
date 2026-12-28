import { TextField } from '@/shared/components/ui/text-field';
import { AUTH_TEXT } from '../auth.constants';
import type { NewPasswordFieldsProps } from '../auth.types';
import { PasswordStrength } from './password-strength';

/** Use it with NEW_PASSWORD_RULES. */
export function NewPasswordFields({ field }: NewPasswordFieldsProps) {
  return (
    <>
      <TextField
        label={AUTH_TEXT.NEW_PASSWORD}
        type="password"
        autoComplete="new-password"
        placeholder={AUTH_TEXT.PASSWORD_HINT}
        {...field('password')}
      />
      <PasswordStrength password={field('password').value} />
      <TextField
        label={AUTH_TEXT.CONFIRM_PASSWORD}
        type="password"
        autoComplete="new-password"
        {...field('confirmation')}
      />
    </>
  );
}
