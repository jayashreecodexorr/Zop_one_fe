import { DEAL_STAGE_ORDER, DealsPage, type DealStatus } from '@/modules/deals';

const TABS: readonly DealStatus[] = ['delivered', 'cancelled'];

export default async function Page({ params, searchParams }: PageProps<'/deals/[[...tab]]'>) {
  const { tab } = await params;
  const { stage } = await searchParams;
  return (
    <DealsPage
      status={TABS.find((value) => value === tab?.[0]) ?? 'open'}
      focus={DEAL_STAGE_ORDER.find((value) => value === stage)}
    />
  );
}
