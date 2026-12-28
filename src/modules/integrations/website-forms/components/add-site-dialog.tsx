'use client';

import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import { required } from '@/shared/utils/validation';
import { useCreateSiteMutation } from '../website-forms.api';
import { WEBSITE_TEXT } from '../website-forms.constants';
import type { AddSiteDialogProps, CreateSiteDto } from '../website-forms.types';

const EMPTY: CreateSiteDto = { name: '', domain: '' };

/** Only https:// and a last slash are dropped here; the backend checks the address. */
const domainOf = (value: string): string =>
  value
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');

export function AddSiteDialog({ onClose, onCreated }: AddSiteDialogProps) {
  const { field, submit, values } = useForm(EMPTY, { name: required, domain: required });
  const [create, { isLoading, error }] = useCreateSiteMutation();

  return (
    <FormDialog
      title={WEBSITE_TEXT.ADD}
      submitLabel={WEBSITE_TEXT.CREATE}
      error={error}
      isDisabled={isLoading}
      onClose={onClose}
      onSubmit={submit(async () => {
        const { data } = await create({
          name: values.name.trim(),
          domain: domainOf(values.domain),
        });
        if (data) onCreated(data);
      })}
    >
      <TextField
        label={WEBSITE_TEXT.NAME}
        isRequired
        maxLength={80}
        placeholder={WEBSITE_TEXT.NAME_PLACEHOLDER}
        {...field('name')}
      />
      <TextField
        label={WEBSITE_TEXT.DOMAIN}
        isRequired
        placeholder={WEBSITE_TEXT.DOMAIN_PLACEHOLDER}
        {...field('domain')}
      />
    </FormDialog>
  );
}
