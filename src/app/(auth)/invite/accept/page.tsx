import { Suspense } from 'react';
import { AcceptInvitePage } from '@/modules/auth';

export default function Page() {
  return (
    <Suspense>
      <AcceptInvitePage />
    </Suspense>
  );
}
