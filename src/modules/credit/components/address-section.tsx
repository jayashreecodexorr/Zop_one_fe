import { House, Plus } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { InfoBlock } from '@/shared/components/ui/info-block';
import { notify } from '@/shared/utils/notify';
import { APPLICANT_FORM_TEXT as TEXT, APPLICANT_LIMITS } from '../applicant-form.constants';
import { homesBodyOf, homesOf, newAddress, withRow } from '../applicant-rows.utils';
import { useSaveApplicantMutation } from '../credit.api';
import { ADDRESS_TYPES, CREDIT_TEXT } from '../credit.constants';
import { formatMonths } from '../credit.utils';
import { AddressDialog } from './address-dialog';
import type { AddressForm, RowDialogState, RowSectionProps } from './applicant-form.types';
import { RemoveRowDialog, RowMenu } from './row-actions';

/** The homes of an applicant, with Add address; the 3 dots change or remove one. */
export function AddressSection({ lead_id: leadId, applicant }: RowSectionProps) {
  const [dialog, setDialog] = useState<RowDialogState<AddressForm>>();
  const [save, { isLoading, error, reset }] = useSaveApplicantMutation();
  const rows = homesOf(applicant);
  const { labelOf } = useLeadOptions();

  const open = (type: RowDialogState<AddressForm>['type'], row: AddressForm) => {
    // An error of the dialog before must not show in this one
    reset();
    setDialog({ type, row });
  };
  const close = () => setDialog(undefined);
  const saveRows = (next: AddressForm[]) => {
    const body = { addresses: homesBodyOf(next) };
    void save({ lead_id: leadId, applicant_id: applicant.id, body }).then(({ data }) => {
      if (!data) return;
      notify.success(CREDIT_TEXT.SAVED);
      close();
    });
  };

  return (
    <InfoBlock
      icon={House}
      title={CREDIT_TEXT.ADDRESSES}
      action={
        rows.length < APPLICANT_LIMITS.ROWS && (
          <Button
            variant="outline"
            size="sm"
            className="border-transparent"
            onClick={() => open('form', newAddress(rows.length ? 'previous_home' : 'current_home'))}
          >
            <Plus size={14} />
            {TEXT.ADD_ADDRESS}
          </Button>
        )
      }
    >
      {applicant.addresses.length === 0 ? (
        <p className="text-muted text-xs">{CREDIT_TEXT.NO_ADDRESS}</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 text-sm">
          {applicant.addresses.map((address) => {
            const row = rows.find(({ key }) => key === address.id);
            return (
              <div key={address.id} className="flex min-w-0 items-start gap-2">
                <div className="min-w-0">
                  <p className="text-muted text-xs">{ADDRESS_TYPES[address.address_type]}</p>
                  <p>{[address.unit_number, address.street_address].filter(Boolean).join('-')}</p>
                  <p>
                    {address.city}, {address.province} {address.postal_code}
                    {address.country_code &&
                      address.country_code !== 'CA' &&
                      `, ${labelOf('country', address.country_code)}`}
                  </p>
                  <p>{formatMonths(address.duration_months)}</p>
                </div>
                {row && (
                  <RowMenu
                    label={row.street_address}
                    onEdit={() => open('form', row)}
                    onRemove={() => open('remove', row)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
      {dialog?.type === 'form' && (
        <AddressDialog
          row={dialog.row}
          isNew={!rows.some(({ key }) => key === dialog.row.key)}
          isLoading={isLoading}
          error={error}
          onSave={(row) => saveRows(withRow(rows, row))}
          onClose={close}
        />
      )}
      {dialog?.type === 'remove' && (
        <RemoveRowDialog
          title={TEXT.REMOVE_ADDRESS}
          name={dialog.row.street_address}
          isLoading={isLoading}
          error={error?.message}
          onConfirm={() => saveRows(rows.filter(({ key }) => key !== dialog.row.key))}
          onClose={close}
        />
      )}
    </InfoBlock>
  );
}
