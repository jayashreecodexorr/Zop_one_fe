import { Delete, Phone } from 'lucide-react';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { IconButton } from '@/shared/components/ui/icon-button';
import { ROUTES } from '@/shared/constants/routes.constants';
import { notify } from '@/shared/utils/notify';
import { useStartCallMutation } from '../calls.api';
import { CALLS_TEXT, KEYPAD } from '../calls.constants';
import type { DialerDialogProps } from '../calls.types';

/** Calls a number through Twilio; the call then shows on the Calls page. */
export function DialerDialog({ name, number = '', leadId, onClose }: DialerDialogProps) {
  const router = useAppRouter();
  const [value, setValue] = useState(number);
  const [startCall, { isLoading }] = useStartCallMutation();

  return (
    <Dialog title={name ? `${CALLS_TEXT.CALL} ${name}` : CALLS_TEXT.DIALER} onClose={onClose}>
      <div className="flex items-center gap-2">
        <input
          aria-label={CALLS_TEXT.NUMBER}
          type="tel"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="border-line h-12 min-w-0 flex-1 rounded-xl border px-4 text-center text-xl font-semibold tracking-wide"
        />
        <IconButton
          icon={Delete}
          label={CALLS_TEXT.DELETE}
          onClick={() => setValue(value.slice(0, -1))}
        />
      </div>
      <div className="my-4 grid grid-cols-3 gap-2">
        {KEYPAD.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setValue(`${value}${key}`)}
            className="border-line h-12 rounded-xl border text-lg font-semibold hover:bg-slate-50"
          >
            {key}
          </button>
        ))}
      </div>
      <Button
        className="bg-success w-full"
        disabled={isLoading || !value.trim()}
        onClick={() =>
          void startCall({ number: value.trim(), lead_id: leadId ?? null }).then(({ data }) => {
            if (!data) return;
            notify.success(`${CALLS_TEXT.CALLING} ${data.customer ?? data.number}`);
            onClose();
            router.push(ROUTES.CALLS);
          })
        }
      >
        <Phone size={16} />
        {CALLS_TEXT.CALL}
      </Button>
    </Dialog>
  );
}
