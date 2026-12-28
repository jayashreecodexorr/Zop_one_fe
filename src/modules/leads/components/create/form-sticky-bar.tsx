import { Button, ButtonLink } from '@/shared/components/ui/button';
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
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 border-t border-gray-200 bg-white px-6 py-2.5">
      <p className="flex-1 text-[12.5px] text-gray-500">{CREATE_LEAD_TEXT.REQUIRED_HINT}</p>
      <ButtonLink href={cancelHref} variant="outline" className={BUTTON}>
        {CREATE_LEAD_TEXT.CANCEL}
      </ButtonLink>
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
        {isEditing ? CREATE_LEAD_TEXT.SAVE_CHANGES : CREATE_LEAD_TEXT.CREATE}
      </Button>
    </div>
  );
}
