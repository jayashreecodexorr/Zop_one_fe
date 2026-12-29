'use client';

import { KeyRound, Plus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { formatDay, formatDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { cn } from '@/shared/utils/cn';
import {
  useGetApiKeysQuery,
  useRevokeApiKeyMutation,
  useRotateApiKeyMutation,
} from '../partner-api.api';
import { KEY_HEADERS, KEY_SCOPES, KEY_STATUSES, PARTNER_TEXT } from '../partner-api.constants';
import type { ApiKeysTableProps, KeyAction, KeyRowProps } from '../partner-api.types';
import { agoOf, maskedKey } from '../partner-api.utils';

const CreateKeyModal = dynamic(() =>
  import('./create-key-modal').then((file) => file.CreateKeyModal),
);

const CELL = 'px-1.5 py-2.5';

function KeyRow({ apiKey, canManage, onAction }: KeyRowProps) {
  const {
    name,
    scopes,
    created_at: createdAt,
    last_used_at: lastUsedAt,
    expires_at: expiresAt,
    status,
  } = apiKey;
  const isOver = status === 'revoked' || status === 'expired';
  const look = KEY_STATUSES[status];

  return (
    <tr className={cn(isOver ? 'text-muted bg-slate-50/60' : 'hover:bg-slate-50')}>
      <td className={`${CELL} pl-3`}>
        <span className={cn('block font-semibold', !isOver && 'text-ink')}>{name}</span>
        <span className="text-muted font-mono text-caption">
          {maskedKey(apiKey)} · {PARTNER_TEXT.CREATED_ON} {formatDay(createdAt)}
        </span>
      </td>
      <td className={`${CELL} whitespace-normal`}>
        {scopes.map((scope) => KEY_SCOPES[scope].label).join(', ')}
      </td>
      <td className={CELL}>{lastUsedAt ? agoOf(lastUsedAt) : PARTNER_TEXT.NEVER_USED}</td>
      <td className={CELL}>{expiresAt ? formatDateTime(expiresAt) : PARTNER_TEXT.NEVER}</td>
      <td className={CELL}>
        <Badge tone={look.tone}>{look.label}</Badge>
      </td>
      <td className={`${CELL} pr-3 text-right`}>
        {canManage && !isOver && (
          <span className="inline-flex gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onAction({ kind: 'rotate', apiKey })}
            >
              {PARTNER_TEXT.ROTATE}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-danger"
              onClick={() => onAction({ kind: 'revoke', apiKey })}
            >
              {PARTNER_TEXT.REVOKE}
            </Button>
          </span>
        )}
      </td>
    </tr>
  );
}

/** Keys of the dealership; revoked and expired ones come last, grey and without actions. */
export function ApiKeysTable({ onCreated }: ApiKeysTableProps) {
  const canManage = useCan('integrations.manage');
  const { data: keys } = useGetApiKeysQuery();
  const [isCreating, setIsCreating] = useState(false);
  const [action, setAction] = useState<KeyAction>();
  const [rotate, rotating] = useRotateApiKeyMutation();
  const [revoke, revoking] = useRevokeApiKeyMutation();
  const pending = action?.kind === 'rotate' ? rotating : revoking;

  const confirm = async () => {
    if (!action) return;
    if (action.kind === 'rotate') {
      const { data } = await rotate(action.apiKey.id);
      if (!data) return;
      notify.success(PARTNER_TEXT.ROTATED);
      onCreated(data);
    } else {
      const { data } = await revoke(action.apiKey.id);
      if (!data) return;
      notify.success(PARTNER_TEXT.REVOKED);
    }
    setAction(undefined);
  };

  const content = () => {
    if (!keys) return <TableSkeleton headers={KEY_HEADERS} rows={4} />;
    if (keys.length === 0) return <EmptyState icon={KeyRound} title={PARTNER_TEXT.NO_KEYS} />;
    return (
      <Table headers={KEY_HEADERS} sort={undefined} onSort={() => undefined}>
        {keys.map((apiKey) => (
          <KeyRow key={apiKey.id} apiKey={apiKey} canManage={canManage} onAction={setAction} />
        ))}
      </Table>
    );
  };

  return (
    <section className="border-line rounded-card shadow-card flex flex-col gap-3 border bg-white p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-heading font-bold">{PARTNER_TEXT.KEYS}</h2>
          <p className="text-muted text-xs">
            {PARTNER_TEXT.KEYS_HINT} <code className="text-ink">{PARTNER_TEXT.AUTH_HEADER}</code>
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setIsCreating(true)}>
            <Plus size={16} />
            {PARTNER_TEXT.CREATE}
          </Button>
        )}
      </header>
      {content()}
      {isCreating && (
        <CreateKeyModal
          onClose={() => setIsCreating(false)}
          onCreated={(created) => {
            setIsCreating(false);
            notify.success(PARTNER_TEXT.CREATED);
            onCreated(created);
          }}
        />
      )}
      {action && (
        <ConfirmDialog
          title={action.kind === 'rotate' ? PARTNER_TEXT.ROTATE_TITLE : PARTNER_TEXT.REVOKE_TITLE}
          confirmLabel={action.kind === 'rotate' ? PARTNER_TEXT.ROTATE : PARTNER_TEXT.REVOKE}
          isDanger={action.kind === 'revoke'}
          isLoading={pending.isLoading}
          error={pending.error?.message}
          onConfirm={() => void confirm()}
          onClose={() => setAction(undefined)}
        >
          <strong>{action.apiKey.name}</strong> ({maskedKey(action.apiKey)}).{' '}
          {action.kind === 'rotate' ? PARTNER_TEXT.ROTATE_TEXT : PARTNER_TEXT.REVOKE_TEXT}
        </ConfirmDialog>
      )}
    </section>
  );
}
