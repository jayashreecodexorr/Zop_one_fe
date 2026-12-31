import type { ReactNode } from 'react';

export interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  /** Red button for an action that takes something away. */
  isDanger?: boolean;
  /** Must be typed before the button works, for an action that cannot be undone. */
  confirmText?: string;
  isLoading: boolean;
  error: string | undefined;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

export interface DiscardDialogProps {
  onDiscard: () => void;
  onClose: () => void;
}
