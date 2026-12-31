import { ArrowLeft, X } from 'lucide-react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { IconButton } from './icon-button';
import { Modal } from './modal';
import type { DialogProps } from './ui.types';

const PLACEMENTS = {
  md: 'rounded-card m-auto max-h-[calc(100dvh-4rem)] w-[min(520px,calc(100vw-32px))]',
  lg: 'rounded-card m-auto max-h-[calc(100dvh-4rem)] w-[min(720px,calc(100vw-32px))]',
  // Settings editors keep one height, so the dialog does not jump while the lists change
  xl: 'rounded-card m-auto h-[min(680px,calc(100dvh-4rem))] max-h-none w-[min(860px,calc(100vw-32px))]',
  '2xl':
    'rounded-card m-auto h-[min(800px,calc(100dvh-4rem))] max-h-none w-[min(1180px,calc(100vw-32px))]',
  // From the right edge, the full height of the screen
  drawer: 'my-0 mr-0 ml-auto h-dvh max-h-dvh w-[min(440px,100vw)]',
} as const;

/** The title stays on top; a long body scrolls inside the dialog, which never grows past the screen. */
export function Dialog({
  title,
  subtitle,
  leading,
  onClose,
  onBack,
  size = 'md',
  isLocked = false,
  children,
}: DialogProps) {
  return (
    <Modal
      label={title}
      onClose={() => {
        if (!isLocked) onClose();
      }}
      // Without this, a second Esc makes Chrome close the dialog anyway
      closedby={isLocked ? 'none' : undefined}
      className={`flex-col overflow-hidden ${PLACEMENTS[size]} bg-white p-6 shadow-xl backdrop:bg-slate-900/40 open:flex`}
    >
      <header className="mb-5 flex shrink-0 items-center justify-between">
        <div className="flex min-w-0 items-center gap-4">
          {onBack && (
            <IconButton
              icon={ArrowLeft}
              label={COMMON_TEXT.BACK}
              disabled={isLocked}
              onClick={onBack}
            />
          )}
          {leading}
          <div className="min-w-0">
            <h2 className="text-heading font-bold">{title}</h2>
            {subtitle && <p className="text-muted text-xs">{subtitle}</p>}
          </div>
        </div>
        <IconButton icon={X} label={COMMON_TEXT.CLOSE} disabled={isLocked} onClick={onClose} />
      </header>
      {/* flex-auto, not flex-1: Safari shrinks a 0 basis to nothing when the dialog has only a max height */}
      <div className="flex min-h-0 flex-auto flex-col">{children}</div>
    </Modal>
  );
}
