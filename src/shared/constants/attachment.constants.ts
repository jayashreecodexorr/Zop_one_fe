/** PDF, Word and Excel. */
export const DOCUMENT_TYPES: readonly string[] = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export const ATTACHMENT_LIST_TEXT = {
  LIST: 'Files to send',
  REMOVE: 'Remove',
} as const;
