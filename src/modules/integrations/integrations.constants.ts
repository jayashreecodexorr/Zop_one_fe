import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  IntegrationGroup,
  IntegrationInfo,
  IntegrationKey,
  IntegrationStatus,
  IntegrationTab,
  SignInInfo,
  SignInKey,
} from './integrations.types';

export const INTEGRATIONS: Readonly<Record<IntegrationKey, IntegrationInfo>> = {
  partner_api: {
    name: 'ZOP DMS',
    description: 'ZOP sends leads, vehicles and deal updates through the Partner API.',
    needs: 'An API key, made on its page.',
  },
  website_forms: {
    name: 'Website forms',
    description: 'Forms on your website send leads through the Lead Intake API.',
    needs: 'The address of your website.',
  },
  meta_lead_ads: {
    name: 'Meta Ads',
    description: 'Lead forms from Facebook and Instagram ads arrive as new leads.',
    needs: 'A Facebook login that manages your dealership page.',
  },
  google_ads: {
    name: 'Google Ads',
    description: 'Lead form extensions of your Google campaigns arrive as new leads.',
    needs: 'The Google Ads account of your campaigns.',
  },
  twilio: {
    name: 'Twilio',
    description: 'Calls and text messages with customers; STOP replies are respected.',
    needs: 'The Twilio phone number of your dealership.',
  },
  whatsapp: {
    name: 'WhatsApp',
    description: 'Chat with customers on WhatsApp; first messages create leads.',
    needs: 'A Meta business account and a phone number that is not used in the WhatsApp app.',
  },
  gmail: {
    name: 'Gmail',
    description: 'Your emails with customers, linked to their profile and leads.',
    needs: 'Your own Google account: each user connects their own Gmail.',
  },
};

export const INTEGRATION_GROUPS: readonly IntegrationGroup[] = [
  {
    tab: 'lead_sources',
    title: 'Lead sources',
    keys: ['meta_lead_ads', 'website_forms', 'google_ads', 'whatsapp', 'gmail'],
  },
  { tab: 'calls', title: 'Calls & SMS', keys: ['twilio'] },
];

export const INTEGRATION_TABS: readonly SelectOption<IntegrationTab>[] = [
  { value: 'all', label: 'All' },
  ...INTEGRATION_GROUPS.map(({ tab, title }) => ({ value: tab, label: title })),
  { value: 'partners', label: 'DMS and partners' },
];

/** Providers that connect on their own sign-in page; the others take a typed account. */
export const SIGN_IN: Readonly<Record<SignInKey, SignInInfo>> = {
  meta_lead_ads: {
    signInLabel: 'Continue with Facebook',
    access: ['The pages you manage', 'The leads of their lead forms'],
    chooseTitle: 'Choose the page whose leads come in',
  },
  whatsapp: {
    signInLabel: 'Continue with Facebook',
    access: ['Your WhatsApp business accounts', 'Messages to and from the number you pick'],
    chooseTitle: 'Choose the WhatsApp number',
  },
  gmail: {
    signInLabel: 'Sign in with Google',
    access: ['Read and send your emails with customers', 'Your name and email address'],
    chooseTitle: 'Connect this Gmail',
  },
};

export const isSignIn = (key: IntegrationKey): key is SignInKey => key in SIGN_IN;

/** The query the backend adds when the provider sends the user back: ?connect=choose. */
export const BACK_FROM_SIGN_IN = 'choose';

export const INTEGRATION_STATUSES: Readonly<Record<IntegrationStatus, LabelledTone>> = {
  connected: { label: 'Connected', tone: 'success' },
  not_connected: { label: 'Not connected', tone: 'neutral' },
  error: { label: 'Needs attention', tone: 'danger' },
};

/** The link of a provider: website_forms is /integrations/website-forms. */
export const slugOf = (key: IntegrationKey): string => key.replaceAll('_', '-');

export const INTEGRATIONS_TEXT = {
  PROVIDERS: 'Integrations',
  SUBTITLE: 'Connect an account, then its data comes in while it is on.',
  TABS: 'Integration groups',
  NEEDS: 'You need',
  MORE: 'More actions',
  DISCONNECT: 'Disconnect',
  DISCONNECTED: 'disconnected.',
  DISCONNECT_NOTE:
    'No more data comes in until it is connected again. Leads and messages already in the CRM stay.',
  ACCESS: 'The CRM gets:',
  SIGN_IN_NOTE: 'You sign in on their page; the CRM never sees your password.',
  NO_OPTION: 'Nothing to connect was found on this account.',
  ON: 'On',
  OFF: 'Off',
  TURN_ON: 'Turn on',
  TURNED_ON: 'turned on.',
  TURNED_OFF: 'turned off.',
  CONNECT: 'Connect',
  RECONNECT: 'Reconnect',
  ACCOUNT: 'Account',
  ACCOUNT_HINT: 'The page, number or login to connect',
  CONNECTED: 'connected.',
  LAST_EVENT: 'Last activity',
  NONE: 'Nothing yet',
} as const;
