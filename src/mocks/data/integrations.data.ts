import type { ConnectOption, Integration } from '@/modules/integrations';

const notConnected = (key: Integration['key']): Integration => ({
  key,
  status: 'not_connected',
  is_enabled: false,
  account: null,
  last_event_at: null,
  error: null,
});

/** Only the DMS is connected: every other provider waits for its Connect. */
export const INTEGRATIONS: Integration[] = [
  { ...notConnected('partner_api'), status: 'connected', is_enabled: true, account: 'Partner API' },
  notConnected('website_forms'),
  notConnected('meta_lead_ads'),
  notConnected('google_ads'),
  notConnected('twilio'),
  notConnected('whatsapp'),
  notConnected('gmail'),
];

/** What the demo's Facebook login manages; Gmail offers the signed-in user's own address. */
export const CONNECT_OPTIONS: Readonly<Record<'meta_lead_ads' | 'whatsapp', ConnectOption[]>> = {
  meta_lead_ads: [
    { id: 'page_brampton', name: 'Cardora Brampton', detail: 'Facebook page, 3 lead forms' },
    { id: 'page_mississauga', name: 'Cardora Mississauga', detail: 'Facebook page, 1 lead form' },
  ],
  whatsapp: [
    { id: 'wa_0100', name: '+1 (905) 555-0100', detail: 'Cardora Group business account' },
    { id: 'wa_0177', name: '+1 (905) 555-0177', detail: 'Cardora Group business account' },
  ],
};
