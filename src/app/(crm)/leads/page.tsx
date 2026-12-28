import { Suspense } from 'react';
import { LeadsPage } from '@/modules/leads';

export default function Page() {
  return (
    <Suspense>
      <LeadsPage />
    </Suspense>
  );
}
