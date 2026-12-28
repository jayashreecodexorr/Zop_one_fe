import {
  AtSign,
  Hash,
  Image as ImageIcon,
  Mic,
  Paperclip,
  Send,
  Smile,
  Square,
  X,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { AttachmentDrafts } from '@/shared/components/ui/attachment-drafts';
import { IconButton } from '@/shared/components/ui/icon-button';
import { useAttachments } from '@/shared/hooks/use-attachments';
import { previewsOf } from '@/shared/utils/attachment';
import { useVoiceRecorder } from '../hooks/use-voice-recorder';
import {
  CHAT_DOCUMENT_TYPES,
  CHAT_IMAGE_TYPES,
  CHAT_TEXT,
  MAX_VOICE_SECONDS,
} from '../team-chat.constants';
import type { ChatComposerProps, ChatPopover, LinkedLead } from '../team-chat.types';
import { chatFileError, formatSeconds } from '../team-chat.utils';
import { LeadPicker } from './lead-picker';
import { MentionPicker } from './mention-picker';

const EmojiPicker = dynamic(() =>
  import('@/shared/components/ui/emoji-picker').then((file) => file.EmojiPicker),
);

const FILE_BUTTONS = [
  { icon: Paperclip, label: CHAT_TEXT.ATTACH, types: CHAT_DOCUMENT_TYPES },
  { icon: ImageIcon, label: CHAT_TEXT.IMAGE, types: CHAT_IMAGE_TYPES },
] as const;

const POPOVER_BUTTONS = [
  { key: 'emoji', icon: Smile, label: CHAT_TEXT.EMOJI },
  { key: 'mention', icon: AtSign, label: CHAT_TEXT.MENTION },
  { key: 'lead', icon: Hash, label: CHAT_TEXT.LINK_LEAD },
] as const;

/** Text, mentions, a shared lead, emoji, files and voice notes; Enter sends, Shift+Enter is a new line. */
export function ChatComposer({ channelId, onSend }: ChatComposerProps) {
  const [text, setText] = useState('');
  const [popover, setPopover] = useState<ChatPopover>();
  const [lead, setLead] = useState<LinkedLead>();
  const { drafts, add, remove, clear } = useAttachments(chatFileError);
  const recorder = useVoiceRecorder((file) => add([file]));
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const trimmed = text.trim();
  const isRecording = recorder.seconds !== null;

  const handleSend = () => {
    const args = {
      channel_id: channelId,
      text: trimmed,
      files: drafts.map(({ file }) => file),
      lead_id: lead?.lead_id ?? null,
    };
    onSend({ args, lead: lead ?? null }, previewsOf(drafts));
    setText('');
    setLead(undefined);
    clear();
  };
  const canSend = !isRecording && Boolean(trimmed || drafts.length > 0 || lead);
  const toggle = (next: ChatPopover) => setPopover(popover === next ? undefined : next);

  const chooseFiles = (types: readonly string[]) => {
    if (!fileRef.current) return;
    fileRef.current.accept = types.join(',');
    fileRef.current.click();
  };

  /** Puts text at the cursor, in place of selected text. */
  const insert = (value: string) => {
    const input = inputRef.current;
    if (!input) return;
    const end = input.value.length;
    input.setRangeText(value, input.selectionStart ?? end, input.selectionEnd ?? end, 'end');
    setText(input.value);
    input.focus();
  };

  return (
    <div
      className="border-line relative shrink-0 border-t"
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
          {popover === 'emoji' && <EmojiPicker onSelect={insert} />}
          {popover === 'mention' && (
            <MentionPicker
              onPick={(name) => {
                insert(`@${name} `);
                setPopover(undefined);
              }}
            />
          )}
          {popover === 'lead' && (
            <LeadPicker
              onPick={(picked) => {
                setLead(picked);
                setPopover(undefined);
              }}
            />
          )}
        </div>
      )}
      {lead && (
        <div className="flex items-center gap-2 px-3 pt-2 text-xs">
          <span className="bg-tint text-primary flex items-center gap-1 rounded-md px-2 py-1 font-medium">
            <Hash size={12} />
            {lead.name} · {lead.vehicle}
          </span>
          <IconButton
            icon={X}
            label={CHAT_TEXT.REMOVE_LEAD}
            iconSize={13}
            onClick={() => setLead(undefined)}
          />
        </div>
      )}
      {drafts.length > 0 && <AttachmentDrafts drafts={drafts} onRemove={remove} />}
      <form
        className="flex items-end gap-1 p-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSend) handleSend();
          else inputRef.current?.focus();
        }}
      >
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
        {isRecording ? (
          <div role="status" className="flex min-w-0 flex-1 items-center gap-2 px-2">
            <span className="bg-danger size-2.5 animate-pulse rounded-full" aria-hidden />
            <span className="text-sm font-medium">{CHAT_TEXT.RECORDING}</span>
            <span className="text-muted text-sm tabular-nums">
              {formatSeconds(recorder.seconds ?? 0)} / {formatSeconds(MAX_VOICE_SECONDS)}
            </span>
            <IconButton
              icon={X}
              label={CHAT_TEXT.CANCEL_RECORDING}
              onClick={recorder.cancel}
              className="ml-auto"
            />
            <IconButton icon={Square} label={CHAT_TEXT.STOP} onClick={recorder.stop} />
          </div>
        ) : (
          <>
            {FILE_BUTTONS.map(({ icon, label, types }) => (
              <IconButton
                key={label}
                icon={icon}
                label={label}
                onClick={() => chooseFiles(types)}
              />
            ))}
            {POPOVER_BUTTONS.map(({ key, icon, label }) => (
              <IconButton
                key={key}
                icon={icon}
                label={label}
                aria-expanded={popover === key}
                isActive={popover === key}
                onClick={() => toggle(key)}
              />
            ))}
            <textarea
              ref={inputRef}
              rows={1}
              aria-label={CHAT_TEXT.MESSAGE}
              placeholder={CHAT_TEXT.PLACEHOLDER}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing)
                  return;
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }}
              className="border-line max-h-32 min-h-10 min-w-0 flex-1 resize-none rounded-md border px-3 py-2 text-sm field-sizing-content"
            />
            <IconButton icon={Mic} label={CHAT_TEXT.RECORD} onClick={() => void recorder.start()} />
          </>
        )}
        <IconButton type="submit" icon={Send} label={CHAT_TEXT.SEND} disabled={!canSend} />
      </form>
    </div>
  );
}
