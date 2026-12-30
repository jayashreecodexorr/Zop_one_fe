import { Upload } from 'lucide-react';
import { useRef } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { busyTextOf } from '@/shared/utils/busy-text';
import { notify } from '@/shared/utils/notify';
import { useUploadAppraisalDocumentMutation } from '../appraisals.api';
import { APPRAISAL_TEXT as TEXT, NEEDS_LENDER, PAYOFF_STATEMENT } from '../appraisals.constants';
import type { LienFieldsProps } from './appraisal-props.types';

/** One owner or lender of the vehicle, and the proof of what is still owed. */
export function LienFields({ appraisal, lien, onChange }: LienFieldsProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { optionsOf } = useLeadOptions();
  const [upload, { isLoading }] = useUploadAppraisalDocumentMutation();
  const statements = appraisal.documents.filter(
    ({ id, category }) => category === PAYOFF_STATEMENT || id === lien.payoff_statement_id,
  );

  const addStatement = async (file: File) => {
    const known = new Set(appraisal.documents.map(({ id }) => id));
    const { data, error } = await upload({ id: appraisal.id, file, category: PAYOFF_STATEMENT });
    const added = data?.documents.find(({ id }) => !known.has(id));
    if (!added) return notify.error(error?.message);
    notify.success(TEXT.UPLOADED);
    onChange({ payoff_statement_id: added.id });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <SelectField
        label={TEXT.OWNERSHIP}
        options={optionsOf('ownership_status', lien.ownership_status)}
        value={lien.ownership_status}
        onChange={(status) => status && onChange({ ownership_status: status })}
      />
      <TextField
        label={TEXT.REGISTERED_OWNER}
        value={lien.registered_owner}
        onChange={({ target }) => onChange({ registered_owner: target.value })}
      />
      <TextField
        label={TEXT.LENDER}
        isRequired={NEEDS_LENDER.includes(lien.ownership_status)}
        value={lien.lender_name}
        onChange={({ target }) => onChange({ lender_name: target.value })}
      />
      <TextField
        label={TEXT.LOAN_BALANCE}
        inputMode="decimal"
        value={lien.loan_balance}
        onChange={({ target }) => onChange({ loan_balance: target.value })}
      />
      <TextField
        label={TEXT.PAYOFF_AMOUNT}
        inputMode="decimal"
        value={lien.payoff_amount}
        onChange={({ target }) => onChange({ payoff_amount: target.value })}
      />
      <TextField
        label={TEXT.VALID_UNTIL}
        type="date"
        value={lien.payoff_valid_until}
        onChange={({ target }) => onChange({ payoff_valid_until: target.value })}
      />
      <SelectField
        label={TEXT.VERIFICATION}
        // A vehicle that is still financed cannot be free of a lien
        options={optionsOf('lien_status', lien.verification_status).filter(
          ({ value }) => value !== 'no_lien' || lien.ownership_status === 'owned_outright',
        )}
        value={lien.verification_status}
        onChange={(status) => status && onChange({ verification_status: status })}
      />
      <div className="flex flex-col items-start gap-1.5 [&>div]:w-full">
        <SelectField
          label={TEXT.STATEMENT}
          placeholder={TEXT.NO_STATEMENT}
          options={statements.map(({ id, name }) => ({ value: id, label: name }))}
          value={lien.payoff_statement_id ?? ''}
          onChange={(id) => onChange({ payoff_statement_id: id || null })}
        />
        <input
          ref={fileRef}
          type="file"
          hidden
          onChange={({ target }) => {
            const file = target.files?.[0];
            if (file) void addStatement(file);
            target.value = '';
          }}
        />
        <Button
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={14} />
          {isLoading ? busyTextOf(TEXT.ADD_STATEMENT) : TEXT.ADD_STATEMENT}
        </Button>
      </div>
    </div>
  );
}
