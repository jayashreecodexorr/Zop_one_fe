import { CircleQuestionMark, TriangleAlert, X } from 'lucide-react';
import { useState } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { INPUT_MAX } from '../../constants/validation.constants';
import { busyTextOf } from '../../utils/busy-text';
import { cn } from '../../utils/cn';
import { Button } from './button';
import { FormError } from './form';
import { IconButton } from './icon-button';
import { Modal } from './modal';
import { TextField } from './text-field';
import type { ConfirmDialogProps } from './confirm-dialog.types';

/**
 * "Are you sure?" before an action that is hard to undo. Use this one everywhere. While the action
 * runs, the dialog cannot be closed and the button cannot be pressed again. With `confirmText` the user
 * types that text first, for example the name of what is deleted.
 */
export function ConfirmDialog({
  title,
  confirmLabel,
  isDanger = false,
  confirmText,
  isLoading,
  error,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const isConfirmed = confirmText === undefined || typed.trim() === confirmText;
  const Icon = isDanger ? TriangleAlert : CircleQuestionMark;
  const close = () => {
    if (!isLoading) onClose();
  };

  return (
    <Modal
      label={title}
      onClose={close}
      // Without this, a second Esc makes Chrome close the dialog even while the action runs
      closedby={isLoading ? 'none' : undefined}
      className="rounded-card relative m-auto max-h-[calc(100dvh-2rem)] w-[min(420px,calc(100vw-32px))] overflow-y-auto bg-white p-6 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex flex-col items-center text-center">
        <span
          className={cn(
            'mb-4 flex size-14 items-center justify-center rounded-full ring-8',
            isDanger
              ? 'bg-danger-soft text-danger ring-danger-soft/40'
              : 'bg-tint text-primary ring-tint/50',
          )}
        >
          <Icon size={26} />
        </span>
        <p className={cn('text-xs font-semibold', isDanger ? 'text-danger' : 'text-primary')}>
          {title}
        </p>
        <h2 className="mt-1 text-lg font-bold">{COMMON_TEXT.ARE_YOU_SURE}</h2>
        <div className="mt-2 w-full space-y-2 text-slate-600 [&_strong]:text-ink">{children}</div>
      </div>
      {confirmText !== undefined && (
        <div className="mt-4">
          <TextField
            label={`${COMMON_TEXT.TYPE} "${confirmText}" ${COMMON_TEXT.TO_CONFIRM}`}
            value={typed}
            maxLength={Math.max(INPUT_MAX.text, confirmText.length)}
            autoComplete="off"
            disabled={isLoading}
            onChange={(event) => setTyped(event.target.value)}
          />
        </div>
      )}
      <div className="mt-4 empty:hidden">
        <FormError message={error} />
      </div>
      <footer className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="outline" disabled={isLoading} onClick={close} className="h-10">
          {COMMON_TEXT.CANCEL}
        </Button>
        <Button
          variant={isDanger ? 'danger' : 'primary'}
          disabled={isLoading || !isConfirmed}
          onClick={onConfirm}
          className="h-10"
        >
          {isLoading ? busyTextOf(confirmLabel) : confirmLabel}
        </Button>
      </footer>
      {/* Last, so the dialog opens with the focus on the field or on Cancel */}
      <div className="absolute top-3 right-3">
        <IconButton icon={X} label={COMMON_TEXT.CLOSE} onClick={close} />
      </div>
    </Modal>
  );
}
