import { CircleAlert } from 'lucide-react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { Button } from './button';
import type { EmptyStateProps, ErrorStateProps } from './ui.types';

export function EmptyState({ icon: Icon, title, hint, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <span className="bg-tint text-primary mb-2 flex size-12 items-center justify-center rounded-full">
        <Icon size={20} />
      </span>
      <p className="text-base font-semibold">{title}</p>
      {hint && <p className="text-muted max-w-sm">{hint}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      icon={CircleAlert}
      title={COMMON_TEXT.ERROR_TITLE}
      hint={message}
      action={
        <Button variant="outline" size="sm" onClick={onRetry}>
          {COMMON_TEXT.RETRY}
        </Button>
      }
    />
  );
}
