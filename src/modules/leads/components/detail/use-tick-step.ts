import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import type { JourneyStep } from '../../leads.types';
import { JOURNEY_TEXT } from './journey.constants';

/** Marks a step the dealership added as done, or undoes it. */
export function useTickStep(leadId: string) {
  const [updateLead, { isLoading }] = useUpdateLeadMutation();

  const tick = ({ code, state }: JourneyStep) => {
    const isDone = state !== 'done';
    void updateLead({ id: leadId, body: { journey_step: { code, is_done: isDone } } }).then(
      ({ data }) => data && notify.success(isDone ? JOURNEY_TEXT.TICKED : JOURNEY_TEXT.UNDONE),
    );
  };

  return { tick, isSaving: isLoading };
}
