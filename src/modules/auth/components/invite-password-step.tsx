import { Form } from '@/shared/components/ui/form';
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
      isDisabled={isBusy}
      onSubmit={form.submit(onSubmit)}
    >
      <NewPasswordFields field={form.field} />
    </Form>
  );
}
