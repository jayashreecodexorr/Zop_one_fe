import { PROFILE_TABS, ProfilePage } from '@/modules/profile';

export default async function Page({ params }: PageProps<'/profile/[[...tab]]'>) {
  const { tab } = await params;
  return (
    <ProfilePage tab={PROFILE_TABS.find(({ value }) => value === tab?.[0])?.value ?? 'details'} />
  );
}
