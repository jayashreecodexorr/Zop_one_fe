import { filtersOf, InventoryPage } from '@/modules/inventory';

export default async function Page({ searchParams }: PageProps<'/inventory'>) {
  return <InventoryPage filters={filtersOf(await searchParams)} />;
}
