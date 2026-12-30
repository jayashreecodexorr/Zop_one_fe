import { FileSpreadsheet } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useRef, useState, type SubmitEvent } from 'react';
import type { Vehicle } from '@/modules/inventory';
import { useLocationFilter } from '@/modules/workspace';
import { HeaderAction } from '@/shared/components/layout/breadcrumb';
import { Button } from '@/shared/components/ui/button';
import { FormError } from '@/shared/components/ui/form';
import { leadPath, ROUTES } from '@/shared/constants/routes.constants';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { peopleChanges, peopleOf } from '../../lead-people.utils';
import { useUpdateCustomerMutation } from '../../lead-customer.api';
import { useCreateLeadMutation, useUpdateLeadMutation } from '../../leads.api';
import { BudgetTradeInSection } from './budget-trade-in-section';
import { CustomerSection } from './customer-section';
import { FormStickyBar } from './form-sticky-bar';
import { CREATE_LEAD_RULES, CREATE_LEAD_TEXT, EMPTY_LEAD } from './lead-create.constants';
import type { CreateLeadValues, LeadFormProps, LinkedCustomer } from './lead-create.types';
import {
  choicesOf,
  contactBodyOf,
  customerChangeOf,
  dealBodyOf,
  toValues,
} from './lead-form.utils';
import { LeadDetailsSection } from './lead-details-section';
import { NotesSection } from './notes-section';
import { VehicleInterestSection } from './vehicle-interest-section';

const ImportWizard = dynamic(() => import('@/modules/imports').then((file) => file.ImportWizard));

const FORM_ID = 'lead-form';
const ANOTHER = 'another';

/** Creates a lead, or edits one when `lead` is given. */
export function LeadForm({ lead, customer: known, defaults, onAddAnother }: LeadFormProps) {
  const router = useAppRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const initial = lead ? toValues(lead) : { ...EMPTY_LEAD, ...defaults, ...known?.values };
  const { values, change, field, submit } = useForm(initial, CREATE_LEAD_RULES);
  const [customer, setCustomer] = useState<LinkedCustomer | null>(known ?? null);
  const [isImporting, setIsImporting] = useState(false);
  // Vehicles come only from the inventory; one no longer in stock cannot be picked again
  const savedVehicles =
    lead?.vehicles.flatMap(({ inventory }) => (inventory ? [inventory] : [])) ?? [];
  const savedPrimaryId = lead?.vehicles.find(({ is_primary: isPrimary }) => isPrimary)?.inventory
    ?.id;
  const savedPeople = peopleOf(lead);
  const [people, setPeople] = useState(savedPeople);
  const [vehicles, setVehicles] = useState<Vehicle[]>(savedVehicles);
  const [primaryId, setPrimaryId] = useState(savedPrimaryId);
  // A new lead starts at the sidebar location; a saved lead keeps its location
  const { locations, location } = useLocationFilter();
  const locationId = values.location_id || location?.id || locations[0]?.id || '';
  const [createLead, created] = useCreateLeadMutation();
  const [updateLead, updated] = useUpdateLeadMutation();
  const [updateCustomer, contact] = useUpdateCustomerMutation();
  const { isLoading, error } = lead ? updated : created;

  const removeVehicle = (vehicleId: string) => {
    const rest = vehicles.filter(({ id }) => id !== vehicleId);
    setVehicles(rest);
    if (primaryId === vehicleId) setPrimaryId(rest[0]?.id);
  };

  const save = async (form: CreateLeadValues, addsAnother: boolean) => {
    const choices = choicesOf(vehicles, primaryId);
    const body = dealBodyOf(form);
    // The customer first: when it cannot be saved the form stays open with the reason
    const contactChange = lead && customerChangeOf(lead, form);
    if (contactChange) {
      const saved = await updateCustomer({ id: lead.customer_id, body: contactChange });
      if (saved.error) return;
    }
    // Sent only when changed: a missing vehicle is removed, an empty note unpins
    const changes = lead && {
      ...peopleChanges(savedPeople, people),
      ...(JSON.stringify(choices) !== JSON.stringify(choicesOf(savedVehicles, savedPrimaryId)) && {
        vehicles: choices,
      }),
      ...(form.note.trim() && { note: form.note }),
    };
    const { data } = lead
      ? await updateLead({ id: lead.id, body: { ...body, ...changes } })
      : await createLead({
          ...body,
          owner_id: people.owner_id || null,
          bdc_ids: people.bdc_ids,
          finance_advisor_id: people.finance_advisor_id || null,
          vehicles: choices,
          note: form.note,
          store_id: locationId,
          customer_id: customer?.id ?? null,
          status_code: form.status_code,
          ...contactBodyOf(form),
        });
    if (!data) return;
    if (lead) notify.success(CREATE_LEAD_TEXT.UPDATED);
    else if ('is_existing_customer' in data && data.is_existing_customer)
      notify.success(`${CREATE_LEAD_TEXT.ADDED_TO_CUSTOMER} ${data.name}`);
    else notify.success(CREATE_LEAD_TEXT.SAVED);
    if (addsAnother && onAddAnother)
      onAddAnother({ source_id: form.source_id, location_id: locationId });
    else router.push(leadPath(data.id));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    // Which of the two save buttons was pressed
    const addsAnother = event.nativeEvent.submitter?.getAttribute('value') === ANOTHER;
    submit((values) => save(values, addsAnother))(event);
    // Errors show after this event; the first one is scrolled to and focused
    setTimeout(() => {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      invalid?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      invalid?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="flex flex-1 flex-col bg-slate-50">
      {!lead && (
        <HeaderAction>
          <Button variant="outline" size="sm" onClick={() => setIsImporting(true)}>
            <FileSpreadsheet size={15} />
            {CREATE_LEAD_TEXT.IMPORT}
          </Button>
        </HeaderAction>
      )}
      <form
        ref={formRef}
        id={FORM_ID}
        noValidate
        onSubmit={handleSubmit}
        className="grid flex-1 items-stretch gap-2 p-2 lg:grid-cols-2"
      >
        <CustomerSection
          values={values}
          field={field}
          onChange={change}
          customer={customer}
          onUnlink={() => setCustomer(null)}
          isLocked={lead !== undefined && !lead.customer}
        />
        <LeadDetailsSection
          values={{ ...values, location_id: locationId }}
          onChange={change}
          lead={lead}
          people={people}
          onPeopleChange={(patch) => setPeople((current) => ({ ...current, ...patch }))}
        />
        <div className="flex flex-col gap-2">
          <VehicleInterestSection
            vehicles={vehicles}
            primaryId={primaryId}
            onAdd={(vehicle) => {
              setVehicles([...vehicles, vehicle]);
              setPrimaryId((current) => current ?? vehicle.id);
            }}
            onRemove={removeVehicle}
            onMakePrimary={setPrimaryId}
          />
          <NotesSection value={values.note} onChange={(note) => change({ note })} />
        </div>
        <div className="flex flex-col gap-2">
          <BudgetTradeInSection values={values} field={field} onChange={change} />
          <FormError message={contact.error?.message ?? error?.message} />
        </div>
      </form>
      <FormStickyBar
        formId={FORM_ID}
        cancelHref={lead ? leadPath(lead.id) : ROUTES.LEADS}
        isSaving={isLoading || contact.isLoading}
        isEditing={lead !== undefined}
        anotherValue={ANOTHER}
      />
      {isImporting && <ImportWizard type="leads" onClose={() => setIsImporting(false)} />}
    </div>
  );
}
