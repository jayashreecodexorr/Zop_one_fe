import { Form } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import type { FormRules } from '@/shared/types/form.types';
import { notify } from '@/shared/utils/notify';
import { newPassword, required } from '@/shared/utils/validation';
import { useChangePasswordMutation } from '../auth.api';
import { AUTH_TEXT, NEW_PASSWORD_RULES } from '../auth.constants';
import type { ChangePasswordValues } from '../auth.types';
import { NewPasswordFields } from './new-password-fields';

const EMPTY_FORM: ChangePasswordValues = { current: '', password: '', confirmation: '' };

const RULES: FormRules<ChangePasswordValues> = {
  ...NEW_PASSWORD_RULES,
  current: required,
  password: (value, { current }) =>
    newPassword(value) ?? (value === current ? AUTH_TEXT.SAME_PASSWORD : undefined),
};

/** Needs the current password; no code by email, because the user is logged in. */
export function ChangePasswordForm() {
  const form = useForm(EMPTY_FORM, RULES);
  const [changePassword, { isLoading, error }] = useChangePasswordMutation();

  const handleSubmit = form.submit(async ({ current, password }) => {
    const result = await changePassword({ current_password: current, new_password: password });
    if (result.error) return;
    notify.success(AUTH_TEXT.PASSWORD_SAVED);
    form.reset();
  });

  return (
    <Form
      submitLabel={AUTH_TEXT.SAVE_PASSWORD}
      error={error}
      isDisabled={isLoading}
      onSubmit={handleSubmit}
    >
      <TextField
        label={AUTH_TEXT.CURRENT_PASSWORD}
        type="password"
        autoComplete="current-password"
        {...form.field('current')}
      />
      <NewPasswordFields field={form.field} />
    </Form>
  );
}
