import { EditLeadPage } from '@/modules/leads';

export default async function Page({ params }: PageProps<'/leads/[id]/edit'>) {
  const { id } = await params;
  return <EditLeadPage key={id} id={id} />;
}
