'use client';

import { useState } from 'react';
import { Table } from '@/shared/components/ui/table';
import { formatTime } from '@/shared/utils/format-date';
import { cn } from '@/shared/utils/cn';
import { PARTNER_TEXT, requestHeadersOf } from '../partner-api.constants';
import type { ApiRequestLog, RequestsTableProps } from '../partner-api.types';
import { isFailed } from '../partner-api.utils';
import { StatusBadge } from './request-badges';

const CELL = 'px-1.5 py-2';

/** A request log, for the partner API or website forms; a click opens the drawer on the right. */
export function RequestsTable<T extends ApiRequestLog>({
  rows,
  target,
  Drawer,
}: RequestsTableProps<T>) {
  const [openId, setOpenId] = useState<string>();

  return (
    <>
      <Table
        headers={requestHeadersOf(target.label)}
        sort={undefined}
        onSort={() => undefined}
        isFlush
      >
        {rows.map((request) => {
          const hasFailed = isFailed(request);
          return (
            <tr
              key={request.id}
              onClick={() => setOpenId(request.id)}
              className={cn(
                'cursor-pointer',
                hasFailed ? 'bg-danger-soft/50 hover:bg-danger-soft' : 'hover:bg-slate-50',
              )}
            >
              <td className={`${CELL} text-muted pl-3`}>{formatTime(request.at)}</td>
              <td className={CELL}>
                <button
                  type="button"
                  className="flex items-center gap-2 text-left"
                  onClick={() => setOpenId(request.id)}
                >
                  {target.render(request)}
                </button>
              </td>
              <td className={CELL}>
                <StatusBadge request={request} />
              </td>
              <td className={cn(CELL, 'max-w-80 truncate', hasFailed && 'text-danger')}>
                {request.result}
              </td>
              <td className={`${CELL} font-mono`}>…{request.key_last_four}</td>
              <td className={`${CELL} text-muted pr-3 text-right`}>
                {request.duration_ms} {PARTNER_TEXT.MS}
              </td>
            </tr>
          );
        })}
      </Table>
      {openId && <Drawer id={openId} onClose={() => setOpenId(undefined)} />}
    </>
  );
}
