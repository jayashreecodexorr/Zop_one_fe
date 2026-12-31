import type { z } from 'zod';
import type { FormRules } from '../types/form.types';

/** Lets useForm check a form with a Zod schema: every field shows the first issue at its path. */
export const rulesFromSchema = <T extends Record<keyof T, string>>(
  schema: z.ZodType,
  empty: T,
): FormRules<T> => {
  const rules: FormRules<T> = {};
  for (const name in empty) {
    rules[name] = (_value, values) =>
      schema.safeParse(values).error?.issues.find(({ path }) => path[0] === name)?.message;
  }
  return rules;
};
