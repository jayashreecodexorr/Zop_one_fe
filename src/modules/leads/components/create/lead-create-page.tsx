'use client';

import { skipToken } from '@reduxjs/toolkit/query/react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetLeadQuery } from '../../leads.api';
import { LEADS_TEXT } from '../../leads.constants';
import type { CreateLeadValues, LinkedCustomer } from './lead-create.types';
import { LeadForm } from './lead-form';
import { CREATE_LEAD_TEXT } from './lead-create.constants';

/** `?from=<lead id>` starts a new lead for the customer of that (closed) lead. */
export function CreateLeadPage() {
  // A new key empties the form after "Save and new"; the location and source stay
  const [formKey, setFormKey] = useState(0);
  const [kept, setKept] = useState<Partial<CreateLeadValues>>({});
  const from = useSearchParams().get('from');
  const { data: fromLead, isFetching } = useGetLeadQuery(from ?? skipToken);
  const customer: LinkedCustomer | undefined =
    fromLead && formKey === 0
      ? {
          id: fromLead.customer_id,
          name: fromLead.name,
          phone: fromLead.phone,
          email: fromLead.email,
        }
      : undefined;

  return (
    <>
      <Breadcrumb
        parent={{ label: LEADS_TEXT.TITLE, href: ROUTES.LEADS }}
        current={CREATE_LEAD_TEXT.TITLE}
      />
      {isFetching ? (
        <Skeleton className="min-h-96 flex-1" />
      ) : (
        <LeadForm
          key={formKey}
          customer={customer}
          defaults={kept}
          onAddAnother={(keep) => {
            setKept(keep);
            setFormKey((key) => key + 1);
          }}
        />
      )}
    </>
  );
}
