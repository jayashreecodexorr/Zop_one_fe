import { Skeleton } from '@/shared/components/ui/skeleton';
import { useGetMessageTemplatesQuery } from '../conversations.api';
import { CONVERSATION_TEXT } from '../conversations.constants';
import type { TemplatePickerProps } from './conversations-props.types';

/** Saved messages; the chosen one comes back with the customer's and the user's names in it. */
export function TemplatePicker({ firstName, agentName, onSelect }: TemplatePickerProps) {
  const { data: templates } = useGetMessageTemplatesQuery();
  const fill = (text: string) =>
    text.replaceAll('{firstName}', firstName).replaceAll('{agentName}', agentName);

  return (
    <div
      role="menu"
      aria-label={CONVERSATION_TEXT.TEMPLATES}
      className="border-line flex max-h-72 w-80 flex-col overflow-y-auto rounded-md border bg-white p-1"
    >
      <p className="text-muted px-2 py-1 text-caption font-semibold uppercase">
        {CONVERSATION_TEXT.TEMPLATES}
      </p>
      {!templates && <Skeleton className="m-1 h-16" />}
      {templates?.length === 0 && (
        <p className="text-muted px-2 py-3 text-xs">{CONVERSATION_TEXT.NO_TEMPLATES}</p>
      )}
      {templates?.map(({ id, name, text }) => (
        <button
          key={id}
          type="button"
          role="menuitem"
          onClick={() => onSelect(fill(text))}
          className="rounded-md px-2 py-1.5 text-left hover:bg-slate-50"
        >
          <span className="block text-xs font-medium">{name}</span>
          <span className="text-muted line-clamp-2 text-caption">{fill(text)}</span>
        </button>
      ))}
    </div>
  );
}
