import { Switch } from '@/shared/components/ui/switch';
import { COLUMNS_TEXT, CUSTOM_COLUMNS_TEXT } from '../views.constants';
import type { ColumnSwitchProps } from '../views.types';

/** Shows a column in the table or hides it; a required one always shows. */
export function ColumnSwitch({ column, isOn, onChange }: ColumnSwitchProps) {
  const { label, is_required: isRequired } = column;
  return (
    <>
      {isRequired && <span className="text-muted text-xs">{COLUMNS_TEXT.ALWAYS_SHOWN}</span>}
      <Switch
        label={`${CUSTOM_COLUMNS_TEXT.SHOW} ${label}`}
        isOn={isOn}
        isDisabled={isRequired}
        onChange={onChange}
      />
    </>
  );
}
