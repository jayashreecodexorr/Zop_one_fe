import { VehiclePage } from '@/modules/inventory';

export default async function Page({ params }: PageProps<'/inventory/[id]'>) {
  const { id } = await params;
  return <VehiclePage id={id} />;
}
