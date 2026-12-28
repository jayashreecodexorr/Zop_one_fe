import Link from 'next/link';
import type { AuthLinkProps } from '../auth.types';

export function AuthLink({ href, children }: AuthLinkProps) {
  return (
    <Link href={href} className="text-primary text-xs font-medium hover:underline">
      {children}
    </Link>
  );
}
