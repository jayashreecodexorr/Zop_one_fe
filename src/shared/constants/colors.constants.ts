import type { Channel, Tone } from '../types/common.types';

/** Color values live in the theme in src/app/globals.css; these are the classes that use them. */
export const TONE_CLASSES: Readonly<Record<Tone, string>> = {
  success: 'bg-success-soft text-success',
  info: 'bg-info-soft text-info',
  primary: 'bg-tint text-primary',
  neutral: 'bg-slate-100 text-slate-600',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
};

export const CHANNEL_CLASSES: Readonly<Record<Channel, string>> = {
  sms: 'text-slate-700',
  call: 'text-slate-700',
  email: 'text-slate-700',
  whatsapp: 'text-slate-700',
  instagram: 'text-ink',
  facebook: 'rounded-full bg-ink text-white',
};
