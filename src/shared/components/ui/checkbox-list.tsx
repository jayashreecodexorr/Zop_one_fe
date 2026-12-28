import type { CheckboxListProps } from './checkbox-list.types';

/** Several choices at once, for example the teams of a member. */
export function CheckboxList({ label, options, values, onChange }: CheckboxListProps) {
  const toggle = (value: string, isChecked: boolean) =>
    onChange(isChecked ? [...values, value] : values.filter((item) => item !== value));

  return (
    <fieldset className="flex flex-col gap-1.5 text-xs">
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className="border-line flex max-h-56 flex-col gap-0.5 overflow-y-auto rounded-md border p-1.5">
        {options.map(({ value, label: text }) => (
          <label
            key={value}
            className="flex items-center gap-2 rounded px-1.5 py-1 text-sm hover:bg-slate-50"
          >
            <input
              type="checkbox"
              checked={values.includes(value)}
              onChange={({ target }) => toggle(value, target.checked)}
              className="accent-primary size-4"
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
