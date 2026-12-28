import { CustomerDetailPage } from '@/modules/customers';

export default async function Page({ params }: PageProps<'/customers/[id]'>) {
  const { id } = await params;
  return <CustomerDetailPage key={id} id={id} />;
}
