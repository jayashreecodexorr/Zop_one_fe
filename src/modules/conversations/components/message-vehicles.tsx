import { Car } from 'lucide-react';
import Image from 'next/image';
import { formatCurrency } from '@/shared/utils/format-currency';
import type { MessageVehiclesProps } from './conversations-props.types';

/** The vehicles a message was sent with. */
export function MessageVehicles({ vehicles }: MessageVehiclesProps) {
  return (
    <ul className="my-1 flex flex-wrap gap-1.5">
      {vehicles.map(({ id, name, price, image_url: url }) => (
        <li key={id} className="border-line w-44 overflow-hidden rounded-lg border bg-white">
          <span className="text-muted relative flex h-20 items-center justify-center bg-slate-100">
            {url ? <Image src={url} alt="" fill className="object-contain" /> : <Car size={28} />}
          </span>
          <p className="truncate px-2 pt-1 text-xs font-medium" title={name}>
            {name}
          </p>
          <p className="px-2 pb-1 text-xs">{formatCurrency(price)}</p>
        </li>
      ))}
    </ul>
  );
}
