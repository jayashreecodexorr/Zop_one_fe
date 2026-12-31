import { coverOf, vehicleName, type Vehicle } from '@/modules/inventory';
import { CHANNEL_LABELS } from '@/shared/constants/channels.constants';
import type { MessageChannel } from '@/shared/types/common.types';
import { formatDay } from '@/shared/utils/format-date';
import {
  ATTACHMENT_TEXT,
  DOCUMENT_CHANNELS,
  DOCUMENT_TYPES,
  IMAGE_TYPES,
  MAX_FILE_SIZE,
  MAX_FILES,
} from './attachments.constants';
import type { MessageVehicle, TimelineDay, TimelineEvent } from './conversations.types';

/** Events come oldest first, so the events of one day are next to each other. */
export const groupByDay = (events: TimelineEvent[]): TimelineDay[] => {
  const days: TimelineDay[] = [];
  for (const event of events) {
    const heading = formatDay(event.at);
    const lastDay = days.at(-1);
    if (lastDay?.heading === heading) lastDay.events.push(event);
    else days.push({ heading, events: [event] });
  }
  return days;
};

const searchText = (event: TimelineEvent): string => {
  switch (event.type) {
    case 'system':
      return `${event.title} ${event.description}`;
    case 'message':
      return [
        event.author,
        event.subject,
        event.text,
        ...event.attachments.map(({ name }) => name),
      ].join(' ');
    case 'note':
      return `${event.author} ${event.text}`;
    case 'call':
      return `${event.agent} ${event.outcome}`;
    case 'appointment':
      return `${event.purpose} ${event.booked_by}`;
  }
};

export const matchesSearch = (event: TimelineEvent, search: string): boolean =>
  searchText(event).toLowerCase().includes(search.trim().toLowerCase());

/** Why these files cannot be sent on the channel; undefined when they can. */
export const attachmentError = (files: File[], channel: MessageChannel): string | undefined => {
  if (files.length > MAX_FILES) return ATTACHMENT_TEXT.TOO_MANY;
  for (const { name, type, size } of files) {
    const isImage = IMAGE_TYPES.includes(type);
    if (!isImage && !DOCUMENT_TYPES.includes(type)) return `${name} ${ATTACHMENT_TEXT.WRONG_TYPE}`;
    if (size > MAX_FILE_SIZE) return `${name} ${ATTACHMENT_TEXT.TOO_BIG}`;
    if (!isImage && !DOCUMENT_CHANNELS.includes(channel)) {
      return `${ATTACHMENT_TEXT.IMAGES_ONLY} ${CHANNEL_LABELS[channel]}.`;
    }
  }
  return undefined;
};

export const firstNameOf = (name: string): string => name.split(' ')[0] ?? name;

/** What a message carries of a vehicle in the inventory. */
export const messageVehicleOf = (vehicle: Vehicle): MessageVehicle => ({
  id: vehicle.id,
  name: vehicleName(vehicle),
  price: vehicle.advertised_price,
  image_url: coverOf(vehicle) ?? null,
});
