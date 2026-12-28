'use client';

import { RequestDrawer } from '../../partner-api/components/request-drawer';
import type { RequestIdProps } from '../../partner-api/partner-api.types';
import { useGetFormRequestQuery } from '../website-forms.api';

/** One form a website sent: its body as it came and the CRM's answer. */
export function FormRequestDrawer({ id, onClose }: RequestIdProps) {
  const { data } = useGetFormRequestQuery(id);
  return <RequestDrawer request={data} onClose={onClose} />;
}
