import { OpportunitiesPage, type OpportunityTab } from '@/modules/opportunities';

const TABS: readonly OpportunityTab[] = ['mine', 'all', 'lost'];

export default async function Page({ params }: PageProps<'/opportunities/[[...tab]]'>) {
  const { tab } = await params;
  return <OpportunitiesPage tab={TABS.find((value) => value === tab?.[0])} />;
}
