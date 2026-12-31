import { Plus } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { MAX_LINES, NEW_FEE, NEW_PRODUCT, QUOTE_TEXT as TEXT } from '../quote.constants';
import type { QuoteSectionProps } from '../quote.types';
import { LineRow } from './line-row';

/** Products the customer can take, and the fees. */
export function LinesSection({ form, onChange }: QuoteSectionProps) {
  const { lines } = form;
  const isFull = lines.length >= MAX_LINES;

  return (
    <Card
      title={TEXT.LINES}
      action={
        <span className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isFull}
            onClick={() => onChange({ lines: [...lines, NEW_PRODUCT] })}
          >
            <Plus size={14} />
            {TEXT.ADD_PRODUCT}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isFull}
            onClick={() => onChange({ lines: [...lines, NEW_FEE] })}
          >
            <Plus size={14} />
            {TEXT.ADD_FEE}
          </Button>
        </span>
      }
    >
      {lines.length === 0 ? (
        <p className="text-muted text-xs">{TEXT.NO_LINES}</p>
      ) : (
        <ul className="divide-line flex flex-col divide-y [&>li]:py-3 [&>li:first-child]:pt-0">
          {lines.map((line, index) => (
            <LineRow
              key={index}
              line={line}
              onChange={(patch) =>
                onChange({
                  lines: lines.map((item, place) =>
                    place === index ? { ...item, ...patch } : item,
                  ),
                })
              }
              onRemove={() => onChange({ lines: lines.filter((_, place) => place !== index) })}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
