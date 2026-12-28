import { ROUTES } from '../constants/routes.constants';

/** Why the last session ended, kept for the login page of this tab. */
const ENDED_KEY = 'session-ended';

/**
 * The backend ended the session (the member was disabled or got another role): a full page load
 * of the login page clears the token and all data in memory.
 */
export const endSessionOnPage = (message: string): void => {
  sessionStorage.setItem(ENDED_KEY, message);
  if (window.location.pathname !== ROUTES.LOGIN) window.location.assign(ROUTES.LOGIN);
};

export const readEndedMessage = (): string | null => sessionStorage.getItem(ENDED_KEY);

export const clearEndedMessage = (): void => sessionStorage.removeItem(ENDED_KEY);
