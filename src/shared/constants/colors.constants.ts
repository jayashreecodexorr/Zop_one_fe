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
  whatsapp: 'text-success',
  instagram: 'rounded-[28%] bg-linear-to-tr from-amber-400 via-pink-600 to-purple-600 text-white',
  facebook: 'rounded-full bg-[#1877f2] text-white',
};

export const AVATAR_CLASSES = [
  'bg-violet-100 text-violet-700',
  'bg-blue-100 text-blue-700',
  'bg-emerald-100 text-emerald-700',
  'bg-orange-100 text-orange-700',
  'bg-pink-100 text-pink-700',
  'bg-cyan-100 text-cyan-800',
  'bg-indigo-100 text-indigo-700',
  'bg-rose-100 text-rose-700',
] as const;
