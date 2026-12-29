import { useCan, useGetMeQuery } from '@/modules/auth';
import { notify } from '@/shared/utils/notify';
import { useUpdateCalendarEventMutation } from '../calendar.api';
import { POPOVER_TEXT } from '../calendar.constants';
import type { CalendarEvent, UpdateCalendarEventDto } from '../calendar.types';

/** Changes an event with one click (done, checked in, ...) and says how it went. */
export const useChangeEvent = ({ id, type }: Pick<CalendarEvent, 'id' | 'type'>) => {
  const { data: me } = useGetMeQuery();
  const canChange = useCan(
    type === 'task' ? 'tasks.view' : ['appointments.book', 'showroom.manage'],
  );
  const [update, { isLoading }] = useUpdateCalendarEventMutation();

  const change = (body: UpdateCalendarEventDto) => {
    void update({ id, body }).then(({ error }) => {
      if (error) notify.error(error.message);
      else notify.success(POPOVER_TEXT.UPDATED);
    });
  };

  return { change, isBusy: isLoading, canChange: canChange && me?.is_read_only === false };
};
