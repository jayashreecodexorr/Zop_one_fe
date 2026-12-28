import { AddAccountPage } from '@/modules/workspace';

export default async function Page({ searchParams }: PageProps<'/add-account'>) {
  const { email, reauth } = await searchParams;
  return (
    <AddAccountPage
      initialEmail={typeof email === 'string' ? email : ''}
      isReauth={reauth === '1'}
    />
  );
}
