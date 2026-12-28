import { TasksPage } from '@/modules/tasks';

export default async function Page({ params }: PageProps<'/tasks/[[...tab]]'>) {
  const { tab } = await params;
  return <TasksPage view={tab?.[0] === 'team' ? 'team' : 'mine'} />;
}
