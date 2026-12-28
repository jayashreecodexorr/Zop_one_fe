import { Workflow } from 'lucide-react';
import Link from 'next/link';
import { HOME_TEXT } from '../home.constants';
import type { PipelineCardProps } from '../home.types';
import { HomeCard } from './home-card';

/** The count of each stage, as a row of steps. */
export function PipelineCard({ title, href, stages }: PipelineCardProps) {
  return (
    <HomeCard
      title={title}
      icon={Workflow}
      action={
        <Link href={href} className="text-primary text-xs font-semibold">
          {HOME_TEXT.VIEW_PIPELINE}
        </Link>
      }
      isLoading={!stages}
      rows={2}
    >
      <ol className="grid auto-cols-fr grid-flow-col gap-2">
        {stages?.map(({ label, count }) => (
          <li key={label} className="bg-page rounded-xl px-2 py-3 text-center">
            <span className="text-title block font-bold">{count}</span>
            <span className="text-muted block text-xs leading-tight">{label}</span>
          </li>
        ))}
      </ol>
    </HomeCard>
  );
}
