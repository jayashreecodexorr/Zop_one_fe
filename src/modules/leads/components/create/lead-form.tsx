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
import { amountOf } from '../../lead-profile.constants';
import { useCreateLeadMutation, useUpdateLeadMutation } from '../../leads.api';
import type { LeadDetail } from '../../leads.types';
import { BudgetTradeInSection } from './budget-trade-in-section';
import { CustomerSection } from './customer-section';
import { FormStickyBar } from './form-sticky-bar';
import {
  CREATE_LEAD_RULES,
  CREATE_LEAD_TEXT,
  EMPTY_LEAD,
  TRADE_RULES,
} from './lead-create.constants';
import type { CreateLeadValues, LeadFormProps, LinkedCustomer } from './lead-create.types';
import { LeadDetailsSection } from './lead-details-section';
import { NotesSection } from './notes-section';
import { VehicleInterestSection } from './vehicle-interest-section';

const ImportWizard = dynamic(() => import('@/modules/imports').then((file) => file.ImportWizard));

const FORM_ID = 'lead-form';
const ANOTHER = 'another';

const COUNTRY_CODE = /^\+1\s*/;

/** The phone box shows the number after the country code, which the form adds back on save. */
const localPhone = (phone: string): string => phone.replace(COUNTRY_CODE, '');
const fullPhone = (phone: string): string => {
  const number = phone.trim();
  return number && !number.startsWith('+') ? `+1 ${number}` : number;
};

/** An amount as the form shows it; empty when not known. */
const textOf = (amount: number | null | undefined): string =>
  amount === null || amount === undefined ? '' : String(amount);

/** The form values of a saved lead. */
const toValues = (lead: LeadDetail): CreateLeadValues => {
  const [firstName = '', ...rest] = lead.name.split(' ');
  const { profile, trade_in: tradeIn } = lead;
  return {
    ...EMPTY_LEAD,
    first_name: firstName,
    last_name: rest.join(' '),
    phone: localPhone(lead.phone),
    email: lead.email,
    source: lead.source,
    campaign: lead.campaign ?? '',
    owner_id: lead.owner?.id ?? '',
    bdc_agent_id: lead.bdc_agent?.id ?? '',
    journey_stage: lead.journey_stage,
    type: lead.purchase_type,
    budget_min: textOf(profile.budget_min),
    budget_max: textOf(profile.budget_max),
    payment_goal: textOf(profile.payment_goal),
    max_down_payment: textOf(profile.max_down_payment),
    timeframe: profile.purchase_timeframe ?? '',
    tradeVehicle: tradeIn?.vehicle ?? '',
    tradeValue: textOf(tradeIn?.trade_value),
    tradePayoff: textOf(tradeIn?.payoff_amount),
  };
};

/** The contact fields of a known customer. */
const contactOf = ({ name, phone, email }: LinkedCustomer) => {
  const [firstName = '', ...rest] = name.split(' ');
  return { first_name: firstName, last_name: rest.join(' '), phone: localPhone(phone), email };
};

/** Creates a lead, or edits one when `lead` is given. */
export function LeadForm({ lead, customer: known, defaults, onAddAnother }: LeadFormProps) {
  const router = useAppRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [hasTradeIn, setHasTradeIn] = useState(Boolean(lead?.trade_in));
  const initial = lead
    ? toValues(lead)
    : { ...EMPTY_LEAD, ...defaults, ...(known && contactOf(known)) };
  const { values, change, field, submit } = useForm(initial, {
    ...CREATE_LEAD_RULES,
    ...(hasTradeIn && TRADE_RULES),
  });
  const [customer, setCustomer] = useState<LinkedCustomer | null>(known ?? null);
  const [isImporting, setIsImporting] = useState(false);
  // Vehicles come only from the inventory; one no longer in stock cannot be picked again
  const [vehicles, setVehicles] = useState<Vehicle[]>(
    lead?.vehicles.flatMap(({ inventory }) => (inventory ? [inventory] : [])) ?? [],
  );
  const [primaryId, setPrimaryId] = useState(
    lead?.vehicles.find(({ is_primary: isPrimary }) => isPrimary)?.inventory?.id,
  );
  // A new lead starts at the sidebar location; a saved lead keeps its location
  const { locations, location } = useLocationFilter();
  const locationId = values.location_id || location?.id || locations[0]?.id || '';
  const [createLead, created] = useCreateLeadMutation();
  const [updateLead, updated] = useUpdateLeadMutation();
  const { isLoading, error } = lead ? updated : created;

  const removeVehicle = (vehicleId: string) => {
    const rest = vehicles.filter(({ id }) => id !== vehicleId);
    setVehicles(rest);
    if (primaryId === vehicleId) setPrimaryId(rest[0]?.id);
  };

  const save = async (form: CreateLeadValues, addsAnother: boolean) => {
    const {
      first_name: firstName,
      last_name: lastName,
      phone,
      email,
      owner_id: ownerId,
      bdc_agent_id: bdcAgentId,
    } = form;
    const body = {
      source: form.source,
      campaign: form.campaign,
      owner_id: ownerId || null,
      bdc_agent_id: bdcAgentId || null,
      journey_stage: form.journey_stage,
      purchase_type: form.type,
      vehicles: vehicles.map(({ id }) => ({
        inventory_vehicle_id: id,
        is_primary: id === primaryId,
      })),
      profile: {
        customer_kind: 'retail' as const,
        budget_min: amountOf(form.budget_min),
        budget_max: amountOf(form.budget_max),
        payment_goal: amountOf(form.payment_goal),
        max_down_payment: amountOf(form.max_down_payment),
        purchase_timeframe: form.timeframe || null,
      },
      trade_in: hasTradeIn
        ? {
            vehicle: form.tradeVehicle.trim(),
            trade_value: amountOf(form.tradeValue) ?? 0,
            payoff_amount: amountOf(form.tradePayoff) ?? 0,
          }
        : null,
      note: form.note,
    };
    const { data } = lead
      ? await updateLead({ id: lead.id, body })
      : await createLead({
          ...body,
          store_id: locationId,
          customer_id: customer?.id ?? null,
          first_name: firstName,
          last_name: lastName,
          phone: fullPhone(phone),
          email,
        });
    if (!data) return;
    if (lead) notify.success(CREATE_LEAD_TEXT.UPDATED);
    else if ('is_existing_customer' in data && data.is_existing_customer)
      notify.success(`${CREATE_LEAD_TEXT.ADDED_TO_CUSTOMER} ${data.name}`);
    else notify.success(CREATE_LEAD_TEXT.SAVED);
    if (addsAnother && onAddAnother) onAddAnother({ source: form.source, location_id: locationId });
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
          field={field}
          customer={customer}
          onUnlink={() => setCustomer(null)}
          isLocked={lead !== undefined}
        />
        <LeadDetailsSection
          values={{ ...values, location_id: locationId }}
          field={field}
          onChange={change}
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
          <BudgetTradeInSection
            values={values}
            field={field}
            onChange={change}
            hasTradeIn={hasTradeIn}
            onToggle={setHasTradeIn}
          />
          <FormError message={error?.message} />
        </div>
      </form>
      <FormStickyBar
        formId={FORM_ID}
        cancelHref={lead ? leadPath(lead.id) : ROUTES.LEADS}
        isSaving={isLoading}
        isEditing={lead !== undefined}
        anotherValue={ANOTHER}
      />
      {isImporting && <ImportWizard type="leads" onClose={() => setIsImporting(false)} />}
    </div>
  );
}
