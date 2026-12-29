import { ClipboardCheck, History } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { ToneSelect } from '@/shared/components/ui/tone-select';
import { dayOrDash, labelOf, moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { useUpdateAppraisalMutation } from '../appraisals.api';
import {
  APPRAISAL_STATUSES,
  APPRAISAL_TEXT,
  OFFER_RESPONSES,
  OFFER_STAGES,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from '../appraisals.constants';
import type { AppraisalStatus, OfferResponse } from '../appraisals.types';
import type { AppraisalSectionProps } from './appraisal-props.types';
import { OfferDialog } from './offer-dialog';

/** Status, who appraised it, and every offer made to the customer. */
export function AppraisalStatusCard({ appraisal }: AppraisalSectionProps) {
  const [update, { isLoading }] = useUpdateAppraisalMutation();
  const [offerAnswer, setOfferAnswer] = useState<OfferResponse>();
  const status = appraisal.status_code ?? 'new_request';
  const accepted = appraisal.offers.find(({ response }) => response === 'accepted');
  const expiry = (accepted ?? appraisal.offers.at(-1))?.expires_on ?? null;

  const changeStatus = (next: AppraisalStatus) => {
    // These two need the amount, asked in the dialog; saving the offer changes the status
    if (next === 'accepted' && !accepted) return setOfferAnswer('accepted');
    if (next === 'offer_given' && appraisal.offers.length === 0) return setOfferAnswer('pending');
    void update({ id: appraisal.id, body: { status_code: next } }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(APPRAISAL_TEXT.SAVED),
    );
  };

  return (
    <>
      <InfoBlock
        icon={ClipboardCheck}
        title={APPRAISAL_TEXT.STATUS_TITLE}
        action={
          <ToneSelect
            label={APPRAISAL_TEXT.STATUS}
            options={STATUS_OPTIONS}
            value={status}
            onChange={changeStatus}
            tone={APPRAISAL_STATUSES[status].tone}
            isBusy={isLoading}
          />
        }
      >
        <DetailGrid
          columns={2}
          items={[
            { label: APPRAISAL_TEXT.TYPE, value: labelOf(TYPE_OPTIONS, appraisal.type_code) },
            { label: APPRAISAL_TEXT.APPRAISED_BY, value: textOrDash(appraisal.appraiser_name) },
            { label: APPRAISAL_TEXT.APPRAISAL_DATE, value: dayOrDash(appraisal.appraisal_date) },
            { label: APPRAISAL_TEXT.OFFER_EXPIRY, value: dayOrDash(expiry) },
          ]}
        />
      </InfoBlock>
      <InfoBlock icon={History} title={APPRAISAL_TEXT.OFFERS_TITLE}>
        {appraisal.offers.length === 0 ? (
          <p className="text-muted text-xs">{APPRAISAL_TEXT.NO_OFFERS}</p>
        ) : (
          <ul className="divide-line flex flex-col divide-y">
            {appraisal.offers.map((offer) => (
              <li key={offer.id} className="flex items-center gap-2 py-1">
                <span className="text-sm">{OFFER_STAGES[offer.stage]}</span>
                {offer.response !== 'pending' && (
                  <Badge tone={OFFER_RESPONSES[offer.response].tone}>
                    {OFFER_RESPONSES[offer.response].label}
                  </Badge>
                )}
                <span className="ml-auto text-sm font-semibold">{moneyOrDash(offer.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </InfoBlock>
      {offerAnswer && (
        <OfferDialog
          appraisal={appraisal}
          response={offerAnswer}
          onClose={() => setOfferAnswer(undefined)}
        />
      )}
    </>
  );
}
