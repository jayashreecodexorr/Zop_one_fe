import type { Channel, MessageChannel, SelectOption } from '../types/common.types';

export const CHANNEL_LABELS: Readonly<Record<Channel, string>> = {
  sms: 'SMS',
  call: 'Call',
  email: 'Email',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  facebook: 'Facebook',
};

/** Channels a text message can be sent on. */
export const MESSAGE_CHANNEL_OPTIONS: readonly SelectOption<MessageChannel>[] = [
  { value: 'sms', label: CHANNEL_LABELS.sms },
  { value: 'email', label: CHANNEL_LABELS.email },
  { value: 'whatsapp', label: CHANNEL_LABELS.whatsapp },
  { value: 'instagram', label: CHANNEL_LABELS.instagram },
  { value: 'facebook', label: CHANNEL_LABELS.facebook },
];

export const CHANNEL_OPTIONS: readonly SelectOption<Channel>[] = [
  { value: 'sms', label: CHANNEL_LABELS.sms },
  { value: 'call', label: 'Calls' },
  { value: 'email', label: CHANNEL_LABELS.email },
  { value: 'whatsapp', label: CHANNEL_LABELS.whatsapp },
  { value: 'instagram', label: CHANNEL_LABELS.instagram },
  { value: 'facebook', label: CHANNEL_LABELS.facebook },
];
