import type { SelectOption } from '@/shared/types/common.types';
import { notify } from '@/shared/utils/notify';
import {
  useAddLeadOptionMutation,
  useGetLeadOptionsQuery,
  useLeadOptionsState,
} from '../lead-options.api';
import type { AddableKind, LeadOptionKind, OptionCode } from '../lead-options.types';

/** After this long a screen that opens asks again, so it has what the team added meanwhile. */
const FRESH_SECONDS = 60;
/** Lists that failed to load are asked for again this often, until they come. */
const RETRY_MS = 10_000;
const NOT_SET = '—';

/** "radio_ad" reads as "Radio Ad" until the names are loaded, or if they cannot be. */
const plainName = (code: string): string =>
  code.replaceAll('_', ' ').replace(/(^|\s)\p{L}/gu, (letter) => letter.toUpperCase());

/** The choices of the lead screens and their names, from the backend. */
export function useLeadOptions() {
  const { isError } = useLeadOptionsState(undefined);
  const { data: lists } = useGetLeadOptionsQuery(undefined, {
    refetchOnMountOrArgChange: FRESH_SECONDS,
    pollingInterval: isError ? RETRY_MS : 0,
  });

  const labelOf = (kind: LeadOptionKind, code: string | null | undefined): string =>
    code
      ? (lists?.[kind]?.find((option) => option.code === code)?.label ?? plainName(code))
      : NOT_SET;

  /**
   * `current` stays in the list, even before it is loaded. With `parent` only the entries of that
   * source or make are listed, and those that belong to every one.
   */
  const optionsOf = <K extends LeadOptionKind>(
    kind: K,
    current?: OptionCode<K> | '' | null,
    parent?: string | null,
  ): SelectOption<OptionCode<K>>[] => {
    const options = (lists?.[kind] ?? [])
      .filter(
        ({ code, parent_code: of }) =>
          parent === undefined || !of || of === parent || code === current,
      )
      .map(({ code, label }) => ({ value: code, label }));
    return !current || options.some(({ value }) => value === current)
      ? options
      : [...options, { value: current, label: plainName(current) }];
  };

  return { labelOf, optionsOf };
}

/**
 * Saves a name typed in a field to that list of the dealership and answers its code. `parent` is
 * the source or the make it belongs to.
 */
export function useAddOption(kind: AddableKind, parent?: string) {
  const [addOption] = useAddLeadOptionMutation();

  return async (label: string): Promise<string | undefined> => {
    const { data, error } = await addOption({
      kind,
      label,
      ...(parent && { parent_code: parent }),
    });
    if (error) notify.error(error.message);
    return data?.code;
  };
}
