'use client';

import { X } from 'lucide-react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Modal } from '@/shared/components/ui/modal';
import { FieldsSkeleton } from '@/shared/components/ui/skeletons';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { formatLongDateTime } from '@/shared/utils/format-date';
import { useGetApiRequestQuery } from '../partner-api.api';
import { PARTNER_TEXT } from '../partner-api.constants';
import type { RequestDrawerProps, RequestIdProps } from '../partner-api.types';
import { curlOf, isFailed } from '../partner-api.utils';
import { CodeBlock } from './code-block';
import { CopyButton } from './copy-button';
import { MethodBadge, StatusBadge } from './request-badges';

const XML_TYPE = 'application/xml';

/** Headers (the key masked), the bodies and the request as cURL, on the right. */
export function RequestDrawer({ request: data, onClose }: RequestDrawerProps) {
  const contentType = data?.headers['Content-Type'];

  return (
    <Modal
      label={PARTNER_TEXT.REQUEST_DETAIL}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl bg-white p-0 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="flex h-full flex-col">
        <header className="border-line flex items-center gap-2 border-b px-5 py-3.5">
          {data && <MethodBadge method={data.method} />}
          <code className="min-w-0 flex-1 truncate font-mono font-semibold">{data?.path}</code>
          {data && <StatusBadge request={data} />}
          <IconButton icon={X} label={COMMON_TEXT.CLOSE} onClick={onClose} />
        </header>
        {!data ? (
          <div className="p-5">
            <FieldsSkeleton rows={10} />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 text-xs">
            <p className="text-muted">
              {formatLongDateTime(data.at)} · {data.duration_ms} {PARTNER_TEXT.MS} · …
              {data.key_last_four}
            </p>
            <p className={isFailed(data) ? 'text-danger' : undefined}>{data.result}</p>
            <CopyButton
              text={curlOf(
                data.method,
                data.path,
                data.request_body,
                contentType === XML_TYPE ? XML_TYPE : undefined,
              )}
              label={PARTNER_TEXT.CURL}
            >
              {PARTNER_TEXT.COPY_CURL}
            </CopyButton>
            <CodeBlock
              title={PARTNER_TEXT.HEADERS}
              variants={[
                {
                  label: PARTNER_TEXT.HEADERS,
                  code: Object.entries(data.headers)
                    .map(([name, value]) => `${name}: ${value}`)
                    .join('\n'),
                },
              ]}
            />
            <CodeBlock
              title={PARTNER_TEXT.REQUEST_BODY}
              variants={[
                {
                  label: PARTNER_TEXT.REQUEST_BODY,
                  code: data.request_body ?? PARTNER_TEXT.NO_BODY,
                },
              ]}
            />
            <CodeBlock
              title={PARTNER_TEXT.RESPONSE_BODY}
              variants={[{ label: PARTNER_TEXT.RESPONSE_BODY, code: data.response_body }]}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

/** A request of the partner API. */
export function PartnerRequestDrawer({ id, onClose }: RequestIdProps) {
  const { data } = useGetApiRequestQuery(id);
  return <RequestDrawer request={data} onClose={onClose} />;
}
