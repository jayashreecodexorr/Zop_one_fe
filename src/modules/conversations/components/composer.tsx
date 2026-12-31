import { Image as ImageIcon, LayoutTemplate, Paperclip, Send, Smile } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { useGetMeQuery } from '@/modules/auth';
import { TEXTAREA_MAX } from '@/shared/constants/validation.constants';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Select } from '@/shared/components/ui/select';
import { MESSAGE_CHANNEL_OPTIONS } from '@/shared/constants/channels.constants';
import type { MessageChannel, SelectOption } from '@/shared/types/common.types';
import { notify } from '@/shared/utils/notify';
import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import { Tabs } from '@/shared/components/ui/tabs';
import { DOCUMENT_TYPES, IMAGE_TYPES } from '../attachments.constants';
import { CONVERSATION_TEXT, SUBJECT_MAX } from '../conversations.constants';
import { attachmentError, firstNameOf } from '../conversations.utils';
import { AttachmentDrafts } from '@/shared/components/ui/attachment-drafts';
import { useAttachments } from '@/shared/hooks/use-attachments';
import { previewsOf } from '@/shared/utils/attachment';
import type { ComposerPopover, MessageVehicle, SendAs } from '../conversations.types';
import type { ComposerProps } from './conversations-props.types';
import { TemplatePicker } from './template-picker';
import { VehicleStrip } from './vehicle-strip';

const EmojiPicker = dynamic(() =>
  import('@/shared/components/ui/emoji-picker').then((file) => file.EmojiPicker),
);

const FILE_BUTTONS = [
  { icon: Paperclip, label: CONVERSATION_TEXT.ATTACH, types: DOCUMENT_TYPES },
  { icon: ImageIcon, label: CONVERSATION_TEXT.IMAGE, types: IMAGE_TYPES },
] as const;

const CHANNEL_TABS = MESSAGE_CHANNEL_OPTIONS.map(({ value, label }) => ({
  value,
  label,
  icon: <ChannelIcon channel={value} size={14} />,
}));

