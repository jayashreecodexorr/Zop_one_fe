import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useAddLenderMutation, useGetLendersQuery } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { LenderFieldProps } from './credit-props.types';

/** The lenders of the dealership; an admin can add a new one here. */
export function LenderField({ value, onChange }: LenderFieldProps) {
  const { data: lenders = [], isSuccess } = useGetLendersQuery();
  const canAdd = useCan('dealership.manage');
  const [addLender, { isLoading }] = useAddLenderMutation();
  const [name, setName] = useState<string>();

  const add = () => {
    if (!name?.trim()) return;
    void addLender({ name: name.trim() }).then(({ data, error }) => {
      if (!data) return notify.error(error?.message);
      notify.success(CREDIT_TEXT.LENDER_ADDED);
      onChange(data.id);
      setName(undefined);
    });
  };

  return (
    <div className="flex flex-col items-start gap-1.5 [&>div]:w-full">
      {name === undefined ? (
        <SelectField
          label={CREDIT_TEXT.LENDER}
          options={lenders.map(({ id, name: label }) => ({ value: id, label }))}
          value={value}
          onChange={onChange}
          placeholder={CREDIT_TEXT.LENDER}
        />
      ) : (
        <TextField
          label={CREDIT_TEXT.NEW_LENDER}
          value={name}
          autoFocus
          onChange={({ target }) => setName(target.value)}
        />
      )}
      {canAdd && (
        <Button
          variant="outline"
          size="sm"
          disabled={isLoading || name?.trim() === ''}
          onClick={() => (name === undefined ? setName('') : add())}
        >
          <Plus size={14} />
          {CREDIT_TEXT.ADD_LENDER}
        </Button>
      )}
      {!canAdd && isSuccess && lenders.length === 0 && (
        <p className="text-muted text-xs">{CREDIT_TEXT.NO_LENDERS}</p>
      )}
    </div>
  );
}
