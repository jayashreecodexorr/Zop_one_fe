import type { SelectOption } from '../../types/common.types';

export interface CheckboxListProps {
  label: string;
  options: readonly SelectOption<string>[];
  values: string[];
  onChange: (values: string[]) => void;
}
