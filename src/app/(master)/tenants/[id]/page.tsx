import { TenantDetailPage } from '@/modules/platform';

export default async function Page({ params }: PageProps<'/tenants/[id]'>) {
  const { id } = await params;
  return <TenantDetailPage key={id} id={id} />;
}
