import { TeamPage } from '@/modules/settings';

export default async function Page({ searchParams }: PageProps<'/team'>) {
  const { tab } = await searchParams;
  return <TeamPage tab={tab === 'roles' || tab === 'teams' ? tab : 'members'} />;
}
