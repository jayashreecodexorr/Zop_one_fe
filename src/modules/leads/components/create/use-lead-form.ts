import { useState } from 'react';
import { useGetMeQuery } from '@/modules/auth';
import type { Vehicle } from '@/modules/inventory';
import { useGetPipelinesQuery } from '@/modules/pipelines';
import { useLocationFilter } from '@/modules/workspace';
import { leadPath } from '@/shared/constants/routes.constants';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { useUpdateCustomerMutation } from '../../lead-customer.api';
import { useCreateLeadMutation, useUpdateLeadMutation } from '../../leads.api';
import { CREATE_LEAD_TEXT, EMPTY_LEAD } from './lead-create.constants';
import type { CreateLeadValues, LeadFormProps, LinkedCustomer } from './lead-create.types';
import { useCustomValues } from './use-custom-values';
import { LEAD_FORM_RULES } from './lead-form.schema';
import {
  choicesOf,
  contactBodyOf,
  customerChangeOf,
  dealBodyOf,
  startStageOf,
  leadChangesOf,
  pipelineOf,
  toValues,
} from './lead-form.utils';

/** The values of the lead form and how they are saved, for a new lead and for an edit. */
export function useLeadForm({ lead, customer: known, defaults, onAddAnother }: LeadFormProps) {
  const router = useAppRouter();
  const { data: me } = useGetMeQuery();
  const initial = lead
    ? toValues(lead)
    : { ...EMPTY_LEAD, owner_id: me?.id ?? '', ...defaults, ...known?.values };
  const form = useForm(initial, LEAD_FORM_RULES);
  const [customer, setCustomer] = useState<LinkedCustomer | null>(known ?? null);
  const savedBdcIds = lead?.bdc.map(({ id }) => id) ?? [];
  const [bdcIds, setBdcIds] = useState(savedBdcIds);
  // Vehicles come only from the inventory; one no longer in stock cannot be picked again
  const savedVehicles =
    lead?.vehicles.flatMap(({ inventory }) => (inventory ? [inventory] : [])) ?? [];
  const savedPrimaryId = lead?.vehicles.find(({ is_primary: isPrimary }) => isPrimary)?.inventory
    ?.id;
  const [vehicles, setVehicles] = useState<Vehicle[]>(savedVehicles);
  const [primaryId, setPrimaryId] = useState(savedPrimaryId);

  const { data: pipelines = [] } = useGetPipelinesQuery('leads');
  const pipeline = pipelineOf(pipelines, form.values);
  // A new lead belongs to the chosen location, else to the one the sidebar names; a saved lead keeps its own
  const { locations, location } = useLocationFilter();
  const values: CreateLeadValues = {
    ...form.values,
    location_id: form.values.location_id || location?.id || locations[0]?.id || '',
    pipeline_id: pipeline?.id ?? '',
    stage_id: form.values.stage_id || startStageOf(pipeline),
  };

  const custom = useCustomValues(lead?.id);

  const [createLead, created] = useCreateLeadMutation();
  const [updateLead, updated] = useUpdateLeadMutation();
  const [updateCustomer, contact] = useUpdateCustomerMutation();
  const request = lead ? updated : created;

  const save = async (addsAnother: boolean) => {
    const choices = choicesOf(vehicles, primaryId);
    if (lead) {
      // The customer first: when it cannot be saved the form stays open with the reason
      const contactChange = customerChangeOf(lead, values);
      if (contactChange) {
        const saved = await updateCustomer({ id: lead.customer_id, body: contactChange });
        if (saved.error) return;
      }
      const isSameVehicles =
        JSON.stringify(choices) === JSON.stringify(choicesOf(savedVehicles, savedPrimaryId));
      const { data } = await updateLead({
        id: lead.id,
        body: {
          ...leadChangesOf(toValues(lead), values),
          ...custom.body,
          // Sent only when changed: a missing vehicle is removed
          ...(!isSameVehicles && { vehicles: choices }),
          ...(bdcIds.join() !== savedBdcIds.join() && { bdc_ids: bdcIds }),
        },
      });
      if (!data) return;
      notify.success(CREATE_LEAD_TEXT.UPDATED);
      router.push(leadPath(data.id));
      return;
    }

    const { data } = await createLead({
      ...dealBodyOf(values),
      ...contactBodyOf(values),
      ...custom.body,
      pipeline_id: values.pipeline_id || null,
      stage_id: values.stage_id || null,
      owner_id: values.owner_id || null,
      bdc_ids: bdcIds,
      vehicles: choices,
      note: values.note,
      store_id: values.location_id,
      customer_id: customer?.id ?? null,
      status_code: values.status_code,
    });
    if (!data) return;
    notify.success(
      data.is_existing_customer
        ? `${CREATE_LEAD_TEXT.ADDED_TO_CUSTOMER} ${data.name}`
        : CREATE_LEAD_TEXT.SAVED,
    );
    if (addsAnother && onAddAnother)
      onAddAnother({ location_id: values.location_id, pipeline_id: values.pipeline_id });
    else router.push(leadPath(data.id));
  };

  return {
    values,
    field: form.field,
    change: form.change,
    submit: (addsAnother: boolean) => form.submit(() => save(addsAnother)),
    isSaving: request.isLoading || contact.isLoading,
    error: contact.error?.message ?? request.error?.message,
    customer,
    unlinkCustomer: () => setCustomer(null),
    pipelines,
    pipeline,
    bdcIds,
    setBdcIds,
    custom: custom.section,
    picker: {
      vehicles,
      primaryId,
      onAdd: (vehicle: Vehicle) => {
        setVehicles([...vehicles, vehicle]);
        setPrimaryId((current) => current ?? vehicle.id);
      },
      onRemove: (vehicleId: string) => {
        const rest = vehicles.filter(({ id }) => id !== vehicleId);
        setVehicles(rest);
        if (primaryId === vehicleId) setPrimaryId(rest[0]?.id);
      },
    },
  };
}
