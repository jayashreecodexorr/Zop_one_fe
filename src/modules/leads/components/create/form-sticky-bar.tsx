import { Button } from '@/shared/components/ui/button';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { busyTextOf } from '@/shared/utils/busy-text';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { FormStickyBarProps } from './lead-create.types';

const BUTTON = 'h-9.5 rounded-lg px-4 text-sm font-medium';

/** Stays at the bottom of the screen while the form scrolls. */
export function FormStickyBar({
  formId,
  cancelHref,
  isSaving,
  isEditing,
  anotherValue,
}: FormStickyBarProps) {
  const router = useAppRouter();
  const label = isEditing ? CREATE_LEAD_TEXT.SAVE_CHANGES : CREATE_LEAD_TEXT.CREATE;

  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 border-t border-line bg-white px-6 py-2.5">
      <p className="flex-1 text-xs text-muted">{CREATE_LEAD_TEXT.REQUIRED_HINT}</p>
      <Button
        variant="outline"
        disabled={isSaving}
        onClick={() => router.push(cancelHref)}
        className={BUTTON}
      >
        {CREATE_LEAD_TEXT.CANCEL}
      </Button>
      {!isEditing && (
        <Button
          type="submit"
          form={formId}
          variant="outline"
          disabled={isSaving}
          value={anotherValue}
          className={BUTTON}
        >
          {CREATE_LEAD_TEXT.SAVE_AND_NEW}
        </Button>
      )}
      <Button type="submit" form={formId} disabled={isSaving} className={BUTTON}>
        {isSaving ? busyTextOf(label) : label}
      </Button>
    </div>
  );
}
