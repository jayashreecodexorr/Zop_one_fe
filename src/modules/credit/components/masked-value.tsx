import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { IconButton } from '@/shared/components/ui/icon-button';
import { notify } from '@/shared/utils/notify';
import { useRevealSensitiveMutation } from '../credit.api';
import { CREDIT_TEXT, SENSITIVE_PERMISSION } from '../credit.constants';
import type { MaskedValueProps } from './credit-props.types';
import { textOrDash } from '@/shared/utils/display-value';

/** Masked by default; the eye asks the backend for the full value, only with the permission. */
export function MaskedValue({ leadId, applicantId, field, masked }: MaskedValueProps) {
  const canReveal = useCan(SENSITIVE_PERMISSION);
  const [shown, setShown] = useState<string>();
  const [reveal, { isLoading }] = useRevealSensitiveMutation();

  const toggle = () => {
    if (shown) return setShown(undefined);
    void reveal({ lead_id: leadId, applicant_id: applicantId, field }).then(({ data, error }) =>
      data ? setShown(data.value) : notify.error(error?.message),
    );
  };

  return (
    <span className="flex items-center gap-1">
      <span className="truncate tabular-nums">{shown ?? textOrDash(masked)}</span>
      {masked && canReveal && (
        <IconButton
          icon={shown ? EyeOff : Eye}
          label={shown ? CREDIT_TEXT.HIDE : CREDIT_TEXT.SHOW}
          iconSize={14}
          disabled={isLoading}
          onClick={toggle}
          className="size-5!"
        />
      )}
    </span>
  );
}
