import { Copy } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { notify } from '@/shared/utils/notify';
import { PARTNER_TEXT } from '../partner-api.constants';
import type { CopyButtonProps } from '../partner-api.types';

export function CopyButton({ text, label, children = PARTNER_TEXT.COPY }: CopyButtonProps) {
  return (
    <Button
      size="sm"
      variant="outline"
      aria-label={`${PARTNER_TEXT.COPY} ${label}`}
      onClick={() =>
        void navigator.clipboard.writeText(text).then(() => notify.success(PARTNER_TEXT.COPIED))
      }
    >
      <Copy size={14} />
      {children}
    </Button>
  );
}
