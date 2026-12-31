'use client';

import { FileSpreadsheet, FileText, LockKeyhole, PencilLine } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { SplitSkeleton } from '@/shared/components/ui/skeletons';
import { notify } from '@/shared/utils/notify';
import { useGetCreditApplicationQuery, useStartCreditApplicationMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { CreditApplicant } from '../credit.types';
import type { CreditTabProps } from './credit-props.types';
import { dayOrDash } from '@/shared/utils/display-value';
import { ApplicantDialog } from './applicant-dialog';
import { ApplicantSection } from './applicant-section';
import { CreditStatusCard } from './credit-status-card';
import { DocumentsCard } from './documents-card';
import { DownPaymentCard } from './down-payment-card';
import { FinanceNotesCard } from './finance-notes-card';

/** Scrolls without a bar, only when the screen is too low for the application. */
const PANEL = 'rounded-card min-h-0 overflow-y-auto [scrollbar-width:none]';
/** Less space around the sections and values, so the application fits a laptop screen. */
const COMPACT =
  '@container flex flex-col px-4 py-3 [&_dd]:mt-0 [&_dl]:gap-y-1.5 [&_section]:py-2 [&_section>div]:gap-1.5 [&_section_header_button]:h-7';

/** The application itself is the longer side, so it is tighter still. */
const TIGHT =
  '@container flex flex-col px-4 py-2 [&_dd]:mt-0 [&_dl]:gap-y-1 [&_section]:py-[5px] [&_section>div]:gap-1 [&_section_header_button]:h-7';

/** One credit application per lead: applicants on the left, decision and files on the right. */
export function CreditTab({ leadId }: CreditTabProps) {
  const { data: application, isLoading, error, refetch } = useGetCreditApplicationQuery(leadId);
  const [start, starting] = useStartCreditApplicationMutation();
  const [dialog, setDialog] = useState<CreditApplicant | 'new'>();

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (isLoading)
    return (
      <SplitSkeleton className="lg:grid-cols-[minmax(0,1fr)_420px] 2xl:grid-cols-[minmax(0,1fr)_480px]" />
    );
  if (!application) {
    return (
      <div className={`${PANEL} flex flex-1 items-center justify-center`}>
        <EmptyState
          icon={FileSpreadsheet}
          title={CREDIT_TEXT.EMPTY}
          hint={CREDIT_TEXT.EMPTY_HINT}
          action={
            <Button
              disabled={starting.isLoading}
              onClick={() =>
                void start({ lead_id: leadId }).then(({ data, error: failed }) =>
                  data ? notify.success(CREDIT_TEXT.STARTED) : notify.error(failed?.message),
                )
              }
            >
              {CREDIT_TEXT.START}
            </Button>
          }
        />
      </div>
    );
  }

  const primary = application.applicants.find(({ role }) => role === 'primary');
  const { can_see_details: canSee } = application;
  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_420px] 2xl:grid-cols-[minmax(0,1fr)_480px]">
      <section className={`${PANEL} ${TIGHT}`}>
        {/* The first section below draws the line under this title */}
        <header className="flex flex-wrap items-center gap-3 pb-1">
          <FileText size={20} className="shrink-0" />
          <h2 className="text-heading font-bold">{CREDIT_TEXT.TITLE}</h2>
          <p className="text-muted mr-auto text-xs">
            {CREDIT_TEXT.APPLIED}: {dayOrDash(application.application_date)} · {CREDIT_TEXT.UPDATED}{' '}
            {dayOrDash(application.updated_at)} {CREDIT_TEXT.BY} {application.updated_by}
          </p>
          {primary && canSee && (
            <Button variant="dark" size="sm" onClick={() => setDialog(primary)}>
              <PencilLine size={14} />
              {CREDIT_TEXT.EDIT}
            </Button>
          )}
        </header>
        {!canSee && (
          <EmptyState
            icon={LockKeyhole}
            title={CREDIT_TEXT.FINANCE_ONLY}
            hint={CREDIT_TEXT.FINANCE_ONLY_HINT}
          />
        )}
        {(canSee ? application.applicants : []).map((applicant) => (
          <ApplicantSection
            key={applicant.id}
            application={application}
            applicant={applicant}
            onAddCoApplicant={() => setDialog('new')}
            onEdit={() => setDialog(applicant)}
          />
        ))}
      </section>
      <aside className={`bg-panel ${PANEL} ${COMPACT}`}>
        <CreditStatusCard application={application} />
        <DownPaymentCard application={application} />
        {canSee && <DocumentsCard application={application} />}
        {canSee && <FinanceNotesCard application={application} />}
      </aside>
      {dialog && (
        <ApplicantDialog
          lead_id={leadId}
          {...(dialog !== 'new' && { applicant: dialog })}
          onClose={() => setDialog(undefined)}
        />
      )}
    </div>
  );
}
