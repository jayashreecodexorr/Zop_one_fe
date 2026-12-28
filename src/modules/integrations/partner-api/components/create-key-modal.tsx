'use client';

import { TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import { cn } from '@/shared/utils/cn';
import { required } from '@/shared/utils/validation';
import { useCreateApiKeyMutation } from '../partner-api.api';
import {
  EMPTY_KEY,
  EXPIRY_OPTIONS,
  KEY_SCOPES,
  PARTNER_TEXT,
  SCOPE_ORDER,
} from '../partner-api.constants';
import type { CreateKeyModalProps, KeyScope } from '../partner-api.types';

const DEFAULT_SCOPES: readonly KeyScope[] = ['leads', 'inventory', 'deals'];

export function CreateKeyModal({ onCreated, onClose }: CreateKeyModalProps) {
  const { values, change, field, submit } = useForm(EMPTY_KEY, { name: required });
  const [scopes, setScopes] = useState<readonly KeyScope[]>(DEFAULT_SCOPES);
  const [isTried, setIsTried] = useState(false);
  const [create, { isLoading, error }] = useCreateApiKeyMutation();
  const hasNoScope = isTried && scopes.length === 0;

  const toggle = (scope: KeyScope) =>
    setScopes((current) =>
      current.includes(scope) ? current.filter((item) => item !== scope) : [...current, scope],
    );

  const onValid = async () => {
    if (scopes.length === 0) return;
    const { data } = await create({
      name: values.name.trim(),
      scopes: SCOPE_ORDER.filter((scope) => scopes.includes(scope)),
      expires_in_days: values.expiry === 'never' ? null : Number(values.expiry),
    });
    if (data) onCreated(data);
  };

  return (
    <FormDialog
      title={PARTNER_TEXT.CREATE}
      submitLabel={PARTNER_TEXT.CREATE_KEY}
      error={error}
      isDisabled={isLoading}
      onClose={onClose}
      onSubmit={(event) => {
        setIsTried(true);
        submit(onValid)(event);
      }}
    >
      <div className="flex flex-col gap-1">
        <TextField
          label={PARTNER_TEXT.NAME_LABEL}
          isRequired
          placeholder={PARTNER_TEXT.NAME_PLACEHOLDER}
          maxLength={80}
          {...field('name')}
        />
        <p className="text-muted text-xs">{PARTNER_TEXT.NAME_HINT}</p>
      </div>
      <fieldset className="flex flex-col gap-1 text-xs">
        <legend className="mb-1.5 font-medium">
          {PARTNER_TEXT.PERMISSIONS}
          <span className="text-danger"> *</span>
        </legend>
        {SCOPE_ORDER.map((scope) => (
          <label
            key={scope}
            className={cn(
              'flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2',
              hasNoScope ? 'border-danger' : 'border-line',
            )}
          >
            <input
              type="checkbox"
              checked={scopes.includes(scope)}
              onChange={() => toggle(scope)}
              className="accent-primary size-3.5"
            />
            <span className="w-20 font-semibold">{KEY_SCOPES[scope].label}</span>
            <span className="text-muted">{KEY_SCOPES[scope].hint}</span>
          </label>
        ))}
        {hasNoScope && <p className="text-danger">{PARTNER_TEXT.PERMISSIONS_ERROR}</p>}
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={PARTNER_TEXT.EXPIRES}
          options={EXPIRY_OPTIONS}
          value={values.expiry}
          onChange={(expiry) => change({ expiry: expiry || EMPTY_KEY.expiry })}
        />
      </div>
      <p className="bg-warning-soft text-warning flex items-start gap-2 rounded-lg px-3 py-2 text-xs">
        <TriangleAlert size={14} className="mt-px shrink-0" />
        {PARTNER_TEXT.CREATE_NOTE}
      </p>
    </FormDialog>
  );
}
