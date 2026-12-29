import type { TypingDotsProps } from './ui.types';

const DELAYS = ['0ms', '160ms', '320ms'] as const;

/** Three moving dots, as when an AI is writing: something is on its way. */
export function TypingDots({ label }: TypingDotsProps) {
  return (
    <span role="status" aria-label={label} className="inline-flex items-center gap-1">
      {DELAYS.map((delay) => (
        <span
          key={delay}
          className="animate-typing-dot size-1.5 rounded-full bg-current motion-reduce:animate-none"
          style={{ animationDelay: delay }}
        />
      ))}
    </span>
  );
}
