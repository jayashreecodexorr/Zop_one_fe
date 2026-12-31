import { Select } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import { CONVERSATION_STATES, PROFILE_TEXT } from '../../lead-profile.constants';
import type { ConversationState, LeadCardProps } from '../../lead-profile.types';
import { useUpdateLeadMutation } from '../../leads.api';

/** Whether the conversation with the customer still needs work; saved at once. */
export function ConversationStateSelect({ lead }: LeadCardProps) {
  const [updateLead] = useUpdateLeadMutation();

  const save = (state: ConversationState) =>
    void updateLead({ id: lead.id, body: { conversation_state: state } }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(PROFILE_TEXT.CONVERSATION_SAVED),
    );

  return (
    <Select
      label={PROFILE_TEXT.CONVERSATION}
      options={CONVERSATION_STATES}
      value={lead.fields?.conversation_state ?? 'open'}
      onChange={save}
      className="align-top [&>button]:h-4.5 [&>button]:pl-0 [&>button]:font-semibold"
      isPlain
    />
  );
}
