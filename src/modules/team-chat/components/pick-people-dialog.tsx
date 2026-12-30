import { useState } from 'react';
import { CheckboxList } from '@/shared/components/ui/checkbox-list';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { CHAT_TEXT } from '../team-chat.constants';
import type { PickPeopleDialogProps } from '../team-chat.types';

/** One person for a direct chat, or several to add to a channel. */
export function PickPeopleDialog({
  title,
  submitLabel,
  people,
  isMulti,
  isLoading,
  error,
  onSubmit,
  onClose,
}: PickPeopleDialogProps) {
  const [userIds, setUserIds] = useState<string[]>([]);
  const options = people.map(({ user, is_online: isOnline }) => ({
    value: user.id,
    label: `${user.name}${isOnline ? ` · ${CHAT_TEXT.ONLINE}` : ''}`,
  }));

  return (
    <FormDialog
      title={title}
      submitLabel={submitLabel}
      error={error}
      isBusy={isLoading}
      isDisabled={userIds.length === 0}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(userIds);
      }}
      onClose={onClose}
    >
      {people.length === 0 && <p className="text-muted text-xs">{CHAT_TEXT.NOBODY_LEFT}</p>}
      {people.length > 0 &&
        (isMulti ? (
          <CheckboxList
            label={CHAT_TEXT.MEMBERS}
            options={options}
            values={userIds}
            onChange={setUserIds}
          />
        ) : (
          <SelectField
            label={CHAT_TEXT.CHOOSE_PERSON}
            placeholder={CHAT_TEXT.CHOOSE_PERSON}
            options={options}
            value={userIds[0] ?? ''}
            onChange={(userId) => setUserIds([userId])}
          />
        ))}
    </FormDialog>
  );
}
