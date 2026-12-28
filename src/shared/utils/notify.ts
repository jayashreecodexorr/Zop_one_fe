import { toast } from 'sonner';
import { COMMON_TEXT } from '../constants/text.constants';

/** All toast messages of the app. */
export const notify = {
  success: (message: string): void => {
    toast.success(message);
  },
  warning: (message: string): void => {
    toast.warning(message);
  },
  error: (message: string = COMMON_TEXT.ERROR_TITLE): void => {
    toast.error(message);
  },
};
