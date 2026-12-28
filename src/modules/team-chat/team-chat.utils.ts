import { isAudioType } from '@/shared/utils/attachment';
import { addDays, formatDay, localDateTime, todayKey } from '@/shared/utils/format-date';
import {
  CHAT_DOCUMENT_TYPES,
  CHAT_IMAGE_TYPES,
  CHAT_TEXT,
  MAX_CHAT_FILE_SIZE,
  MAX_CHAT_FILES,
} from './team-chat.constants';
import type { ChatMessage, MessageDay } from './team-chat.types';

/** Why these files cannot be sent in Team Chat; undefined when they can. */
export const chatFileError = (files: File[]): string | undefined => {
  if (files.length > MAX_CHAT_FILES) return CHAT_TEXT.TOO_MANY;
  for (const { name, type, size } of files) {
    const isAllowed =
      CHAT_IMAGE_TYPES.includes(type) || CHAT_DOCUMENT_TYPES.includes(type) || isAudioType(type);
    if (!isAllowed) return `${name} ${CHAT_TEXT.WRONG_TYPE}`;
    if (size > MAX_CHAT_FILE_SIZE) return `${name} ${CHAT_TEXT.TOO_BIG}`;
  }
  return undefined;
};

/** "1:05" for 65 seconds. */
export const formatSeconds = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** "Today", "Yesterday" or the date, for the divider above a day of messages. */
const dayLabel = (iso: string, today = todayKey()): string => {
  const day = localDateTime(new Date(iso)).slice(0, 10);
  if (day === today) return CHAT_TEXT.TODAY;
  if (day === addDays(today, -1)) return CHAT_TEXT.YESTERDAY;
  return formatDay(iso);
};

/** Messages in days, oldest first, each day under its label. */
export const groupMessagesByDay = (messages: ChatMessage[]): MessageDay[] =>
  messages.reduce<MessageDay[]>((days, message) => {
    const label = dayLabel(message.sent_at);
    const last = days.at(-1);
    if (last?.label === label) last.messages.push(message);
    else days.push({ label, messages: [message] });
    return days;
  }, []);
