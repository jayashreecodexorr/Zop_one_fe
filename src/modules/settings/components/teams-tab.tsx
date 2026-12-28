import { Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Button } from '@/shared/components/ui/button';
import { SETTINGS_TEXT } from '../settings.constants';
import type { Team, TeamListProps } from '../settings.types';
import { TeamDialog } from './team-dialog';

/** Every team with its members and lead; a click opens the team to change it. */
export function TeamsTab({ team }: TeamListProps) {
  // Undefined is closed, null adds a team
  const [editing, setEditing] = useState<Team | null>();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
      <Button size="sm" variant="outline" className="self-end" onClick={() => setEditing(null)}>
        <Plus size={14} />
        {SETTINGS_TEXT.NEW_TEAM}
      </Button>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {team.teams.map((item) => {
          const members = team.members.filter(({ team_ids: teamIds }) => teamIds.includes(item.id));
          const lead = team.members.find(({ id }) => id === item.lead_user_id);
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="border-line hover:border-primary/40 flex w-full flex-col gap-2 rounded-md border bg-white p-3 text-left"
              >
                <span className="flex items-center gap-2">
                  <span className="bg-tint text-primary flex size-8 items-center justify-center rounded-md">
                    <Users size={16} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{item.name}</span>
                    <span className="text-muted text-xs">
                      {SETTINGS_TEXT.MEMBER_COUNT(members.length)}
                    </span>
                  </span>
                </span>
                <span className="text-xs">
                  <span className="text-muted">{SETTINGS_TEXT.TEAM_LEAD}: </span>
                  {lead?.name ?? SETTINGS_TEXT.NO_LEAD}
                </span>
                <span className="flex -space-x-1.5">
                  {members.map(({ id, name }) => (
                    <span key={id} className="rounded-full ring-2 ring-white">
                      <Avatar name={name} size="xs" />
                    </span>
                  ))}
                  {members.length === 0 && (
                    <span className="text-muted text-xs">{SETTINGS_TEXT.NO_MEMBERS}</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {editing !== undefined && (
        <TeamDialog team={team} editing={editing} onClose={() => setEditing(undefined)} />
      )}
    </div>
  );
}
