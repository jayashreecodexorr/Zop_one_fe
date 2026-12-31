import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { WORKSHEET_STATUSES, type WorksheetStatus } from '@/modules/vehicle-interest';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { notify } from '@/shared/utils/notify';
import { useSetQuoteStatusMutation } from '../quote.api';
import { NEXT_STATUSES, QUOTE_TEXT as TEXT, STATUS_ACTIONS } from '../quote.constants';
import type { QuoteStatusProps, ResponseDialogProps } from '../quote.types';
import { ResponseDialog } from './response-dialog';

/** Where the version stands, and the steps a person can take from there. */
export function QuoteStatus({ version, isDirty }: QuoteStatusProps) {
  const canChange = useCan('leads.update');
  const canApprove = useCan('quotes.approve');
  const [answer, setAnswer] = useState<ResponseDialogProps['status']>();
  const [setStatus, { isLoading }] = useSetQuoteStatusMutation();
  const { label, tone } = WORKSHEET_STATUSES[version.status];
  const steps =
    canChange && !version.deal_id
      ? NEXT_STATUSES[version.status].filter((status) => status !== 'approved' || canApprove)
      : [];

  const choose = (status: WorksheetStatus) => {
    if (status === 'accepted' || status === 'declined') return setAnswer(status);
    void setStatus({ id: version.id, status }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(TEXT.STATUS_SAVED),
    );
  };

  return (
    <div className="border-line flex flex-col gap-2 border-t pt-3">
      <p className="flex items-center gap-2 text-sm">
        <span className="text-muted text-xs">{TEXT.STATUS}</span>
        <Badge tone={tone}>{label}</Badge>
        {version.approved_by && (
          <span className="text-muted text-xs">
            {TEXT.APPROVED_BY} {version.approved_by}
          </span>
        )}
      </p>
      {version.response_notes && (
        <p className="text-xs">
          <span className="text-muted">{TEXT.ANSWER}:</span> {version.response_notes}
        </p>
      )}
      {steps.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {steps.map((status) => (
            <Button
              key={status}
              variant="outline"
              size="sm"
              disabled={isDirty || isLoading}
              onClick={() => choose(status)}
            >
              {STATUS_ACTIONS[status]}
            </Button>
          ))}
        </div>
      )}
      {answer && (
        <ResponseDialog version={version} status={answer} onClose={() => setAnswer(undefined)} />
      )}
    </div>
  );
}
