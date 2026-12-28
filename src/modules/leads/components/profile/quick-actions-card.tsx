import { CalendarPlus, FileText, ListChecks, Tag, Zap } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import { Card } from '@/shared/components/ui/card';
import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { quotePath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { PROFILE_TEXT } from '../../lead-profile.constants';
import type { LeadCardProps, QuickActionDialog } from '../../lead-profile.types';

const AppointmentDialog = dynamic(() =>
  import('../detail/appointment-dialog').then((file) => file.AppointmentDialog),
);
const NextActionDialog = dynamic(() =>
  import('../detail/next-action-dialog').then((file) => file.NextActionDialog),
);
const RequestItemsDialog = dynamic(() =>
  import('./request-items-dialog').then((file) => file.RequestItemsDialog),
);

/** A real button: border and shadow, lifts on hover, presses down on click. */
const ACTION =
  'border-line flex min-h-10 min-w-0 items-center gap-2 rounded-md border bg-white px-2 py-1 text-left text-xs leading-tight font-medium shadow-xs transition hover:-translate-y-px hover:border-slate-300 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none active:translate-y-0';

/** The coloured icon box that tells the actions apart at a glance. */
const ICON = 'flex size-6 shrink-0 items-center justify-center rounded-md';

/** Shortcuts to the forms used most on a lead. */
export function QuickActionsCard({ lead }: LeadCardProps) {
  const [dialog, setDialog] = useState<QuickActionDialog>();
  const close = () => setDialog(undefined);

  return (
    <Card padding="sm" title={PROFILE_TEXT.QUICK_ACTIONS} icon={Zap}>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={ACTION} onClick={() => setDialog('appointment')}>
          <span className={cn(ICON, TONE_CLASSES.info)}>
            <CalendarPlus size={14} />
          </span>
          <span>{PROFILE_TEXT.CREATE_APPOINTMENT}</span>
        </button>
        <button type="button" className={ACTION} onClick={() => setDialog('task')}>
          <span className={cn(ICON, TONE_CLASSES.warning)}>
            <ListChecks size={14} />
          </span>
          <span>{PROFILE_TEXT.ADD_TASK}</span>
        </button>
        <Link href={quotePath(lead.id)} className={ACTION}>
          <span className={cn(ICON, TONE_CLASSES.success)}>
            <Tag size={14} />
          </span>
          <span>{PROFILE_TEXT.CREATE_QUOTE}</span>
        </Link>
        <button type="button" className={ACTION} onClick={() => setDialog('items')}>
          <span className={cn(ICON, TONE_CLASSES.primary)}>
            <FileText size={14} />
          </span>
          <span>{PROFILE_TEXT.REQUEST_ITEMS}</span>
        </button>
      </div>
      {dialog === 'appointment' && <AppointmentDialog lead={lead} onClose={close} />}
      {dialog === 'task' && (
        <NextActionDialog lead={lead} mode={lead.next_action ? 'edit' : 'new'} onClose={close} />
      )}
      {dialog === 'items' && <RequestItemsDialog lead={lead} onClose={close} />}
    </Card>
  );
}
