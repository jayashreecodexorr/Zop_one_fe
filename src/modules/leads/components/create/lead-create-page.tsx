'use client';

import { skipToken } from '@reduxjs/toolkit/query/react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useGetLeadQuery } from '../../leads.api';
import type { CreateLeadValues, LinkedCustomer } from './lead-create.types';
import { LeadForm } from './lead-form';
import { LeadFormSkeleton } from './lead-form-skeleton';
import { customerValuesOf } from './lead-form.utils';

/** `?from=<lead id>` starts a new lead for the customer of that (closed) lead. */
export function CreateLeadPage() {
  // A new key empties the form after "Save and new"; the location and pipeline stay
  const [formKey, setFormKey] = useState(0);
  const [kept, setKept] = useState<Partial<CreateLeadValues>>({});
  const from = useSearchParams().get('from');
  const { data: fromLead, isFetching } = useGetLeadQuery(from ?? skipToken);
  const customer: LinkedCustomer | undefined =
    fromLead && formKey === 0
      ? {
          id: fromLead.customer_id,
          name: fromLead.name,
          values: customerValuesOf(fromLead),
        }
      : undefined;

  if (isFetching) return <LeadFormSkeleton />;
  return (
    <LeadForm
      key={formKey}
      customer={customer}
      defaults={kept}
      onAddAnother={(keep) => {
        setKept(keep);
        setFormKey((key) => key + 1);
        window.scrollTo({ top: 0 });
      }}
    />
  );
}
