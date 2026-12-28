import { CircleCheck } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { PARTNER_TEXT } from '../partner-api.constants';
import type { NewKeyBannerProps } from '../partner-api.types';
import { CopyButton } from './copy-button';

/** The only place the full key shows; it lives in this state and nowhere else. */
export function NewKeyBanner({ created, onDone }: NewKeyBannerProps) {
  return (
    <section
      role="status"
      className="border-success/30 bg-success-soft rounded-card flex flex-col gap-3 border p-4"
    >
      <p className="flex items-start gap-2 text-xs">
        <CircleCheck size={16} className="text-success mt-px shrink-0" />
        <span>
          <strong>
            {PARTNER_TEXT.NEW_KEY} {created.name}.
          </strong>{' '}
          {PARTNER_TEXT.NEW_KEY_HINT}
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          readOnly
          aria-label={PARTNER_TEXT.NEW_KEY_LABEL}
          value={created.key}
          onFocus={({ target }) => target.select()}
          className="border-line h-9 min-w-0 flex-1 rounded-md border bg-white px-3 font-mono text-xs"
        />
        <CopyButton text={created.key} label={PARTNER_TEXT.NEW_KEY_LABEL}>
          {PARTNER_TEXT.COPY_KEY}
        </CopyButton>
        <Button size="sm" onClick={onDone}>
          {PARTNER_TEXT.DONE}
        </Button>
      </div>
    </section>
  );
}
