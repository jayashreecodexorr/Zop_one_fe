import { ArrowLeft, File, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCan } from '@/modules/auth';
import { useGetLeadQuery } from '@/modules/leads';
import { WORKSHEET_STATUSES } from '@/modules/vehicle-interest';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { SelectField } from '@/shared/components/ui/select';
import { SplitSkeleton } from '@/shared/components/ui/skeletons';
import { leadPath, quotePath } from '@/shared/constants/routes.constants';
import { busyTextOf } from '@/shared/utils/busy-text';
import { notify } from '@/shared/utils/notify';
import { useGetQuotesQuery, useStartQuoteMutation } from '../quote.api';
import { QUOTE_TEXT as TEXT } from '../quote.constants';
import type { QuoteWorkspaceProps } from '../quote.types';
import { QuoteEditor } from './quote-editor';

/** Chooses the vehicle and the version, and starts the first worksheet. */
export function QuoteWorkspace({ leadId, vehicles, vehicle, versionId }: QuoteWorkspaceProps) {
  const router = useRouter();
  const canChange = useCan('leads.update');
  const { data: lead } = useGetLeadQuery(leadId);
  const { data: versions, error, refetch } = useGetQuotesQuery(vehicle.id);
  const [start, { isLoading }] = useStartQuoteMutation();
  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!versions) return <SplitSkeleton className="p-2 lg:grid-cols-[3fr_2fr]" />;
  const version = versions.find(({ id }) => id === versionId) ?? versions[0];

  return (
    <Page
      title={lead?.name}
      action={
        <ButtonLink href={leadPath(leadId)} variant="ghost" size="sm" className="print:hidden">
          <ArrowLeft size={15} />
          {TEXT.BACK}
        </ButtonLink>
      }
    >
      <div className="grid gap-3 sm:max-w-xl sm:grid-cols-2 print:hidden">
        <SelectField
          label={TEXT.VEHICLE}
          options={vehicles.map(({ id, name }) => ({ value: id, label: name }))}
          value={vehicle.id}
          onChange={(id) => router.replace(quotePath(leadId, id))}
        />
        {version && (
          <SelectField
            label={TEXT.VERSION}
            options={versions.map(({ id, version_number: number, status }) => ({
              value: id,
              label: `V${number} · ${WORKSHEET_STATUSES[status].label}`,
            }))}
            value={version.id}
            onChange={(id) => router.replace(quotePath(leadId, vehicle.id, id))}
          />
        )}
      </div>
      {version ? (
        // Another version starts with its own values
        <QuoteEditor
          key={version.id}
          lead={lead}
          leadId={leadId}
          vehicle={vehicle}
          version={version}
        />
      ) : (
        <EmptyState
          icon={File}
          title={TEXT.NO_WORKSHEET}
          hint={TEXT.NO_WORKSHEET_HINT}
          action={
            canChange && (
              <Button
                disabled={isLoading}
                onClick={() =>
                  void start(vehicle.id).then(({ data, error: failed }) =>
                    data ? notify.success(TEXT.STARTED) : notify.error(failed?.message),
                  )
                }
              >
                <Plus size={15} />
                {isLoading ? busyTextOf(TEXT.START) : TEXT.START}
              </Button>
            )
          }
        />
      )}
    </Page>
  );
}
