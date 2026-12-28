import type { ContactChannel } from '../types/common.types';

/** Links that open the phone, message, WhatsApp or mail app. */
export const contactLinks = (
  phone: string,
  email: string,
): Readonly<Record<ContactChannel, string>> => {
  const digits = phone.replace(/\D/g, '');
  return {
    call: `tel:+${digits}`,
    sms: `sms:+${digits}`,
    whatsapp: `https://wa.me/${digits}`,
    email: `mailto:${email}`,
  };
};
