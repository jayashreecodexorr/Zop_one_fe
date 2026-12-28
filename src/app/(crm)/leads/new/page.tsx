import { Suspense } from 'react';
import { CreateLeadPage } from '@/modules/leads';

export default function Page() {
  return (
    <Suspense>
      <CreateLeadPage />
    </Suspense>
  );
}
