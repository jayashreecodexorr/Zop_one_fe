import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useGetMeQuery } from '@/modules/auth';
import { ROUTES } from '@/shared/constants/routes.constants';
import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { cn } from '@/shared/utils/cn';
import type { LeadCountListProps } from '../home.types';

/** Counts that open the filtered leads list; "mine only" adds the user as owner. */
export function LeadCountList<T extends string>({ items, counts }: LeadCountListProps<T>) {
  const { data: me } = useGetMeQuery();

  return (
    <ul className="flex flex-col gap-1.5">
      {items.map(({ key, label, tone, query, isMineOnly, href }) => (
        <li key={key}>
          <Link
            href={
              href ?? {
                pathname: ROUTES.LEADS,
                query: isMineOnly && me ? { ...query, owner: me.id } : query,
              }
            }
            className="border-line flex items-center gap-3 rounded-xl border px-3 py-2 transition-colors hover:bg-slate-50"
          >
            <span
              className={cn(
                'flex h-7 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-bold',
                TONE_CLASSES[tone],
              )}
            >
              {counts[key]}
            </span>
            <span className="flex-1 font-medium">{label}</span>
            <ChevronRight size={16} className="text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
