import { QuotePage } from '@/modules/quote';

export default async function Page({ params }: PageProps<'/leads/[id]/quote'>) {
  const { id } = await params;
  return <QuotePage leadId={id} />;
}
