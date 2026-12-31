import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import { localDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useAddLeadInquiryMutation } from '../../lead-notes.api';
import { toUtc } from '../../lead-times.utils';
import { useAddOption, useLeadOptions } from '../../hooks/use-lead-options';
import { INQUIRY_TEXT, NOTE_MAX_LENGTH } from './lead-detail.constants';
import type { LeadDialogProps } from './lead-detail.types';

/** Writes down that the customer asked again: from where, about what and which vehicle. */
export function InquiryDialog({ lead, onClose }: LeadDialogProps) {
  const [source, setSource] = useState(lead.source_id);
  const [campaign, setCampaign] = useState('');
  const [type, setType] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [receivedAt, setReceivedAt] = useState(() => localDateTime(new Date()));
  const [message, setMessage] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const { optionsOf } = useLeadOptions();
  const addSource = useAddOption('lead_source');
  const addCampaign = useAddOption('campaign', source);
  const addType = useAddOption('inquiry_type');
  const [addInquiry, { isLoading, error }] = useAddLeadInquiryMutation();
  const vehicles = lead.vehicles.flatMap(({ vehicle_interest_id: value, name }) =>
    value ? [{ value, label: name }] : [],
  );

  return (
    <FormDialog
      title={INQUIRY_TEXT.ADD}
      submitLabel={INQUIRY_TEXT.ADD}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!source || !receivedAt) return;
        const body = {
          source_id: source,
          campaign_id: campaign || null,
          inquiry_type: type || null,
          vehicle_interest_id: vehicleId || null,
          received_at: toUtc(receivedAt),
          message: message.trim() || null,
        };
        void addInquiry({ lead_id: lead.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(INQUIRY_TEXT.ADDED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <SearchSelectField
        label={INQUIRY_TEXT.SOURCE}
        isRequired
        options={optionsOf('lead_source', source)}
        value={source}
        onChange={(next) => {
          setSource(next);
          // A campaign of the old source goes away; one of every source stays
          if (!optionsOf('campaign', '', next).some(({ value }) => value === campaign)) {
            setCampaign('');
          }
        }}
        onAdd={addSource}
      />
      <SearchSelectField
        label={INQUIRY_TEXT.CAMPAIGN}
        placeholder={INQUIRY_TEXT.CHOOSE}
        options={optionsOf('campaign', campaign, source)}
        value={campaign}
        onChange={setCampaign}
        onAdd={addCampaign}
      />
      <SearchSelectField
        label={INQUIRY_TEXT.TYPE}
        placeholder={INQUIRY_TEXT.CHOOSE}
        options={optionsOf('inquiry_type', type)}
        value={type}
        onChange={setType}
        onAdd={addType}
      />
      {vehicles.length > 0 && (
        <SelectField
          label={INQUIRY_TEXT.VEHICLE}
          placeholder={INQUIRY_TEXT.CHOOSE}
          options={vehicles}
          value={vehicleId}
          onChange={setVehicleId}
        />
      )}
      <TextField
        type="datetime-local"
        label={INQUIRY_TEXT.RECEIVED_AT}
        isRequired
        value={receivedAt}
        error={isChecked && !receivedAt ? VALIDATION_TEXT.REQUIRED : undefined}
        onChange={({ target }) => setReceivedAt(target.value)}
      />
      <label className="flex flex-col gap-1.5 text-xs font-medium">
        {INQUIRY_TEXT.MESSAGE}
        <textarea
          placeholder={INQUIRY_TEXT.PLACEHOLDER}
          value={message}
          maxLength={NOTE_MAX_LENGTH}
          onChange={({ target }) => setMessage(target.value)}
          className="border-line placeholder:text-muted min-h-28 resize-y rounded-md border bg-white px-3 py-2 text-sm font-normal"
        />
      </label>
    </FormDialog>
  );
}