/** The channel to send on, the vehicles that go with the message, and the message itself. */
export function Composer({ conversationId, customerName, leadId, filters, onSend }: ComposerProps) {
  const [channel, setChannel] = useState<MessageChannel>('sms');
  const [subject, setSubject] = useState('');
  const [text, setText] = useState('');
  const [vehicles, setVehicles] = useState<MessageVehicle[]>([]);
  const [popover, setPopover] = useState<ComposerPopover>();
  const [sendAs, setSendAs] = useState<SendAs>('me');
  const { drafts, add, remove, clear } = useAttachments((files) => attachmentError(files, channel));
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { data: me } = useGetMeQuery();
  const trimmed = text.trim();
  const firstName = firstNameOf(customerName);
  const label = `${CONVERSATION_TEXT.MESSAGE} ${firstName}...`;
  const senders: SelectOption<SendAs>[] = [
    { value: 'me', label: me?.name ?? '' },
    { value: 'dealership', label: me?.tenant?.name ?? '' },
  ];
  const isEmpty = !trimmed && drafts.length === 0 && vehicles.length === 0;
  const toggleVehicle = (vehicle: MessageVehicle) =>
    setVehicles((list) =>
      list.some(({ id }) => id === vehicle.id)
        ? list.filter(({ id }) => id !== vehicle.id)
        : [...list, vehicle],
    );
  const toggle = (next: ComposerPopover) => setPopover(popover === next ? undefined : next);

  const handleSend = () => {
    const files = drafts.map(({ file }) => file);
    // The channel can change after the files were chosen
    const fileError = attachmentError(files, channel);
    if (fileError) {
      notify.warning(fileError);
      return;
    }
    onSend(
      {
        conversation_id: conversationId,
        channel,
        subject: subject.trim(),
        text: trimmed,
        vehicles,
        files,
        send_as: sendAs,
      },
      previewsOf(drafts),
    );
    setSubject('');
    setText('');
    setVehicles([]);
    clear();
  };

  const chooseFiles = (types: readonly string[]) => {
    if (!fileRef.current) return;
    fileRef.current.accept = types.join(',');
    fileRef.current.click();
  };

  /** Puts the emoji at the cursor, in place of selected text. */
  const insertEmoji = (emoji: string) => {
    const input = inputRef.current;
    if (!input) return;
    const end = input.value.length;
    input.setRangeText(emoji, input.selectionStart ?? end, input.selectionEnd ?? end, 'end');
    setText(input.value);
  };

  /** A template replaces an empty message and is added after a written one. */
  const applyTemplate = (filled: string) => {
    setText(trimmed ? `${trimmed} ${filled}` : filled);
    setPopover(undefined);
    inputRef.current?.focus();
  };

  return (
    <div
      className="border-line focus-within:border-primary relative shrink-0 border-t"
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget)) setPopover(undefined);
      }}
      onKeyDown={({ key }) => {
        if (key === 'Escape') setPopover(undefined);
      }}
    >
      {/* Outside the form, so Enter in its search does not send the message */}
      {popover && (
        <div tabIndex={-1} className="absolute bottom-full left-2 z-10 mb-2 shadow-lg">
          {popover === 'emoji' ? (
            <EmojiPicker onSelect={insertEmoji} />
          ) : (
            <TemplatePicker
              firstName={firstName}
              agentName={me?.name ?? ''}
              onSelect={applyTemplate}
            />
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 px-2 pt-1">
        <div className="min-w-0 flex-1">
          <Tabs
            label={CONVERSATION_TEXT.CHANNEL}
            items={CHANNEL_TABS}
            value={channel}
            onChange={setChannel}
            variant="chips"
          />
        </div>
        <span className="flex shrink-0 items-center gap-1 text-xs font-medium">
          {CONVERSATION_TEXT.SEND_AS}
          <Select
            label={CONVERSATION_TEXT.SEND_AS}
            options={senders}
            value={sendAs}
            onChange={setSendAs}
            isPlain
          />
        </span>
        {filters}
      </div>
      <VehicleStrip leadId={leadId} selected={vehicles} onToggle={toggleVehicle} />
      {drafts.length > 0 && <AttachmentDrafts drafts={drafts} onRemove={remove} />}
      <form
        className="flex flex-col gap-0.5 px-2 py-1"
        onSubmit={(event) => {
          event.preventDefault();
          if (isEmpty) inputRef.current?.focus();
          else handleSend();
        }}
      >
        {channel === 'email' && (
          <input
            aria-label={CONVERSATION_TEXT.SUBJECT}
            placeholder={CONVERSATION_TEXT.SUBJECT}
            value={subject}
            maxLength={SUBJECT_MAX}
            onChange={({ target }) => setSubject(target.value)}
            className="placeholder:text-muted border-line h-7 w-full border-b bg-transparent px-1 outline-none"
          />
        )}
        <input
          ref={inputRef}
          aria-label={label}
          placeholder={label}
          value={text}
          maxLength={TEXTAREA_MAX}
          onChange={(event) => setText(event.target.value)}
          className="placeholder:text-muted h-7 w-full bg-transparent px-1 outline-none"
        />
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          onChange={({ target }) => {
            add([...(target.files ?? [])]);
            // The same file can be chosen again after it was removed
            target.value = '';
          }}
        />
        <div className="flex items-center">
          {FILE_BUTTONS.map(({ icon, label, types }) => (
            <IconButton key={label} icon={icon} label={label} onClick={() => chooseFiles(types)} />
          ))}
          <IconButton
            icon={LayoutTemplate}
            label={CONVERSATION_TEXT.TEMPLATE}
            aria-expanded={popover === 'template'}
            isActive={popover === 'template'}
            onClick={() => toggle('template')}
          />
          <IconButton
            icon={Smile}
            label={CONVERSATION_TEXT.EMOJI}
            aria-expanded={popover === 'emoji'}
            isActive={popover === 'emoji'}
            onClick={() => toggle('emoji')}
          />
          <Button type="submit" size="sm" className="ml-auto">
            <Send size={14} />
            {CONVERSATION_TEXT.SEND}
          </Button>
        </div>
      </form>
    </div>
  );
}
