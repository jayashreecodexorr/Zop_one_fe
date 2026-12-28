'use client';

import { useState } from 'react';
import { Card } from '@/shared/components/ui/card';
import { PARTNER_DOCS } from '../partner-api-docs.constants';
import { PARTNER_TEXT } from '../partner-api.constants';
import { EndpointAccordion } from './endpoint-accordion';

/** The Overview: only the APIs ZOP calls; a line opens its fields and an example. */
export function ApiOverview() {
  const [openPath, setOpenPath] = useState<string>();

  return (
    <Card title={PARTNER_TEXT.API_LIST}>
      <p className="text-muted -mt-3 mb-1 text-xs">{PARTNER_TEXT.API_LIST_HINT}</p>
      <ul className="divide-line divide-y">
        {PARTNER_DOCS.map((endpoint) => (
          <EndpointAccordion
            key={endpoint.path}
            endpoint={endpoint}
            isOpen={openPath === endpoint.path}
            onToggle={() =>
              setOpenPath((current) => (current === endpoint.path ? undefined : endpoint.path))
            }
          />
        ))}
      </ul>
    </Card>
  );
}
