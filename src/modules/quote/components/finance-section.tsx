import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { TextField } from '@/shared/components/ui/text-field';
import { leadTabPath } from '@/shared/constants/routes.constants';
import { MAX_OPTIONS, NEW_OPTION, QUOTE_TEXT as TEXT } from '../quote.constants';
import type { FinanceSectionProps } from '../quote.types';
import { withoutOption } from '../quote.utils';
import { OptionRow } from './option-row';

/** The down payment and the ways to pay the rest; one of them is the chosen one. */
export function FinanceSection({ leadId, form, version, isDirty, onChange }: FinanceSectionProps) {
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
        <div className="text-xs">
          <p className="font-medium">{TEXT.CREDIT}</p>
          {version.credit_application_id ? (
            <Link
              href={leadTabPath(leadId, 'credit')}
              className="text-primary mt-2 inline-block text-sm font-medium hover:underline"
            >
              {TEXT.OPEN_CREDIT}
            </Link>
          ) : (
            <p className="text-muted mt-2">{TEXT.NO_CREDIT}</p>
          )}
        </div>
      </div>
      {options.length === 0 ? (
        <p className="text-muted mt-3 text-xs">{TEXT.NO_OPTIONS}</p>
      ) : (
        <ul className="divide-line mt-1 flex flex-col divide-y [&>li]:py-3">
          {options.map((option, index) => (
            <OptionRow
              key={index}
              option={option}
              saved={isDirty ? undefined : version.options[index]}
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
