import { CALENDAR_TEXT } from '../calendar.constants';
import type { EmptyNoticeProps } from '../calendar-props.types';

/** A light text over the empty grid; the grid below it stays usable. */
export function EmptyNotice({ text, onCreate }: EmptyNoticeProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <p role="status" className="text-muted rounded-xl bg-white/85 px-4 py-2 text-sm">
        {text}
        {onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="text-ink pointer-events-auto ml-2 font-semibold underline-offset-2 hover:underline"
          >
            + {CALENDAR_TEXT.CREATE}
          </button>
        )}
      </p>
    </div>
  );
}
