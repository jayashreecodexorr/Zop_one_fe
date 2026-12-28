import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { email, required } from '@/shared/utils/validation';
import { useCreatePlatformUserMutation } from '../platform-users.api';
import { PLATFORM_USERS_TEXT } from '../platform-users.constants';
import type { AddPlatformUserDialogProps } from '../platform-users.types';

export function AddPlatformUserDialog({ onClose }: AddPlatformUserDialogProps) {
  const form = useForm({ name: '', email: '' }, { name: required, email });
  const [createUser, { isLoading, error }] = useCreatePlatformUserMutation();

  const handleSubmit = form.submit(async (values) => {
    const result = await createUser(values);
    if (result.error) return;
    notify.success(PLATFORM_USERS_TEXT.ADDED);
    onClose();
  });

  return (
    <FormDialog
      title={PLATFORM_USERS_TEXT.ADD}
      submitLabel={PLATFORM_USERS_TEXT.INVITE}
      error={error}
      isDisabled={isLoading}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <TextField label={PLATFORM_USERS_TEXT.NAME} autoComplete="off" {...form.field('name')} />
      <TextField label={PLATFORM_USERS_TEXT.EMAIL} type="email" {...form.field('email')} />
      <p className="text-muted text-xs">{PLATFORM_USERS_TEXT.ADD_HINT}</p>
    </FormDialog>
  );
}
