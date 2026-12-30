import { SelectBox } from '@/shared/components/ui/select';
import { cn } from '@/shared/utils/cn';
import type { FormFieldProps, FormInputProps, FormSelectProps } from './lead-create.types';

const LABEL = 'text-xs font-semibold text-ink';
const BOX = 'h-9 w-full rounded-lg border bg-white text-sm';

function Label({ label, isRequired }: Pick<FormFieldProps, 'label' | 'isRequired'>) {
  return (
    <span className={LABEL}>
      {label}
      {isRequired && <span className="text-danger"> *</span>}
    </span>
  );
}

function FieldError({ error }: Pick<FormFieldProps, 'error'>) {
  return error ? <span className="text-danger text-xs">{error}</span> : null;
}

/** A label above any control, and its error below. */
export function FormField({ label, isRequired, error, className, children }: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <Label label={label} isRequired={isRequired} />
      {children}
      <FieldError error={error} />
    </div>
  );
}

/** A text box of the lead form; `prefix` shows grey text such as the country code. */
export function FormInput({
  label,
  isRequired,
  error,
  prefix,
  className,
  ...props
}: FormInputProps) {
  return (
    <label className={cn('flex flex-col gap-1', className)}>
      <Label label={label} isRequired={isRequired} />
      <span
        className={cn(
          BOX,
          'flex items-center focus-within:border-primary',
          error ? 'border-danger' : 'border-line',
          props.readOnly && 'bg-slate-50',
        )}
      >
        {prefix && (
          <span className="shrink-0 border-r border-line pr-2.5 pl-3 text-muted">{prefix}</span>
        )}
        <input
          aria-invalid={error !== undefined}
          className="h-full min-w-0 flex-1 rounded-lg bg-transparent px-3 outline-none placeholder:text-muted"
          {...props}
        />
      </span>
      <FieldError error={error} />
    </label>
  );
}

/** A dropdown of the lead form; `icon` sits inside the box before the value. */
export function FormSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  isRequired,
  placeholder,
  icon,
}: FormSelectProps<T>) {
  return (
    <FormField label={label} isRequired={isRequired}>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute top-1/2 left-3 z-10 flex -translate-y-1/2">
            {icon}
          </span>
        )}
        <SelectBox
          label={label}
          options={options}
          value={value}
          placeholder={placeholder}
          onChange={(next) => onChange(options.find((item) => item.value === next)?.value ?? '')}
          onClear={placeholder === undefined ? undefined : () => onChange('')}
          className={cn(
            'flex w-full *:[[role=combobox]]:h-9 *:[[role=combobox]]:w-full *:[[role=combobox]]:rounded-lg *:[[role=combobox]]:border-line *:[[role=combobox]]:text-sm',
            icon ? '*:[[role=combobox]]:pl-12' : '*:[[role=combobox]]:pl-3',
          )}
        />
      </div>
    </FormField>
  );
}
