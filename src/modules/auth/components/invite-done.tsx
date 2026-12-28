import { CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { APP_NAME } from '@/shared/constants/text.constants';
import { AUTH_TEXT } from '../auth.constants';
import type { InviteDoneProps } from '../auth.types';
import { useEnterApp } from '../hooks/use-enter-app';

/** The invite logged the person in, so the button opens their home: Home for an owner. */
export function InviteDone({ invite }: InviteDoneProps) {
  const enterApp = useEnterApp();
  const [isOpening, setIsOpening] = useState(false);

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <CircleCheck size={48} className="text-success" />
      <p>
        {AUTH_TEXT.JOINED} <span className="font-semibold">{invite.tenant_name ?? APP_NAME}</span>.
      </p>
      <Button
        className="w-full"
        disabled={isOpening}
        onClick={() => {
          setIsOpening(true);
          void enterApp();
        }}
      >
        {invite.tenant_name ? AUTH_TEXT.GO_TO_DASHBOARD : AUTH_TEXT.OPEN_MASTER}
      </Button>
    </div>
  );
}
