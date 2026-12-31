import type { SelectOption } from '../../types/common.types';

export interface MultiFilterProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  /** Empty means "no filter". */
  values: readonly T[];
  onChange: (values: T[]) => void;
}
