import { useState } from 'react';
import { CheckboxList } from '@/shared/components/ui/checkbox-list';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useCreateChannelMutation, useGetChatPeopleQuery } from '../team-chat.api';
import { CHAT_TEXT } from '../team-chat.constants';
import type { CreateChannelDto, NewChannelDialogProps } from '../team-chat.types';

/** A channel for a group of the team; the user is its owner. */
export function NewChannelDialog({ onCreated, onClose }: NewChannelDialogProps) {
  const { data: people = [] } = useGetChatPeopleQuery();
  const [values, setValues] = useState<CreateChannelDto>({
    name: '',
    description: '',
    member_ids: [],
  });
  const [isChecked, setIsChecked] = useState(false);
  const [create, { isLoading, error }] = useCreateChannelMutation();
  const name = values.name.trim();

  return (
    <FormDialog
      title={CHAT_TEXT.NEW_CHANNEL}
      submitLabel={CHAT_TEXT.CREATE}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!name) return;
        void create({ ...values, name, description: values.description.trim() }).then(
          ({ data }) => {
            if (!data) return;
            notify.success(CHAT_TEXT.CREATED);
            onCreated(data.id);
            onClose();
          },
        );
      }}
      onClose={onClose}
    >
      <TextField
        label={CHAT_TEXT.CHANNEL_NAME}
        isRequired
        placeholder={CHAT_TEXT.CHANNEL_PLACEHOLDER}
        value={values.name}
        error={isChecked && !name ? CHAT_TEXT.NAME_REQUIRED : undefined}
        onChange={({ target }) => setValues({ ...values, name: target.value })}
      />
      <TextField
        label={CHAT_TEXT.DESCRIPTION}
        value={values.description}
        onChange={({ target }) => setValues({ ...values, description: target.value })}
      />
      <CheckboxList
        label={CHAT_TEXT.MEMBERS}
        options={people.map(({ user }) => ({ value: user.id, label: user.name }))}
        values={values.member_ids}
        onChange={(memberIds) => setValues({ ...values, member_ids: memberIds })}
      />
    </FormDialog>
  );
}
