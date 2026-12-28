import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/utils/cn';
import { METHOD_CLASSES, PARTNER_TEXT } from '../partner-api.constants';
import type { MethodBadgeProps, StatusBadgeProps } from '../partner-api.types';
import { toneOf } from '../partner-api.utils';

export function MethodBadge({ method }: MethodBadgeProps) {
  return (
    <span
      className={cn(
        'inline-block w-11 shrink-0 rounded px-1 py-0.5 text-center text-[10px] font-bold',
        METHOD_CLASSES[method],
      )}
    >
      {method}
    </span>
  );
}

/** 2xx green, a duplicate amber, 4xx red. */
export function StatusBadge({ request }: StatusBadgeProps) {
  return (
    <Badge tone={toneOf(request)}>
      {request.status_code}
      {request.is_duplicate && ` ${PARTNER_TEXT.DUPLICATE}`}
    </Badge>
  );
}
