'use client';

import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { useGetLeadQuery } from '../../leads.api';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { EditLeadPageProps } from './lead-create.types';
import { LeadForm } from './lead-form';
import { LeadFormSkeleton } from './lead-form-skeleton';

/** The Create Lead form, filled in with a saved lead. */
export function EditLeadPage({ id }: EditLeadPageProps) {
  const { data: lead, error, refetch } = useGetLeadQuery(id);

  if (lead) return <LeadForm lead={lead} />;
  return (
    <Page title={CREATE_LEAD_TEXT.EDIT_TITLE}>
      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <LeadFormSkeleton />
      )}
    </Page>
  );
}
