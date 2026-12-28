import { TONE_CLASSES } from '../../constants/colors.constants';
import { cn } from '../../utils/cn';
import { Select } from './select';
import type { ToneSelectProps } from './record-panel.types';

/** A status that is changed in place, shown in the colour of its value. */
export function ToneSelect<T extends string>({
  tone,
  isBusy = false,
  ...props
}: ToneSelectProps<T>) {
  return (
    <span
      className={cn(
        'rounded-md px-1.5 py-0.5 font-medium',
        TONE_CLASSES[tone],
        isBusy && 'opacity-60',
      )}
    >
      <Select {...props} isPlain />
    </span>
  );
}
