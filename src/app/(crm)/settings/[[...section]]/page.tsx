import { redirect } from 'next/navigation';
import { SettingsPage } from '@/modules/settings';
import { ROUTES } from '@/shared/constants/routes.constants';

/** Team and Roles moved to My team; old links still land there. */
export default async function Page({ params }: PageProps<'/settings/[[...section]]'>) {
  const { section } = await params;
  if (section?.[0] === 'team') redirect(ROUTES.TEAM);
  if (section?.[0] === 'roles') redirect(ROUTES.TEAM_ROLES);
  return <SettingsPage />;
}
