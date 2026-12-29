import { Copy } from 'lucide-react';
import { useState } from 'react';
import { notify } from '@/shared/utils/notify';
import { cn } from '@/shared/utils/cn';
import { PARTNER_TEXT } from '../partner-api.constants';
import type { CodeBlockProps } from '../partner-api.types';

/** Dark code with a switch between its forms (cURL or the body) and Copy. */
export function CodeBlock({ title, variants }: CodeBlockProps) {
  const [index, setIndex] = useState(0);
  const shown = variants[index] ?? variants[0];
  if (!shown) return null;

  return (
    <figure className="overflow-hidden rounded-lg bg-slate-900 text-slate-100">
      <figcaption className="flex items-center gap-2 border-b border-slate-700 px-3 py-1.5 text-xs">
        <span className="flex-1 font-semibold">{title}</span>
        {variants.length > 1 &&
          variants.map(({ label }, at) => (
            <button
              key={label}
              type="button"
              aria-pressed={at === index}
              onClick={() => setIndex(at)}
              className={cn(
                'rounded px-1.5 py-0.5',
                at === index ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white',
              )}
            >
              {label}
            </button>
          ))}
        <button
          type="button"
          aria-label={`${PARTNER_TEXT.COPY} ${title}`}
          onClick={() =>
            void navigator.clipboard
              .writeText(shown.code)
              .then(() => notify.success(PARTNER_TEXT.COPIED))
          }
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-400 hover:text-white"
        >
          <Copy size={12} />
          {PARTNER_TEXT.COPY}
        </button>
      </figcaption>
      <pre className="max-h-80 overflow-auto p-3 text-caption leading-relaxed">{shown.code}</pre>
    </figure>
  );
}
