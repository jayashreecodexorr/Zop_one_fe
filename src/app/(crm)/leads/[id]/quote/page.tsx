import { QuotePage } from '@/modules/quote';

const textOf = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' ? value : undefined;

export default async function Page({ params, searchParams }: PageProps<'/leads/[id]/quote'>) {
  const [{ id }, { vehicle, version }] = await Promise.all([params, searchParams]);
  return <QuotePage leadId={id} vehicleId={textOf(vehicle)} versionId={textOf(version)} />;
}
