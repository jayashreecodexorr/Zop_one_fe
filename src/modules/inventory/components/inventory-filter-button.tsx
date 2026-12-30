import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { FILTER_TEXT } from '../inventory-filters.constants';
import type { InventoryFilterButtonProps } from '../inventory-filters.types';
import { chipsOf } from '../inventory-filters.utils';
import { FilterPanel } from './filter-panel';

/** The filter icon with the number of filters in use; a click opens the panel below it. */
export function InventoryFilterButton({ filters, onApply }: InventoryFilterButtonProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = ({ target }: PointerEvent) => {
      if (target instanceof Node && !boxRef.current?.contains(target)) setIsOpen(false);
    };
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={boxRef} className="relative">
      <IconButton
        icon={SlidersHorizontal}
        label={FILTER_TEXT.FILTERS}
        count={chipsOf(filters, String).length}
        isActive={isOpen}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="border-line size-9 rounded-md border"
      />
      {isOpen && (
        <FilterPanel filters={filters} onApply={onApply} onClose={() => setIsOpen(false)} />
      )}
    </div>
  );
}
