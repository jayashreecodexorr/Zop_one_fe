import type { UserSummary } from '@/shared/types/user.types';
import { useGetLeadStatsQuery } from '../leads.api';

/** The people who can work on a lead; `saved` ones stay in the list after they left the team. */
export function usePeople(saved: readonly UserSummary[] = []) {
  const { data: stats } = useGetLeadStatsQuery();
  const team = stats?.owners ?? [];
  const people = [...team, ...saved.filter(({ id }) => !team.some((person) => person.id === id))];

  return {
    people,
    options: people.map(({ id, name, title }) => ({ value: id, label: `${name} (${title})` })),
  };
}
