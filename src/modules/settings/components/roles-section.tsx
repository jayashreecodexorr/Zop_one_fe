'use client';

import { Check, Lock, Minus, Pencil, Plus } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useGetRolesQuery } from '../settings.api';
import { PERMISSION_ROWS, SETTINGS_TEXT } from '../settings.constants';
import { isGranted } from '../settings.utils';
import type { SettingsRole, TeamTabProps } from '../settings.types';
import { RoleDialog } from './role-dialog';
import { TeamBox } from './team-box';

/** Which role may do what; a role is edited, or a custom one added, here. */
export function RolesSection({ tabs }: TeamTabProps) {
  const { data: roles } = useGetRolesQuery();
  // Undefined is closed, null adds a custom role
  const [editing, setEditing] = useState<SettingsRole | null>();

  return (
    <TeamBox
      tabs={tabs}
      action={
        <Button size="sm" variant="outline" onClick={() => setEditing(null)}>
          <Plus size={14} />
          {SETTINGS_TEXT.CUSTOM_ROLE}
        </Button>
      }
    >
      {roles ? (
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full text-xs whitespace-nowrap">
            <thead className="bg-page sticky top-0 z-10 shadow-[inset_0_-1px_0_var(--color-line)]">
              <tr>
                <th className="px-3 py-2 text-left font-medium">{SETTINGS_TEXT.PERMISSION}</th>
                {roles.map((role) => (
                  <th key={role.id} className="px-2 py-1.5 text-center font-medium">
                    <span className="inline-flex items-center gap-0.5">
                      {role.name}
                      {role.is_locked ? (
                        <span title={SETTINGS_TEXT.LOCKED} className="text-muted p-1">
                          <Lock size={12} aria-label={SETTINGS_TEXT.LOCKED} />
                        </span>
                      ) : (
                        <IconButton
                          icon={Pencil}
                          iconSize={12}
                          label={`${SETTINGS_TEXT.EDIT_ROLE} ${role.name}`}
                          onClick={() => setEditing(role)}
                          className="size-6"
                        />
                      )}
                    </span>
                    {role.is_custom && (
                      <span className="text-muted block font-normal">{SETTINGS_TEXT.CUSTOM}</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-line divide-y">
              {PERMISSION_ROWS.map((row, index) => (
                <Fragment key={row.label}>
                  {row.group !== PERMISSION_ROWS[index - 1]?.group && (
                    <tr className="bg-page">
                      <th
                        colSpan={roles.length + 1}
                        className="text-muted px-3 py-1.5 text-left text-caption font-semibold uppercase"
                      >
                        {row.group}
                      </th>
                    </tr>
                  )}
                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-2">{row.label}</td>
                    {roles.map((role) => (
                      <td key={role.id} className="px-2 py-2 text-center">
                        {isGranted(role.permissions, row) ? (
                          <Check
                            size={15}
                            className="text-success mx-auto"
                            aria-label={SETTINGS_TEXT.YES}
                          />
                        ) : (
                          <Minus
                            size={15}
                            className="text-muted mx-auto"
                            aria-label={SETTINGS_TEXT.NO}
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Skeleton className="m-2 h-96" />
      )}
      {editing !== undefined && <RoleDialog role={editing} onClose={() => setEditing(undefined)} />}
    </TeamBox>
  );
}
