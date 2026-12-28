import { useRouter } from 'next/navigation';
import { Button } from '@/shared/components/ui/button';
import { Form } from '@/shared/components/ui/form';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { useResetPasswordMutation } from '../auth.api';
import { AUTH_TEXT, NEW_PASSWORD_RULES } from '../auth.constants';
import type { ResetPasswordFormProps } from '../auth.types';
import { NewPasswordFields } from './new-password-fields';

const EMPTY_FORM = { password: '', confirmation: '' };

/** The checked code goes with the password, so no password changes without it. */
export function ResetPasswordForm({ token, otp, onBack }: ResetPasswordFormProps) {
  const form = useForm(EMPTY_FORM, NEW_PASSWORD_RULES);
  const [resetPassword, { isLoading, error }] = useResetPasswordMutation();
  const router = useRouter();

  const handleSubmit = form.submit(async ({ password }) => {
    const result = await resetPassword({ token, otp, password });
    if (result.error) return;
    notify.success(AUTH_TEXT.PASSWORD_CHANGED);
    router.replace(ROUTES.LOGIN);
  });

  return (
    <>
      <Form
        submitLabel={AUTH_TEXT.RESET}
        error={error}
        isDisabled={isLoading}
        onSubmit={handleSubmit}
      >
        <NewPasswordFields field={form.field} />
      </Form>
      <Button variant="ghost" className="mt-3 w-full" onClick={onBack}>
        {AUTH_TEXT.BACK}
      </Button>
    </>
  );
}
