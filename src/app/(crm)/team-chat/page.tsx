import { TeamChatPage } from '@/modules/team-chat';

export default async function Page({ searchParams }: PageProps<'/team-chat'>) {
  const { channel } = await searchParams;
  return <TeamChatPage channelId={typeof channel === 'string' ? channel : undefined} />;
}
