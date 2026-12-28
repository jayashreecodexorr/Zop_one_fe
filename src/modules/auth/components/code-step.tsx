import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Form } from '@/shared/components/ui/form';
import { otp as otpRule } from '@/shared/utils/validation';
import { AUTH_TEXT } from '../auth.constants';
import type { CodeStepProps } from '../auth.types';
import { formatSeconds } from '../auth.utils';
import { useSecondsLeft } from '../hooks/use-seconds-left';
import { DemoCodeHint } from './demo-code-hint';
import { OtpBoxes } from './otp-boxes';

/** The emailed code with its 10-minute timer. Give it a new `key` with every new code. */
export function CodeStep(props: CodeStepProps) {
  const { expiresAt, submitLabel, error, isBusy, isResending, onVerify, onResend } = props;
  const [code, setCode] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const secondsLeft = useSecondsLeft(expiresAt);
  const isExpired = secondsLeft === 0;

  return (
    <>
      <Form
        submitLabel={submitLabel}
        error={error}
        isDisabled={isBusy || isExpired}
        onSubmit={(event) => {
          event.preventDefault();
          setIsChecked(true);
          if (!otpRule(code)) onVerify(code);
        }}
      >
        <OtpBoxes
          value={code}
          onChange={setCode}
          error={isChecked ? otpRule(code) : undefined}
          isDisabled={isBusy}
        />
        <p className={isExpired ? 'text-danger text-xs' : 'text-muted text-xs'}>
          {isExpired
            ? AUTH_TEXT.CODE_EXPIRED
            : `${AUTH_TEXT.CODE_EXPIRES} ${formatSeconds(secondsLeft)}`}
        </p>
        <DemoCodeHint />
      </Form>
      <Button variant="ghost" className="mt-3 w-full" disabled={isResending} onClick={onResend}>
        {AUTH_TEXT.RESEND_CODE}
      </Button>
    </>
  );
}
