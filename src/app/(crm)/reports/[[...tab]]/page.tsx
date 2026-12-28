import { REPORT_TABS, ReportsPage } from '@/modules/reports';

export default async function Page({ params }: PageProps<'/reports/[[...tab]]'>) {
  const { tab } = await params;
  return (
    <ReportsPage tab={REPORT_TABS.find(({ value }) => value === tab?.[0])?.value ?? 'sales'} />
  );
}
