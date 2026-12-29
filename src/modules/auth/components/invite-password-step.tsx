import { Form } from '@/shared/components/ui/form';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { useForm } from '@/shared/hooks/use-form';
import { AUTH_TEXT, NEW_PASSWORD_RULES } from '../auth.constants';
import type { InvitePasswordStepProps } from '../auth.types';
import { NewPasswordFields } from './new-password-fields';

const EMPTY_FORM = { password: '', confirmation: '' };

export function InvitePasswordStep({ error, isBusy, onSubmit }: InvitePasswordStepProps) {
  const form = useForm(EMPTY_FORM, NEW_PASSWORD_RULES);

  return (
    <Form
      submitLabel={AUTH_TEXT.ACCEPT}
      error={error}
      busyLabel={isBusy ? COMMON_TEXT.BUSY : undefined}
      isDisabled={isBusy}
      onSubmit={form.submit(onSubmit)}
    >
      <NewPasswordFields field={form.field} />
    </Form>
  );
}
