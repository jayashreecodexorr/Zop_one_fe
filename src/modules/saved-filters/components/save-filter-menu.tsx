import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useCloseOutside } from '@/shared/hooks/use-close-outside';
import { SAVED_FILTER_TEXT } from '../saved-filters.constants';
import type { SaveFilterMenuProps, SaveFilterStep } from '../saved-filters.types';
import { NewFilterForm } from './new-filter-form';
import { ReplaceFilterForm } from './replace-filter-form';

const ITEM = 'w-full rounded-md px-3 py-2 text-left text-button hover:bg-slate-50';

/** For a page that differs from its open filter: saves it over a saved one, or under a new name. */
export function SaveFilterMenu({ list, view, saved, openId, onSaved }: SaveFilterMenuProps) {
  const menuRef = useCloseOutside();
  const [step, setStep] = useState<SaveFilterStep>('choose');

  const close = () => menuRef.current?.removeAttribute('open');

  return (
    <details
      ref={menuRef}
      className="relative"
      // Opens with the two choices every time
      onToggle={({ currentTarget }) => {
        if (!currentTarget.open) setStep('choose');
      }}
    >
      <summary className="bg-primary flex h-8.5 cursor-pointer list-none items-center gap-1.5 rounded-md px-3 text-button font-medium text-white">
        {SAVED_FILTER_TEXT.SAVE}
        <ChevronDown size={15} />
      </summary>
      <div className="border-line absolute top-full right-0 z-20 mt-1 rounded-xl border bg-white shadow-lg">
        {step === 'choose' && (
          <ul className="w-44 p-1">
            {saved.length > 0 && (
              <li>
                <button type="button" className={ITEM} onClick={() => setStep('replace')}>
                  {SAVED_FILTER_TEXT.SAVE}
                </button>
              </li>
            )}
            <li>
              <button type="button" className={ITEM} onClick={() => setStep('new')}>
                {SAVED_FILTER_TEXT.SAVE_NEW}
              </button>
            </li>
          </ul>
        )}
        {step !== 'choose' && (
          <div className="w-72 p-3">
            {step === 'new' ? (
              <NewFilterForm list={list} view={view} onSaved={onSaved} onClose={close} />
            ) : (
              <ReplaceFilterForm
                view={view}
                saved={saved}
                openId={openId}
                onSaved={onSaved}
                onClose={close}
              />
            )}
          </div>
        )}
      </div>
    </details>
  );
}
