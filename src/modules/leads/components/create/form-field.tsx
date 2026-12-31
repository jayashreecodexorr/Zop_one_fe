import { SearchSelect } from '@/shared/components/ui/search-select';
import { SelectBox } from '@/shared/components/ui/select';
import { cn } from '@/shared/utils/cn';
import type {
  FormFieldProps,
  FormInputProps,
  FormRowProps,
  FormSearchProps,
  FormSelectProps,
} from './lead-create.types';

const BOX = 'h-9 rounded-md';

/** A label above any control, for the dialogs that share fields with the form. */
export function FormField({ label, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-ink text-xs font-semibold">{label}</span>
      {children}
    </div>
  );
}

/** One line of the form: the label on the left, the control with its error on the right. */
export function FormRow({
  label,
  error,
  isRequired = false,
  isWide = false,
  children,
}: FormRowProps) {
  return (
    <div
      className={cn(
        'grid gap-x-3.5 gap-y-1 sm:grid-cols-[150px_minmax(0,1fr)]',
        isWide && 'lg:col-span-2',
      )}
    >
      <span aria-hidden className="text-compact text-slate-600 sm:pt-2 sm:text-right">
        {label}
        {isRequired && <span className="text-danger"> *</span>}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        {children}
        {error && <span className="text-danger text-xs">{error}</span>}
      </div>
    </div>
  );
}

/** A text box; `prefix` shows grey text such as the country code. */
export function FormInput({ label, isRequired, error, prefix, ...props }: FormInputProps) {
  return (
    <FormRow label={label} error={error} isRequired={isRequired}>
      <span
        className={cn(
          BOX,
          'flex w-full items-center border bg-white text-sm focus-within:border-primary',
          error ? 'border-danger' : 'border-line',
          props.readOnly && 'bg-slate-50',
        )}
      >
        {prefix && (
          <span className="border-line text-muted shrink-0 border-r pr-2.5 pl-3">{prefix}</span>
        )}
        <input
          aria-label={label}
          aria-required={isRequired}
          aria-invalid={error !== undefined}
          className="placeholder:text-muted h-full min-w-0 flex-1 rounded-md bg-transparent px-3 outline-none"
          {...props}
        />
      </span>
    </FormRow>
  );
}

/** A dropdown for a short list. */
export function FormSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  isRequired,
  placeholder,
  error,
}: FormSelectProps<T>) {
  return (
    <FormRow label={label} error={error} isRequired={isRequired}>
      <SelectBox
        label={label}
        options={options}
        value={value}
        placeholder={placeholder}
        onChange={(next) => onChange(options.find((item) => item.value === next)?.value ?? '')}
        onClear={placeholder === undefined ? undefined : () => onChange('')}
        className="flex w-full *:[[role=combobox]]:h-9 *:[[role=combobox]]:w-full *:[[role=combobox]]:text-sm"
      />
    </FormRow>
  );
}

/** A dropdown to type in, for a long list. */
export function FormSearch({ isRequired, ...props }: FormSearchProps) {
  return (
    <FormRow label={props.label} error={props.error} isRequired={isRequired}>
      <SearchSelect {...props} className={BOX} />
    </FormRow>
  );
}
