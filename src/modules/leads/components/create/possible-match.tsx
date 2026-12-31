import { skipToken } from '@reduxjs/toolkit/query/react';
import Link from 'next/link';
import { leadPath } from '@/shared/constants/routes.constants';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { useGetPossibleMatchQuery } from '../../leads.api';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { PossibleMatchProps } from './lead-create.types';

const PHONE_DIGITS = 10;

/** Warns that the phone or email of a new lead already belongs to someone. */
export function PossibleMatch({ phone, email }: PossibleMatchProps) {
  const digits = phone.replace(/\D/g, '').slice(-PHONE_DIGITS);
  const search = useDebounce(
    [digits.length === PHONE_DIGITS ? digits : '', email.includes('@') ? email.trim() : ''].join(
      '|',
    ),
  );
  const [wantedPhone = '', wantedEmail = ''] = search.split('|');
  const { currentData: match } = useGetPossibleMatchQuery(
    wantedPhone || wantedEmail ? { phone: wantedPhone, email: wantedEmail } : skipToken,
  );
  if (!match) return null;

  return (
    <p role="status" className="text-attention text-xs">
      {CREATE_LEAD_TEXT.POSSIBLE_MATCH}: <span className="font-semibold">{match.name}</span> ·{' '}
      {CREATE_LEAD_TEXT.SAME[match.matched_on]} · {/* A new tab, so the typed form stays */}
      <Link href={leadPath(match.id)} target="_blank" className="font-semibold underline">
        {CREATE_LEAD_TEXT.OPEN}
      </Link>
    </p>
  );
}
