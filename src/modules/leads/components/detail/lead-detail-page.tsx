'use client';

import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useState } from 'react';
import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { editLeadPath, ROUTES } from '@/shared/constants/routes.constants';
import { notify } from '@/shared/utils/notify';
import { useGetLeadQuery, useUpdateLeadMutation } from '../../leads.api';
import { LEADS_TEXT } from '../../leads.constants';
import { CARD_GROUP } from '../../lead-profile.constants';
import type { LeadStatus } from '../../leads.types';
import { DETAIL_TABS, DETAIL_TEXT } from './lead-detail.constants';
import type { DetailTab, HeaderAction, LeadDetailPageProps, LeadDialog } from './lead-detail.types';
import { LeadInfoCards } from '../profile/lead-info-cards';
import { LeadDetailSkeleton } from './lead-detail-skeleton';
import { LeadHeader } from './lead-header';
import { LeadSidePanel } from './lead-side-panel';
import { LeadTabs } from './lead-tabs';
import { LeadTabContext } from './lead-tab-context';
import { LeadTabContent } from './lead-tab-content';

const ReassignDialog = dynamic(() =>
  import('./reassign-dialog').then((file) => file.ReassignDialog),
);
const CloseLeadDialog = dynamic(() =>
  import('./close-lead-dialog').then((file) => file.CloseLeadDialog),
);
const SoldDialog = dynamic(() => import('./sold-dialog').then((file) => file.SoldDialog));

/**
 * Fits the screen, so only its panels scroll. The vehicles tab, and every tab on a small screen,
 * scrolls as one page; the lead's header and tabs then stay on top.
 */
export function LeadDetailPage({
  id,
  conversation,
  tasks,
  vehicles,
  credit,
  appraisals,
}: LeadDetailPageProps) {
  const { data: lead, error, refetch } = useGetLeadQuery(id);
  const asked = useSearchParams().get('tab');
  const [tab, setTab] = useState<DetailTab>(
    () => DETAIL_TABS.find(({ value }) => value === asked)?.value ?? 'conversation',
  );
  const [dialog, setDialog] = useState<LeadDialog>();
  const [updateLead] = useUpdateLeadMutation();
  const router = useAppRouter();

  const handleAction = (action: HeaderAction) => {
    if (action === 'Edit Lead') router.push(editLeadPath(id));
    else setDialog(action);
  };
  const closeDialog = () => setDialog(undefined);

  const changeStatus = (status: LeadStatus) => {
    void updateLead({ id, body: { status_code: status } }).then(({ error: failed }) =>
      failed ? notify.error(failed.message) : notify.success(DETAIL_TEXT.STATUS_SAVED),
    );
  };

  const breadcrumb = (
    <Breadcrumb parent={{ label: LEADS_TEXT.TITLE, href: ROUTES.LEADS }} current={lead?.name} />
  );

  if (error) {
    return (
      <>
        {breadcrumb}
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </>
    );
  }
  if (!lead) {
    return (
      <Page isFitted>
        {breadcrumb}
        <LeadDetailSkeleton />
      </Page>
    );
  }

  return (
    <Page isFitted={tab !== 'vehicles'} isFilled>
      {breadcrumb}
      {/* The lead's header and its tabs */}
      <div className="bg-canvas z-15 -mt-2 shrink-0 pt-2 [@media(min-height:560px)]:sticky [@media(min-height:560px)]:top-header">
        <div className="flex flex-col gap-2 px-2 pt-1">
          <LeadHeader lead={lead} onStatusChange={changeStatus} onAction={handleAction} />
          <LeadTabs lead={lead} items={DETAIL_TABS} value={tab} onChange={setTab} />
        </div>
      </div>
      {/* Deal cards on the left, conversation in the middle, the lead's next steps on the right */}
      {tab === 'vehicles' || tab === 'credit' || tab === 'appraisals' ? (
        <LeadTabContext value={setTab}>{{ vehicles, credit, appraisals }[tab]}</LeadTabContext>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[264px_minmax(0,1fr)_320px] 2xl:grid-cols-[264px_minmax(0,1fr)_340px]">
          <aside
            className={`${CARD_GROUP} min-h-0 min-w-0 overflow-y-auto [&>section]:mx-4 [&>section]:px-0 [scrollbar-width:none] *:shrink-0 max-xl:hidden`}
          >
            <LeadInfoCards lead={lead} />
          </aside>
          <section className="min-h-0 min-w-0 overflow-hidden bg-white max-md:h-[75dvh]">
            <LeadTabContent tab={tab} lead={lead} conversation={conversation} tasks={tasks} />
          </section>
          <LeadSidePanel lead={lead} onOpenTab={setTab} />
        </div>
      )}
      {dialog === 'Reassign' && <ReassignDialog lead={lead} onClose={closeDialog} />}
      {(dialog === 'Mark as Sold' || dialog === 'Mark as Acquired') && (
        <SoldDialog
          lead={lead}
          status={dialog === 'Mark as Sold' ? 'sold' : 'acquired'}
          onClose={closeDialog}
        />
      )}
      {(dialog === 'Mark as Lost' || dialog === 'Mark as Junk') && (
        <CloseLeadDialog
          lead={lead}
          status={dialog === 'Mark as Lost' ? 'bought_elsewhere' : 'junk_lead'}
          onClose={closeDialog}
        />
      )}
    </Page>
  );
}
