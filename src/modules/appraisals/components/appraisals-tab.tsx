'use client';

import { CarFront, PencilLine, Plus, Printer } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Select } from '@/shared/components/ui/select';
import { SplitSkeleton } from '@/shared/components/ui/skeletons';
import { useGetAppraisalsQuery } from '../appraisals.api';
import { APPRAISAL_TEXT } from '../appraisals.constants';
import type { Appraisal } from '../appraisals.types';
import { AppraisalDetails } from './appraisal-details';
import { AppraisalDialog } from './appraisal-dialog';
import { AppraisalFiles } from './appraisal-files';
import type { AppraisalsTabProps } from './appraisal-props.types';
import { AppraisalStatusCard } from './appraisal-status';
import { AppraisalVehicle } from './appraisal-vehicle';

const PANEL = 'rounded-card min-h-0 overflow-y-auto';
/** Less space around the sections and values, so the appraisal fits a laptop screen. */
const COMPACT =
  '@container flex flex-col px-4 py-2 [&_dd]:mt-0 [&_dl]:gap-y-1.5 [&_section]:py-1.5 [&_section>div]:gap-1.5 [&_section_header]:min-h-6 [&_section_header_button]:h-7';

/** The customer's vehicles: one appraisal shown at a time, picked by its reference. */
export function AppraisalsTab({ leadId }: AppraisalsTabProps) {
  const { data: appraisals = [], isLoading, error, refetch } = useGetAppraisalsQuery(leadId);
  const [pickedId, setPickedId] = useState<string>();
  const [dialog, setDialog] = useState<Appraisal | 'new'>();
  const appraisal = appraisals.find(({ id }) => id === pickedId) ?? appraisals[0];

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (isLoading)
    return (
      <SplitSkeleton
        hasPhoto
        className="lg:grid-cols-[minmax(0,1fr)_420px] 2xl:grid-cols-[minmax(0,1fr)_480px]"
      />
    );

  const newButton = (
    <Button
      variant="outline"
      size="sm"
      className="border-transparent"
      onClick={() => setDialog('new')}
    >
      <Plus size={14} />
      {APPRAISAL_TEXT.NEW}
    </Button>
  );
  const dialogNode = dialog && (
    <AppraisalDialog
      leadId={leadId}
      {...(dialog !== 'new' && { appraisal: dialog })}
      onClose={(created) => {
        if (created) setPickedId(created.id);
        setDialog(undefined);
      }}
    />
  );

  if (!appraisal) {
    return (
      <div className={`${PANEL} flex flex-1 items-center justify-center`}>
        <EmptyState
          icon={CarFront}
          title={APPRAISAL_TEXT.EMPTY}
          hint={APPRAISAL_TEXT.EMPTY_HINT}
          action={<Button onClick={() => setDialog('new')}>{APPRAISAL_TEXT.NEW}</Button>}
        />
        {dialogNode}
      </div>
    );
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_420px] 2xl:grid-cols-[minmax(0,1fr)_480px]">
      <section className={`${PANEL} ${COMPACT}`}>
        <header className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-1.5">
          <CarFront size={22} strokeWidth={1.75} className="shrink-0" />
          <h2 className="text-heading font-bold">{APPRAISAL_TEXT.TITLE}</h2>
          <Select
            label={APPRAISAL_TEXT.PICKER}
            options={appraisals.map(({ id, reference }) => ({ value: id, label: reference }))}
            value={appraisal.id}
            onChange={setPickedId}
            className="mr-auto [&>button]:h-8"
          />
          {newButton}
          <Button variant="dark" size="sm" onClick={() => setDialog(appraisal)}>
            <PencilLine size={14} />
            {APPRAISAL_TEXT.EDIT}
          </Button>
          <IconButton icon={Printer} label={APPRAISAL_TEXT.PRINT} onClick={() => window.print()} />
        </header>
        <AppraisalVehicle appraisal={appraisal} />
        <AppraisalDetails appraisal={appraisal} />
      </section>
      <aside className={`bg-panel ${PANEL} ${COMPACT}`}>
        <AppraisalStatusCard appraisal={appraisal} />
        <AppraisalFiles appraisal={appraisal} />
      </aside>
      {dialogNode}
    </div>
  );
}
