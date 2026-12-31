import { useState } from 'react';
import { cleanCustomValue, useCustomFields } from '@/modules/views';

/** The custom columns of the lead form: what is saved, with the changes of the user over it. */
export function useCustomValues(leadId: string | undefined) {
  const { columns, values: saved } = useCustomFields('leads', leadId);
  const [edits, setEdits] = useState<Record<string, string>>({});

  const changes = Object.fromEntries(
    columns.flatMap(({ key, type }) => {
      const value = cleanCustomValue(type, edits[key] ?? saved[key] ?? '');
      return value === (saved[key] ?? '') ? [] : [[key, value]];
    }),
  );

  return {
    section: {
      columns,
      values: { ...saved, ...edits },
      onChange: (key: string, value: string) =>
        setEdits((current) => ({ ...current, [key]: value })),
    },
    /** The part of the request; empty when nothing changed. */
    body: Object.keys(changes).length > 0 ? { custom_values: changes } : {},
  };
}
