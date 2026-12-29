import { skipToken } from '@reduxjs/toolkit/query/react';
import { useEffect, useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import { POSTAL_CODE_MAX } from '@/shared/constants/validation.constants';
import { notify } from '@/shared/utils/notify';
import { email, phone, postalCode, required } from '@/shared/utils/validation';
import {
  useCreateTenantMutation,
  useGetTenantQuery,
  useUpdateTenantMutation,
} from '../tenants.api';
import { TENANTS_TEXT } from '../tenants.constants';
import type { TenantDetail, TenantDialogProps, TenantFormDialogProps } from '../tenants.types';
import { CityField } from './city-field';
import { LogoField } from './logo-field';

const RULES = {
  name: required,
  owner_name: required,
  email,
  phone,
  location_name: required,
  street_address: required,
  city: required,
  country: required,
  postal_code: postalCode,
};

const toForm = (tenant?: TenantDetail) => ({
  name: tenant?.name ?? '',
  owner_name: tenant?.owner.name ?? '',
  email: tenant?.owner.email ?? '',
  phone: tenant?.owner.phone ?? '',
  location_name: tenant?.location.name ?? '',
  street_address: tenant?.location.street_address ?? '',
  city: tenant?.location.city ?? '',
  country: tenant?.location.country ?? '',
  postal_code: tenant?.location.postal_code ?? '',
});

/** One form for both APIs: POST creates the dealership and the owner's login, PATCH saves changes. */
function TenantFormDialog({ tenant, onClose }: TenantFormDialogProps) {
  const form = useForm(toForm(tenant), RULES);
  const [logoUrl, setLogoUrl] = useState(tenant?.logo_url ?? null);
  const [createTenant, created] = useCreateTenantMutation();
  const [updateTenant, updated] = useUpdateTenantMutation();
  const { isLoading, error } = tenant ? updated : created;

  const save = (sendInvite: boolean) =>
    form.submit(
      async ({ name, owner_name: ownerName, email: login, phone: ownerPhone, ...location }) => {
        const { location_name: locationName, ...address } = location;
        const body = {
          name,
          owner: { name: ownerName, email: login, phone: ownerPhone },
          logo_url: logoUrl,
          location: { name: locationName, ...address },
        };
        if (tenant) {
          const { data } = await updateTenant({ id: tenant.id, body });
          if (!data) return;
          notify.success(TENANTS_TEXT.SAVED);
        } else {
          const { data } = await createTenant({ ...body, send_invite: sendInvite });
          if (!data) return;
          if (data.initial_password)
            notify.success(`${TENANTS_TEXT.CREATED_LOGIN} ${login} / ${data.initial_password}`);
          else if (data.email_sent) notify.success(`${TENANTS_TEXT.CREATED} ${login}.`);
          else notify.warning(TENANTS_TEXT.INVITE_NOT_SENT);
        }
        onClose();
      },
    );

  const busyLabel = tenant ? TENANTS_TEXT.SAVING : TENANTS_TEXT.CREATING;

  return (
    <FormDialog
      title={tenant ? TENANTS_TEXT.EDIT : TENANTS_TEXT.ADD}
      submitLabel={tenant ? TENANTS_TEXT.SAVE : TENANTS_TEXT.CREATE_ONLY}
      busyLabel={isLoading ? busyLabel : undefined}
      size="lg"
      leading={<LogoField name={form.values.name} value={logoUrl} onChange={setLogoUrl} />}
      error={error}
      isDisabled={isLoading}
      onSubmit={save(false)}
      // "Create and invite" button: hidden for now, uncomment these lines to show it again
      // extraAction={
      //   tenant ? undefined : { label: TENANTS_TEXT.CREATE, onClick: save(true) }
      // }
      onClose={onClose}
    >
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField label={TENANTS_TEXT.NAME} isRequired {...form.field('name')} />
        <TextField
          label={TENANTS_TEXT.OWNER_NAME}
          autoComplete="off"
          isRequired
          {...form.field('owner_name')}
        />
        <TextField label={TENANTS_TEXT.PHONE} type="tel" isRequired {...form.field('phone')} />
        <TextField label={TENANTS_TEXT.EMAIL} type="email" isRequired {...form.field('email')} />
      </div>
      {!tenant && <p className="text-muted -mt-2 text-xs">{TENANTS_TEXT.INVITE_HINT}</p>}
      <hr className="border-line" />
      <h4 className="-mb-2 font-semibold">{TENANTS_TEXT.LOCATION}</h4>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField label={TENANTS_TEXT.LOCATION_NAME} isRequired {...form.field('location_name')} />
        <TextField
          label={TENANTS_TEXT.STREET_ADDRESS}
          autoComplete="off"
          isRequired
          {...form.field('street_address')}
        />
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-3">
        <CityField
          value={form.values.city}
          error={form.field('city').error}
          onChange={(city) => form.change({ city })}
        />
        <TextField
          label={TENANTS_TEXT.COUNTRY}
          autoComplete="off"
          isRequired
          {...form.field('country')}
        />
        <TextField
          label={TENANTS_TEXT.POSTAL_CODE}
          autoComplete="off"
          maxLength={POSTAL_CODE_MAX}
          isRequired
          {...form.field('postal_code')}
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
