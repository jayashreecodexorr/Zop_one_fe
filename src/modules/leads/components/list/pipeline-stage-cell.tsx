import { cn } from '@/shared/utils/cn';
import { LEADS_TEXT } from '../../leads.constants';
import type { LeadItemProps } from './lead-list.types';

/** The stage of the lead, how far it is and the name of its pipeline. */
export function PipelineStageCell({ lead }: LeadItemProps) {
  const { pipeline, stage, stage_count: count = 0 } = lead;
  if (!pipeline || !stage) return LEADS_TEXT.NONE;
  const colourOf = (index: number): string => {
    if (stage.type === 'lost') return 'bg-danger';
    return index <= stage.order ? 'bg-primary' : 'bg-slate-300';
  };

  return (
    <span className="block leading-4">
      <span className="block font-medium">{stage.name}</span>
      <span aria-hidden className="my-0.5 flex gap-0.5">
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className={cn('h-1 w-3.5 rounded-full', colourOf(index))} />
        ))}
      </span>
      <span className="text-muted block text-caption">
        {pipeline.name} {LEADS_TEXT.PIPELINE}
      </span>
    </span>
  );
}
