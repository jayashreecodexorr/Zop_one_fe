import { FileSpreadsheet } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRef, useState, type SubmitEvent } from 'react';
import { HeaderAction } from '@/shared/components/layout/breadcrumb';
import { Button } from '@/shared/components/ui/button';
import { FormError } from '@/shared/components/ui/form';
import { leadPath, ROUTES } from '@/shared/constants/routes.constants';
import { LEADS_TEXT } from '../../leads.constants';
import { BudgetTradeInSection } from './budget-trade-in-section';
import { CustomFieldsSection } from './custom-fields-section';
import { CustomerSection } from './customer-section';
import { FormRow } from './form-field';
import { FormSection } from './form-section';
import { FormTopBar } from './form-top-bar';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { LeadFormProps } from './lead-create.types';
import { LeadDetailsSection } from './lead-details-section';
import { NotesSection } from './notes-section';
import { useLeadForm } from './use-lead-form';
import { VehiclePicker } from './vehicle-picker';

const ImportWizard = dynamic(() => import('@/modules/imports').then((file) => file.ImportWizard));

const FORM_ID = 'lead-form';
const ANOTHER = 'another';

/** Creates a lead, or edits one when `lead` is given. */
export function LeadForm(props: LeadFormProps) {
  const { lead } = props;
  const formRef = useRef<HTMLFormElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const form = useLeadForm(props);
  const section = { values: form.values, field: form.field, onChange: form.change };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    // Which of the two save buttons was pressed
    form.submit(event.nativeEvent.submitter?.getAttribute('value') === ANOTHER)(event);
    // Errors show after this event; the first one is scrolled to and focused
    setTimeout(() => {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      invalid?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      invalid?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="flex flex-1 flex-col bg-white">
      {!lead && (
        <HeaderAction>
          <Button variant="outline" size="sm" onClick={() => setIsImporting(true)}>
            <FileSpreadsheet size={15} />
            {CREATE_LEAD_TEXT.IMPORT}
          </Button>
        </HeaderAction>
      )}
      <FormTopBar
        formId={FORM_ID}
        back={
          lead
            ? { label: lead.name, href: leadPath(lead.id) }
            : { label: LEADS_TEXT.TITLE, href: ROUTES.LEADS }
        }
        title={lead ? CREATE_LEAD_TEXT.EDIT_TITLE : CREATE_LEAD_TEXT.TITLE}
        isSaving={form.isSaving}
        isEditing={lead !== undefined}
        anotherValue={ANOTHER}
      />
      <form
        ref={formRef}
        id={FORM_ID}
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-8 px-5 pt-5 pb-8"
      >
        <FormError message={form.error} />
        <CustomerSection
          {...section}
          customer={form.customer}
          onUnlink={form.unlinkCustomer}
          isNew={!lead}
          isLocked={lead !== undefined && !lead.customer}
        />
        <LeadDetailsSection
          {...section}
          pipelines={form.pipelines}
          pipeline={form.pipeline}
          bdcIds={form.bdcIds}
          onBdcChange={form.setBdcIds}
          lead={lead}
        />
        <BudgetTradeInSection {...section} />
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
          <FormSection title={CREATE_LEAD_TEXT.VEHICLES} isHalf>
            <FormRow label={CREATE_LEAD_TEXT.VEHICLE}>
              <VehiclePicker {...form.picker} />
            </FormRow>
          </FormSection>
          <NotesSection value={form.values.note} onChange={(note) => form.change({ note })} />
        </div>
        <CustomFieldsSection {...form.custom} />
      </form>
      {isImporting && <ImportWizard type="leads" onClose={() => setIsImporting(false)} />}
    </div>
  );
}
