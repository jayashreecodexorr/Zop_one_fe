import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { BREADCRUMB_SLOT_ID, HEADER_ACTION_SLOT_ID } from '../../constants/layout.constants';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import type { BreadcrumbProps, HeaderActionProps } from './layout.types';

const subscribe = () => () => {};
const getSlot = () => document.getElementById(BREADCRUMB_SLOT_ID);
const getActionSlot = () => document.getElementById(HEADER_ACTION_SLOT_ID);
const getServerSlot = () => null;

/** Shown in the header of the app, where the other pages have their title. */
export function Breadcrumb({ parent, current }: BreadcrumbProps) {
  const slot = useSyncExternalStore(subscribe, getSlot, getServerSlot);
  if (!slot) return null;

  return createPortal(
    <nav aria-label={LAYOUT_TEXT.BREADCRUMB} className="flex min-w-0 items-center gap-1.5">
      <Link
        href={parent.href}
        className="text-muted hover:text-primary flex shrink-0 items-center gap-2.5"
      >
        <ArrowLeft size={18} className="text-ink" />
        {parent.label}
      </Link>
      {current && (
        <>
          <span className="text-muted">/</span>
          <span aria-current="page" className="truncate font-medium">
            {current}
          </span>
        </>
      )}
    </nav>,
    slot,
  );
}

/** Buttons of a page with a breadcrumb, shown in the header before the user menu. */
export function HeaderAction({ children }: HeaderActionProps) {
  const slot = useSyncExternalStore(subscribe, getActionSlot, getServerSlot);
  return slot ? createPortal(children, slot) : null;
}
