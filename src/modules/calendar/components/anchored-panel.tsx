import { useEffect, useLayoutEffect, useRef } from 'react';
import type { AnchoredPanelProps } from '../calendar-props.types';

const GAP = 8;

const clamp = (value: number, size: number, space: number): number =>
  Math.max(GAP, Math.min(value, space - size - GAP));

/** Right of the event, or left of it when there is no room; never outside the window. */
const place = (panel: HTMLElement, anchor: DOMRect) => {
  const { offsetWidth: width, offsetHeight: height } = panel;
  const right = anchor.right + GAP;
  const left = right + width + GAP <= window.innerWidth ? right : anchor.left - width - GAP;
  panel.style.left = `${clamp(left, width, window.innerWidth)}px`;
  panel.style.top = `${clamp(anchor.top, height, window.innerHeight)}px`;
};

/** A box next to what was clicked. A click outside it or Esc closes it. */
export function AnchoredPanel({ label, anchor, onClose, children }: AnchoredPanelProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    // The top layer: no scroll box cuts it off
    panel.showPopover();
    place(panel, anchor);
  }, [anchor]);

  useEffect(() => {
    const opener = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    return () => {
      // Back to the event, unless the user already went somewhere else
      if (document.activeElement === document.body && opener instanceof HTMLElement) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    const closeOutside = ({ target }: PointerEvent) => {
      if (target instanceof Node && !ref.current?.contains(target)) onClose();
    };
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') onClose();
    };
    const close = () => onClose();
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', close);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      popover="manual"
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className="border-line text-ink fixed inset-auto m-0 max-h-[calc(100dvh-1rem)] w-88 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border bg-white p-3 shadow-xl outline-none"
    >
      {children}
    </div>
  );
}
