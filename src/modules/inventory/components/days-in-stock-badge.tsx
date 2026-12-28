import { Badge } from '@/shared/components/ui/badge';
import { INVENTORY_TEXT } from '../inventory.constants';
import type { DaysInStockBadgeProps } from '../inventory.types';
import { daysTone } from '../inventory.utils';

export function DaysInStockBadge({ days }: DaysInStockBadgeProps) {
  return (
    <Badge tone={daysTone(days)}>
      {days} {INVENTORY_TEXT.DAYS}
    </Badge>
  );
}
