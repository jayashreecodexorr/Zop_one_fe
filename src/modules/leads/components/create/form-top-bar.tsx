import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/shared/components/ui/button';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { busyTextOf } from '@/shared/utils/busy-text';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { FormTopBarProps } from './lead-create.types';

/** Stays at the top while the form scrolls. */
export function FormTopBar({
  formId,
  back,
  title,
  isSaving,
  isEditing,
  anotherValue,
}: FormTopBarProps) {
  const router = useAppRouter();

  return (
    <div className="border-line sticky top-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-white px-5 py-2.5">
      <nav aria-label={title} className="flex min-w-0 items-center gap-1.5 text-sm">
        <Link href={back.href} className="text-muted flex items-center gap-1.5 hover:underline">
          <ArrowLeft size={16} />
          {back.label}
        </Link>
        <span className="text-muted">/</span>
        <h1 className="truncate font-bold">{title}</h1>
      </nav>
      <span className="ml-auto flex gap-2">
        <Button variant="outline" disabled={isSaving} onClick={() => router.push(back.href)}>
          {CREATE_LEAD_TEXT.CANCEL}
        </Button>
        {!isEditing && (
          <Button
            type="submit"
            form={formId}
            variant="outline"
            disabled={isSaving}
            value={anotherValue}
          >
            {CREATE_LEAD_TEXT.SAVE_AND_NEW}
          </Button>
        )}
        <Button type="submit" form={formId} disabled={isSaving}>
          {isSaving
            ? busyTextOf(isEditing ? CREATE_LEAD_TEXT.SAVE : CREATE_LEAD_TEXT.TITLE)
            : CREATE_LEAD_TEXT.SAVE}
        </Button>
      </span>
    </div>
  );
}
