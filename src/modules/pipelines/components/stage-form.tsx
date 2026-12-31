import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Select } from '@/shared/components/ui/select';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import type { StageFormProps, StageValues } from '../pipeline-editor.types';
import {
  MANUAL_TICK,
  PIPELINES_TEXT,
  SALE_RULE,
  STAGE_TYPES,
  TICK_OPTIONS,
} from '../pipelines.constants';
import type { AutoRule, StageType } from '../pipelines.types';
import { stageNameErrorOf } from '../pipelines.utils';
import { ColourPicker } from './colour-picker';

/** One line to add or change a stage: its name, colour, how it ends a lead and what ticks it. */
export function StageForm({ stage, takenNames, takenRules, onSave, onCancel }: StageFormProps) {
  const [values, setValues] = useState<StageValues>({
    name: stage?.name ?? '',
    colour: stage?.colour ?? 'sky',
    type: stage?.type ?? 'open',
    auto_rule: stage?.auto_rule ?? null,
  });
  const [isChecked, setIsChecked] = useState(false);
  const isFree = (rule: AutoRule) => !takenRules.includes(rule);

  /** A won stage is the sale and a lost one has no work, unless the user says otherwise. */
  const changeType = (type: StageType) => {
    const { auto_rule: rule } = values;
    const sale = isFree(SALE_RULE) ? SALE_RULE : null;
    const next = { open: rule === SALE_RULE ? null : rule, won: rule ?? sale, lost: null }[type];
    setValues({ ...values, type, auto_rule: next });
  };

  const error = stageNameErrorOf(values.name, takenNames);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!error) onSave({ ...values, name: values.name.trim() });
      }}
      className="flex w-full flex-wrap items-center gap-3 py-2"
    >
      <div className="min-w-44 flex-1">
        <input
          autoFocus
          type="text"
          aria-label={PIPELINES_TEXT.STAGE_NAME}
          aria-invalid={isChecked && error !== undefined}
          placeholder={PIPELINES_TEXT.STAGE_NAME}
          maxLength={SHORT_NAME_MAX}
          value={values.name}
          onChange={({ target }) => setValues({ ...values, name: target.value })}
          className="border-line placeholder:text-muted aria-invalid:border-danger h-8.5 w-full rounded-md border bg-white px-3 text-sm"
        />
        {isChecked && error && (
          <p role="alert" className="text-danger mt-1 text-xs">
            {error}
          </p>
        )}
      </div>
      <ColourPicker value={values.colour} onChange={(colour) => setValues({ ...values, colour })} />
      <Select
        label={PIPELINES_TEXT.TYPE}
        options={STAGE_TYPES}
        value={values.type}
        onChange={changeType}
        className="w-24"
      />
      {values.type !== 'lost' && (
        <Select
          label={PIPELINES_TEXT.TICKS_WHEN}
          options={TICK_OPTIONS.filter(({ value }) => value === MANUAL_TICK || isFree(value))}
          value={values.auto_rule ?? MANUAL_TICK}
          onChange={(rule) =>
            setValues({ ...values, auto_rule: rule === MANUAL_TICK ? null : rule })
          }
          className="w-56"
        />
      )}
      <span className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onCancel}>
          {COMMON_TEXT.CANCEL}
        </Button>
        <Button type="submit" size="sm">
          {stage ? PIPELINES_TEXT.DONE : PIPELINES_TEXT.ADD}
        </Button>
      </span>
    </form>
  );
}
