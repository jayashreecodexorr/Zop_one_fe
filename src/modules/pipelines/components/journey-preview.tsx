import { Check } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import type { JourneyPreviewProps } from '../pipeline-editor.types';
import { STAGE_COLOURS } from '../pipelines.constants';

/** The journey line as a lead shows it; a lost stage only shows on a lost lead. */
export function JourneyPreview({ stages }: JourneyPreviewProps) {
  const steps = stages.filter(({ type }) => type !== 'lost');
  return (
    <ol className="border-line flex overflow-x-auto rounded-xl border bg-slate-50 px-2 py-4">
      {steps.map(({ key, name, colour }, index) => (
        <li key={key} className="relative flex min-w-20 flex-1 flex-col items-center gap-1.5 px-1">
          {index > 0 && <span className="bg-line absolute top-2.5 right-1/2 h-0.5 w-full" />}
          <span
            className={cn(
              'relative z-1 flex size-5.5 items-center justify-center rounded-full text-white',
              STAGE_COLOURS[colour].dot,
            )}
          >
            <Check size={13} strokeWidth={3} />
          </span>
          <span className="max-w-full truncate text-caption font-medium" title={name}>
            {name}
          </span>
        </li>
      ))}
    </ol>
  );
}
