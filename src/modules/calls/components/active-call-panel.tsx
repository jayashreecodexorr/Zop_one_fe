import { Mic, MicOff, Pause, PhoneForwarded, PhoneOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { OUTCOMES, type CallOutcome } from '@/modules/bdc-queue';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/utils/notify';
import { useEndCallMutation } from '../calls.api';
import { CALLS_TEXT } from '../calls.constants';
import type { ActiveCallPanelProps } from '../calls.types';
import { formatClock, secondsSince } from '../calls.utils';

const TICK_MS = 1000;
const TOGGLE = 'flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px]';

/** The dark panel of the call that is going on: timer, controls, notes and the outcome. */
export function ActiveCallPanel({ call }: ActiveCallPanelProps) {
  const [seconds, setSeconds] = useState(() => secondsSince(call.started_at));
  const [isMuted, setIsMuted] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState<CallOutcome | null>(null);
  const [endCall, { isLoading }] = useEndCallMutation();

  useEffect(() => {
    const timer = setInterval(() => setSeconds(secondsSince(call.started_at)), TICK_MS);
    return () => clearInterval(timer);
  }, [call.started_at]);

  return (
    <section className="rounded-card flex flex-col gap-4 bg-slate-900 p-5 text-white lg:w-80 lg:shrink-0">
      <p className="text-xs text-emerald-300">● {CALLS_TEXT.ACTIVE}</p>
      <div className="text-center">
        <p className="text-4xl font-bold tabular-nums">{formatClock(seconds)}</p>
        <p className="mt-1 text-lg font-semibold">{call.customer ?? call.number}</p>
        <p className="text-xs text-slate-400">
          {call.number}
          {call.vehicle && ` · ${call.vehicle}`}
        </p>
      </div>
      <div className="flex justify-center gap-2">
        <button
          type="button"
          aria-pressed={isMuted}
          onClick={() => setIsMuted(!isMuted)}
          className={cn(TOGGLE, isMuted ? 'bg-white text-slate-900' : 'bg-white/10')}
        >
          {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
          {CALLS_TEXT.MUTE}
        </button>
        <button
          type="button"
          aria-pressed={isHeld}
          onClick={() => setIsHeld(!isHeld)}
          className={cn(TOGGLE, isHeld ? 'bg-white text-slate-900' : 'bg-white/10')}
        >
          <Pause size={18} />
          {CALLS_TEXT.HOLD}
        </button>
        <button
          type="button"
          onClick={() => notify.success(CALLS_TEXT.TRANSFER)}
          className={cn(TOGGLE, 'bg-white/10')}
        >
          <PhoneForwarded size={18} />
          {CALLS_TEXT.TRANSFER}
        </button>
      </div>
      <textarea
        aria-label={CALLS_TEXT.NOTES}
        placeholder={CALLS_TEXT.NOTES_PLACEHOLDER}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        className="min-h-20 rounded-xl bg-white/10 p-3 text-sm outline-none placeholder:text-slate-400"
      />
      <div className="flex flex-wrap gap-1.5">
        {OUTCOMES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={outcome === value}
            onClick={() => setOutcome(value)}
            className={cn(
              'rounded-full px-2.5 py-1 text-[11px]',
              outcome === value ? 'bg-emerald-400 text-slate-900' : 'bg-white/10',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={isLoading}
        onClick={() =>
          void endCall({ id: call.id, outcome, notes }).then(({ data }) => {
            if (data) notify.success(CALLS_TEXT.ENDED);
          })
        }
        className="bg-danger flex h-11 items-center justify-center gap-2 rounded-xl font-semibold"
      >
        <PhoneOff size={18} />
        {CALLS_TEXT.END}
      </button>
    </section>
  );
}
