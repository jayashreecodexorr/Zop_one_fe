import { Car, Check } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/shared/utils/cn';
import { formatCurrency } from '@/shared/utils/format-currency';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { VehicleCardProps } from './conversations-props.types';

/** Photo, name and price; a click adds the vehicle to the message or takes it out. */
export function VehicleCard({ vehicle, isSelected, isInterested, onToggle }: VehicleCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      title={vehicle.name}
      onClick={() => onToggle(vehicle)}
      className={cn(
        'flex w-52 shrink-0 items-center gap-2 rounded-md border p-1 text-left -outline-offset-2',
        isSelected ? 'border-primary bg-tint' : 'border-line bg-white hover:bg-slate-50',
      )}
    >
      <span className="text-muted relative flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100">
        {vehicle.image_url ? (
          <Image src={vehicle.image_url} alt="" fill className="object-contain" />
        ) : (
          <Car size={18} />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-medium">{vehicle.name}</span>
        <span className="flex items-center gap-1.5 text-xs">
          {formatCurrency(vehicle.price)}
          {isInterested && (
            <span className="text-muted text-caption">{CONVERSATION_TEXT.INTERESTED}</span>
          )}
        </span>
      </span>
      {isSelected && <Check size={14} className="text-primary shrink-0" />}
    </button>
  );
}
