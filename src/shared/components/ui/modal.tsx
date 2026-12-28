import { useEffect, useRef } from 'react';
import type { ModalProps } from './ui.types';

/** Base of every dialog and drawer. Render it to open it, unmount it to close it. */
export function Modal({ label, onClose, ...props }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...props}
    />
  );
}
