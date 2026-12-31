import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { useUpdateAppraisalMutation } from '../appraisals.api';
import { APPRAISAL_TEXT as TEXT } from '../appraisals.constants';
import { isLienComplete, lienBodyOf, lienFormOf } from '../appraisals.utils';
import type { AppraisalEditProps, LienForm } from './appraisal-props.types';
import { LienFields } from './lien-fields';

/** Who owns the vehicle and every loan on it; the equity uses only verified payoffs. */
export function LienDialog({ appraisal, onClose }: AppraisalEditProps) {
  const [liens, setLiens] = useState<LienForm[]>(() =>
    appraisal.liens.length > 0 ? appraisal.liens.map(lienFormOf) : [lienFormOf(undefined)],
  );
  const [update, { isLoading, error }] = useUpdateAppraisalMutation();

  const change = (place: number, patch: Partial<LienForm>) =>
    setLiens((current) =>
      current.map((lien, index) => {
        if (index !== place) return lien;
        const next = { ...lien, ...patch };
        const isWrong =
          next.verification_status === 'no_lien' && next.ownership_status !== 'owned_outright';
        return isWrong ? { ...next, verification_status: 'pending' } : next;
      }),
    );

  return (
    <FormDialog
      title={TEXT.OWNERSHIP_TITLE}
      submitLabel={TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      isDisabled={!liens.every(isLienComplete)}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        void update({ id: appraisal.id, body: { liens: liens.map(lienBodyOf) } }).then(
          ({ data }) => {
            if (!data) return;
            notify.success(TEXT.SAVED);
            onClose();
          },
        );
      }}
      onClose={onClose}
    >
      {liens.map((lien, index) => (
        <div
          // A new row has no id until it is saved
          key={lien.id ?? `new-${index}`}
          className="border-line flex flex-col gap-2 not-first:border-t not-first:pt-4"
        >
          <LienFields
            appraisal={appraisal}
            lien={lien}
            onChange={(patch) => change(index, patch)}
          />
          {liens.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              className="self-end"
              onClick={() => setLiens(liens.filter((_, place) => place !== index))}
            >
              <Trash2 size={14} />
              {TEXT.REMOVE_LIEN}
            </Button>
          )}
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setLiens([...liens, lienFormOf(undefined)])}
      >
        <Plus size={14} />
        {TEXT.ADD_LIEN}
      </Button>
      <p className="text-muted text-xs">{TEXT.LIEN_HINT}</p>
    </FormDialog>
  );
}
