import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatDateTime } from '@/shared/utils/format-date';
import { useGetContactPreferencesQuery } from '../customers.api';
import { CONTACT_CHANNELS, CONTACT_CHOICES, PREFERENCE_TEXT as TEXT } from '../customers.constants';
import type { PreferencesCardProps } from '../customers.types';
import { PreferenceDialog } from './preference-dialog';

/** What the customer allows on each channel now, and every change before it. */
export function PreferencesCard({ customerId, canEdit }: PreferencesCardProps) {
  const { data: changes = [] } = useGetContactPreferencesQuery(customerId);
  const [isAdding, setIsAdding] = useState(false);
  const channelOf = (value: string) =>
    CONTACT_CHANNELS.find((channel) => channel.value === value)?.label;

  return (
    <Card
      title={TEXT.TITLE}
      action={
        canEdit && (
          <Button variant="outline" size="sm" onClick={() => setIsAdding(true)}>
            <Plus size={14} />
            {TEXT.ADD}
          </Button>
        )
      }
    >
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {CONTACT_CHANNELS.map(({ value, label }) => {
          const latest = changes.find(({ channel }) => channel === value);
          const { label: choice, tone } = CONTACT_CHOICES[latest?.preference ?? 'unknown'];
          return (
            <li key={value} className="flex items-center gap-2 text-sm">
              {label}
              <Badge tone={tone}>{choice}</Badge>
            </li>
          );
        })}
      </ul>
      {changes.length > 0 && (
        <details className="mt-3 text-xs">
          <summary className="text-primary cursor-pointer font-medium">
            {TEXT.HISTORY} ({changes.length})
          </summary>
          <ul className="divide-line mt-1 divide-y">
            {changes.map((change) => (
              <li key={change.id} className="flex flex-wrap gap-x-4 gap-y-0.5 py-1.5">
                <span className="text-muted">{formatDateTime(change.effective_at)}</span>
                <span className="font-medium">
                  {channelOf(change.channel)}: {CONTACT_CHOICES[change.preference].label}
                </span>
                {change.evidence_ref && <span>{change.evidence_ref}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {isAdding && <PreferenceDialog customerId={customerId} onClose={() => setIsAdding(false)} />}
    </Card>
  );
}
