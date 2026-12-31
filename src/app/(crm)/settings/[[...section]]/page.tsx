import { redirect } from 'next/navigation';
import { DealershipProfilePage, SettingsPage } from '@/modules/settings';
import { ROUTES } from '@/shared/constants/routes.constants';

/** Team and Roles moved to Users; old links still land there. */
export default async function Page({
  params,
  searchParams,
}: PageProps<'/settings/[[...section]]'>) {
  const [{ section }, { modal }] = await Promise.all([params, searchParams]);
  if (section?.[0] === 'team') redirect(ROUTES.TEAM);
  if (section?.[0] === 'roles') redirect(ROUTES.TEAM_ROLES);
  if (section?.[0] === 'dealership') return <DealershipProfilePage />;
  return <SettingsPage modal={typeof modal === 'string' ? modal : undefined} />;
}
