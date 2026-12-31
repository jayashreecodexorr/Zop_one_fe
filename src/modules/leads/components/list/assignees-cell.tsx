import { Avatar } from '@/shared/components/ui/avatar';
import { cn } from '@/shared/utils/cn';
import { LEADS_TEXT } from '../../leads.constants';
import type { LeadItemProps } from './lead-list.types';

/** The owner first, and the second salesperson behind. */
export function AssigneesCell({ lead: { owner, secondary_owner: second } }: LeadItemProps) {
  if (!owner) return <span className="text-attention">{LEADS_TEXT.UNASSIGNED}</span>;
  const people = second ? [owner, second] : [owner];

  return (
    <span
      title={people.map(({ name }) => name).join(', ')}
      className="flex items-center gap-2 whitespace-nowrap"
    >
      <span className="flex">
        {people.map(({ id, name }, index) => (
          <span key={id} className={cn('rounded-full ring-2 ring-white', index > 0 && '-ml-1')}>
            <Avatar name={name} size="xs" />
          </span>
        ))}
      </span>
      {owner.name}
      {second && ' +1'}
    </span>
  );
}
