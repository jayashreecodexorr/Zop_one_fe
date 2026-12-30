import { Plus } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { TextField } from '@/shared/components/ui/text-field';
import { MAX_OPTIONS, NEW_OPTION, QUOTE_TEXT as TEXT } from '../quote.constants';
import type { QuoteSectionProps } from '../quote.types';
import { withoutOption } from '../quote.utils';
import { OptionRow } from './option-row';

/** The down payment and the ways to pay the rest; one of them is the chosen one. */
export function FinanceSection({ form, onChange }: QuoteSectionProps) {
  const { options, selected_option: selected } = form;

  return (
    <Card
      title={TEXT.FINANCE}
      action={
        <Button
          variant="outline"
          size="sm"
          disabled={options.length >= MAX_OPTIONS}
          onClick={() =>
            onChange({
              options: [...options, NEW_OPTION],
              selected_option: selected ?? options.length,
            })
          }
        >
          <Plus size={14} />
          {TEXT.ADD_OPTION}
        </Button>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.DOWN_PAYMENT}
          inputMode="decimal"
          value={form.down_payment}
          onChange={({ target }) => onChange({ down_payment: target.value })}
        />
      </div>
      {options.length === 0 ? (
        <p className="text-muted mt-3 text-xs">{TEXT.NO_OPTIONS}</p>
      ) : (
        <ul className="divide-line mt-1 flex flex-col divide-y [&>li]:py-3">
          {options.map((option, index) => (
            <OptionRow
              key={index}
              option={option}
              isSelected={selected === index}
              onSelect={() => onChange({ selected_option: index })}
              onChange={(patch) =>
                onChange({
                  options: options.map((item, place) =>
                    place === index ? { ...item, ...patch } : item,
                  ),
                })
              }
              onRemove={() => onChange(withoutOption(form, index))}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
