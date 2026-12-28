import { skipToken } from '@reduxjs/toolkit/query/react';
import { useEffect, useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { email, phone, required } from '@/shared/utils/validation';
import {
  useCreateTenantMutation,
  useGetTenantQuery,
  useUpdateTenantMutation,
} from '../platform.api';
import { PLATFORM_TEXT } from '../platform.constants';
import type { TenantDetail, TenantDialogProps, TenantFormDialogProps } from '../platform.types';
import { CityField } from './city-field';
import { LogoField } from './logo-field';

const RULES = {
  name: required,
  owner_name: required,
  email,
  phone,
  location_name: required,
  city: required,
};

const toForm = (tenant?: TenantDetail) => ({
  name: tenant?.name ?? '',
  owner_name: tenant?.owner.name ?? '',
  email: tenant?.owner.email ?? '',
  phone: tenant?.owner.phone ?? '',
  location_name: tenant?.location.name ?? '',
  city: tenant?.location.city ?? '',
});

/** One form for both APIs: POST creates the dealership and invites the owner, PATCH saves changes. */
function TenantFormDialog({ tenant, onClose }: TenantFormDialogProps) {
  const form = useForm(toForm(tenant), RULES);
  const [logoUrl, setLogoUrl] = useState(tenant?.logo_url ?? null);
  const [createTenant, created] = useCreateTenantMutation();
  const [updateTenant, updated] = useUpdateTenantMutation();
  const { isLoading, error } = tenant ? updated : created;

  const save = form.submit(
    async ({ name, owner_name: ownerName, location_name: locationName, city, ...contact }) => {
      const body = {
        name,
        owner: { name: ownerName, ...contact },
        logo_url: logoUrl,
        location: { name: locationName, city },
      };
      if (tenant) {
        const { data } = await updateTenant({ id: tenant.id, body });
        if (!data) return;
        notify.success(PLATFORM_TEXT.SAVED);
      } else {
        const { data } = await createTenant(body);
        if (!data) return;
        if (data.email_sent) notify.success(PLATFORM_TEXT.CREATED);
        else notify.warning(PLATFORM_TEXT.INVITE_NOT_SENT);
      }
      onClose();
    },
  );

  return (
    <FormDialog
      title={tenant ? PLATFORM_TEXT.EDIT : PLATFORM_TEXT.ADD}
      submitLabel={tenant ? PLATFORM_TEXT.SAVE : PLATFORM_TEXT.CREATE}
      size="lg"
      leading={<LogoField name={form.values.name} value={logoUrl} onChange={setLogoUrl} />}
      error={error}
      isDisabled={isLoading}
      onSubmit={save}
      onClose={onClose}
    >
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField label={PLATFORM_TEXT.NAME} isRequired {...form.field('name')} />
        <TextField
          label={PLATFORM_TEXT.OWNER_NAME}
          autoComplete="off"
          isRequired
          {...form.field('owner_name')}
        />
        <TextField label={PLATFORM_TEXT.PHONE} type="tel" isRequired {...form.field('phone')} />
        <TextField label={PLATFORM_TEXT.EMAIL} type="email" isRequired {...form.field('email')} />
      </div>
      {!tenant && <p className="text-muted -mt-2 text-xs">{PLATFORM_TEXT.INVITE_HINT}</p>}
      <hr className="border-line" />
      <h4 className="-mb-2 font-semibold">{PLATFORM_TEXT.LOCATION}</h4>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField
          label={PLATFORM_TEXT.LOCATION_NAME}
          isRequired
          {...form.field('location_name')}
        />
        <CityField
          value={form.values.city}
          error={form.field('city').error}
          onChange={(city) => form.change({ city })}
        />
      </div>
    </FormDialog>
  );
}

/** Add or edit a dealership in a modal; editing loads the dealership first. */
export function TenantDialog({ id, onClose }: TenantDialogProps) {
  const { data, error } = useGetTenantQuery(id ?? skipToken);

  useEffect(() => {
    if (!error) return;
    notify.error(error.message);
    onClose();
  }, [error, onClose]);

  if (error || (id && !data)) return null;
  return <TenantFormDialog tenant={data} onClose={onClose} />;
}
