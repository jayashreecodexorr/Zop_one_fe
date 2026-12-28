import { ChevronDown } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/utils/cn';
import { PARTNER_TEXT } from '../partner-api.constants';
import type { EndpointAccordionProps } from '../partner-api.types';
import { CodeBlock } from './code-block';
import { MethodBadge } from './request-badges';

/** One endpoint: the line opens what it does and its answers on the left, the response on the right. */
export function EndpointAccordion({ endpoint, isOpen, onToggle }: EndpointAccordionProps) {
  const { method, path, summary, description, statuses, response } = endpoint;
  const panelId = `endpoint-${method}-${path}`;

  return (
    <li>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-center gap-2.5 py-3 text-left"
      >
        <MethodBadge method={method} />
        <code className="font-mono font-semibold">{path}</code>
        <span className="text-muted min-w-0 flex-1 truncate text-xs">{summary}</span>
        <ChevronDown
          size={16}
          className={cn('text-muted shrink-0 transition-transform', isOpen && 'rotate-180')}
        />
      </button>
      {isOpen && (
        <div id={panelId} className="grid gap-4 pb-4 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-3 text-xs">
            <p>{description}</p>
            <div>
              <p className="mb-1 font-semibold">{PARTNER_TEXT.ANSWERS}</p>
              <div className="flex flex-wrap gap-1.5">
                {statuses.map(({ code, label, tone }) => (
                  <Badge key={`${code}${label}`} tone={tone}>
                    {code} {label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <CodeBlock
              title={PARTNER_TEXT.RESPONSE}
              variants={[{ label: 'JSON', code: response }]}
            />
          </div>
        </div>
      )}
    </li>
  );
}
