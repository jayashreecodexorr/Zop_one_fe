export const APP_NAME = 'zopone';

export const COMMON_TEXT = {
  ADD: 'Add',
  DID_YOU_MEAN: 'Did you mean',
  CLEAR: 'Clear',
  NO_RESULTS: 'No results',
  ERROR_TITLE: 'Something went wrong',
  RETRY: 'Try again',
  CLOSE: 'Close',
  BACK: 'Back',
  CANCEL: 'Cancel',
  SHOW_PASSWORD: 'Show password',
  HIDE_PASSWORD: 'Hide password',
  LOADING: 'Loading',
  BUSY: 'Loading...',
  ARE_YOU_SURE: 'Are you sure?',
  TYPE: 'Type',
  TO_CONFIRM: 'to confirm',
  NETWORK_ERROR: 'The server could not be reached.',
  CHOOSE_FILE: 'Choose a file',
  NEW_VERSION: 'Upload new version',
  EARLIER_VERSION: 'Earlier version',
  DOWNLOAD: 'Download',
  DELETE: 'Delete',
  FILE_ACTIONS: 'File actions',
  NONE: 'None',
  NOTE: 'Note',
  SAVE: 'Save',
  MOVE: 'Move',
  DISCARD_TITLE: 'Close without saving',
  DISCARD: 'Discard changes',
  DISCARD_HINT: 'Your changes are not saved yet and will be lost.',
} as const;

export const MESSAGE_STATUS_TEXT = {
  sending: 'Sending',
  sent: 'Sent',
  delivered: 'Delivered',
  read: 'Read',
  failed: 'Not sent',
} as const;

export const LAYOUT_TEXT = {
  SETTINGS: 'Settings',
  CALL: 'Call log',
  ACCOUNT: 'Account',
  LOG_OUT: 'Sign out',
  CHANGE_PASSWORD: 'Change password',
  MY_PROFILE: 'My profile',
  READ_ONLY: 'Viewing',
  READ_ONLY_AS: 'as Super Admin (read-only)',
  READ_ONLY_HINT: 'You see what its users see. Changes are not saved.',
  EXIT_VIEW: 'Exit view',
  OPEN_MENU: 'Open menu',
  OPEN_SIDEBAR: 'Open sidebar',
  CLOSE_SIDEBAR: 'Close sidebar',
  NAVIGATION: 'Main navigation',
  BREADCRUMB: 'Breadcrumb',
} as const;

export const PAGINATION_TEXT = {
  SHOWING: 'Showing',
  OF: 'of',
  PAGE: 'Page',
  PAGES: 'Pages',
  PREVIOUS: 'Previous page',
  NEXT: 'Next page',
  ROWS_PER_PAGE: 'Rows per page',
} as const;

/** What a dot of a step line says when the mouse is over it. */
export const STEP_TEXT = {
  done: 'Done',
  current: '',
  skipped: 'Skipped',
  pending: 'Not yet',
  click: 'click to change',
} as const;
