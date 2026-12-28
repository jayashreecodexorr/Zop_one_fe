import { AppraisalsTab } from '@/modules/appraisals';
import { LeadConversation } from '@/modules/conversations';
import { CreditTab } from '@/modules/credit';
import { LeadDetailPage } from '@/modules/leads';
import { LeadTasks } from '@/modules/tasks';
import { VehiclesTab } from '@/modules/vehicle-interest';

export default async function Page({ params }: PageProps<'/leads/[id]'>) {
  const { id } = await params;
  // The key starts every lead with the first tab and its own status
  return (
    <LeadDetailPage
      key={id}
      id={id}
      conversation={<LeadConversation leadId={id} />}
      tasks={<LeadTasks leadId={id} />}
      vehicles={<VehiclesTab leadId={id} />}
      credit={<CreditTab leadId={id} />}
      appraisals={<AppraisalsTab leadId={id} />}
    />
  );
}
