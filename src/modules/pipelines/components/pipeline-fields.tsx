import { Select } from '@/shared/components/ui/select';
import { Switch } from '@/shared/components/ui/switch';
import { TextField } from '@/shared/components/ui/text-field';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import type { FieldBoxProps, PipelineFieldsProps } from '../pipeline-editor.types';
import { NO_RULE, PIPELINES_TEXT, RULE_OPTIONS } from '../pipelines.constants';

function FieldBox({ label, children }: FieldBoxProps) {
  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <span className="font-medium">{label}</span>
      <div className="flex h-10 items-center gap-2.5 text-sm">{children}</div>
    </div>
  );
}

/** Name of the pipeline and which new leads start in it. */
export function PipelineFields({
  draft,
  saved,
  canEdit,
  nameError,
  onChange,
}: PipelineFieldsProps) {
  const rule = draft.default_rule?.purchase_type ?? NO_RULE;
  return (
    <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
      <TextField
        label={PIPELINES_TEXT.NAME}
        isRequired
        maxLength={SHORT_NAME_MAX}
        value={draft.name}
        error={nameError}
        readOnly={!canEdit}
        onChange={({ target }) => onChange({ name: target.value })}
      />
      <FieldBox label={PIPELINES_TEXT.USED_FOR}>{PIPELINES_TEXT.LEADS}</FieldBox>
      <FieldBox label={PIPELINES_TEXT.RULE}>
        <Select
          label={PIPELINES_TEXT.RULE}
          options={canEdit ? RULE_OPTIONS : RULE_OPTIONS.filter(({ value }) => value === rule)}
          value={rule}
          onChange={(next) =>
            onChange({ default_rule: next === NO_RULE ? null : { purchase_type: next } })
          }
          className="w-full"
        />
      </FieldBox>
      <FieldBox label={PIPELINES_TEXT.IS_DEFAULT}>
        <Switch
          label={PIPELINES_TEXT.IS_DEFAULT}
          isOn={draft.is_default}
          // One pipeline is always the default, so it is switched on at another one
          isDisabled={!canEdit || saved?.is_default === true}
          onChange={(isOn) => onChange({ is_default: isOn })}
        />
        {draft.is_default ? PIPELINES_TEXT.DEFAULT_YES : PIPELINES_TEXT.DEFAULT_NO}
      </FieldBox>
    </div>
  );
}
