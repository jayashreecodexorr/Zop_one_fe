import { CircleCheck } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { CopyButton } from '../../partner-api/components/copy-button';
import { WEBSITE_TEXT } from '../website-forms.constants';
import type { NewSiteBannerProps } from '../website-forms.types';

const FIELD = 'border-line h-9 min-w-0 flex-1 rounded-md border bg-white px-3 font-mono text-xs';

/** The only place the key and the webhook link show; they live in this state and nowhere else. */
export function NewSiteBanner({ site, onDone }: NewSiteBannerProps) {
  const rows = [
    { label: WEBSITE_TEXT.KEY, value: site.key, copy: WEBSITE_TEXT.COPY_KEY },
    { label: WEBSITE_TEXT.WEBHOOK, value: site.webhook_url, copy: WEBSITE_TEXT.COPY_LINK },
  ];
  return (
    <section
      role="status"
      className="border-success/30 bg-success-soft rounded-card flex flex-col gap-2 border p-4"
    >
      <p className="flex items-start gap-2 text-xs">
        <CircleCheck size={16} className="text-success mt-px shrink-0" />
        <span>
          <strong>
            {WEBSITE_TEXT.NEW_SITE} {site.domain}.
          </strong>{' '}
          {WEBSITE_TEXT.NEW_SITE_HINT}
        </span>
      </p>
      {rows.map(({ label, value, copy }) => (
        <label key={label} className="flex flex-wrap items-center gap-2 text-xs">
          <span className="w-24 font-medium">{label}</span>
          <input
            readOnly
            value={value}
            onFocus={({ target }) => target.select()}
            className={FIELD}
          />
          <CopyButton text={value} label={label}>
            {copy}
          </CopyButton>
        </label>
      ))}
      <Button size="sm" className="self-end" onClick={onDone}>
        {WEBSITE_TEXT.DONE}
      </Button>
    </section>
  );
}
