import type { FormErrorProps } from '../../types/form.types';
import { COMMON_TEXT } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import { Button } from './button';
import { Dialog } from './dialog';
import type { FormDialogProps, FormProps } from './ui.types';

export function FormError({ message }: FormErrorProps) {
  return message ? (
    <p role="alert" className="bg-danger-soft text-danger rounded-xl px-3 py-2">
      {message}
    </p>
  ) : null;
}

/**
 * Fields, the error of the API and the buttons. Use it together with useForm. In a dialog (with
 * `onCancel`) the fields scroll; the error and the buttons stay at the bottom.
 */
export function Form({
  submitLabel,
  busyLabel,
  error,
  isDisabled,
  onSubmit,
  onCancel,
  extraAction,
  children,
}: FormProps) {
  const submitButton = (
    <Button type="submit" disabled={isDisabled || Boolean(busyLabel)}>
      {busyLabel ?? submitLabel}
    </Button>
  );

  return (
    <form noValidate className="flex min-h-0 flex-auto flex-col gap-4" onSubmit={onSubmit}>
      <div
        className={cn(
          'flex flex-col gap-4',
          // Starts at its own height (Safari), shrinks and scrolls when the screen is short
          onCancel && '-mx-1 min-h-0 flex-auto overflow-y-auto px-1 pb-1',
        )}
      >
        {children}
      </div>
      {/* Outside the scrolling fields, so a long form never hides it */}
      <FormError message={error?.message} />
      {onCancel ? (
        <footer className="flex shrink-0 justify-end gap-2">
          <Button variant="outline" disabled={Boolean(busyLabel)} onClick={onCancel}>
            {COMMON_TEXT.CANCEL}
          </Button>
          {extraAction && (
            <Button
              variant="outline"
              disabled={isDisabled || Boolean(busyLabel)}
              onClick={extraAction.onClick}
            >
              {extraAction.label}
            </Button>
          )}
          {submitButton}
        </footer>
      ) : (
        submitButton
      )}
    </form>
  );
}

export function FormDialog({ title, leading, onClose, size, ...props }: FormDialogProps) {
  return (
    <Dialog
      title={title}
      leading={leading}
      onClose={onClose}
      size={size}
      isLocked={Boolean(props.busyLabel)}
    >
      <Form onCancel={onClose} {...props} />
    </Dialog>
  );
}
