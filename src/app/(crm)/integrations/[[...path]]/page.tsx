import { IntegrationsPage } from '@/modules/integrations';

/** /integrations, or /integrations/<provider> such as /integrations/meta-lead-ads; ?connect=choose after a sign-in. */
export default async function Page({
  params,
  searchParams,
}: PageProps<'/integrations/[[...path]]'>) {
  const [{ path }, { connect }] = await Promise.all([params, searchParams]);
  return (
    <IntegrationsPage
      provider={path?.[0]}
      connect={typeof connect === 'string' ? connect : undefined}
    />
  );
}
