import { useState, type SubmitEvent } from 'react';
import type { FormField, FormRules } from '../types/form.types';

/** Values and validation of a form. Errors are shown after the first try to submit. */
export function useForm<T extends Record<keyof T, string>>(initialValues: T, rules: FormRules<T>) {
  const [values, setValues] = useState(initialValues);
  const [isChecked, setIsChecked] = useState(false);

  const errorOf = (name: keyof T) => rules[name]?.(values[name], values);

  const change = (patch: Partial<T>) => setValues((current) => ({ ...current, ...patch }));

  const field = (name: keyof T): FormField => ({
    value: values[name],
    error: isChecked ? errorOf(name) : undefined,
    onChange: ({ target }) => setValues((current) => ({ ...current, [name]: target.value })),
  });

  const submit =
    (onValid: (values: T) => Promise<void>) => (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      setIsChecked(true);
      for (const name in values) if (errorOf(name)) return;
      void onValid(values);
    };

  /** Back to the first values, with no errors shown. */
  const reset = () => {
    setValues(initialValues);
    setIsChecked(false);
  };

  return { values, change, field, submit, reset };
}
