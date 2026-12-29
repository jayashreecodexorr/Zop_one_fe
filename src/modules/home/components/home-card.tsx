import { Card } from '@/shared/components/ui/card';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import type { HomeCardProps } from '../home.types';

/** Every card of Home: grey rows while loading, a short line when there is nothing to show. */
export function HomeCard(props: HomeCardProps) {
  const { title, icon, action, isLoading, isEmpty, emptyText, rows = 4, id, children } = props;
  return (
    <div id={id} className="min-w-0 scroll-mt-20">
      <Card title={title} icon={icon} action={action} className="h-full">
        {isLoading ? (
          <RowsSkeleton rows={rows} />
        ) : isEmpty ? (
          <p className="text-muted py-8 text-center">{emptyText}</p>
        ) : (
          children
        )}
      </Card>
    </div>
  );
}
