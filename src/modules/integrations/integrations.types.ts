import type { ButtonProps } from '@/shared/components/ui/ui.types';

export type IntegrationKey =
  | 'partner_api'
  | 'website_forms'
  | 'meta_lead_ads'
  | 'google_ads'
  | 'twilio'
  | 'whatsapp'
  | 'gmail';

export type IntegrationStatus = 'connected' | 'not_connected' | 'error';

/** One provider of the tenant; every provider is off until connected. partner_api has no card: its API keys are the DMS and partners tab. */
export interface Integration {
  key: IntegrationKey;
  status: IntegrationStatus;
  is_enabled: boolean;
  /** The connected account, for example a ZOP username or a phone number. */
  account: string | null;
  last_event_at: string | null;
  /** Why the connection fails, when `status` is error. */
  error: string | null;
}

export interface UpdateIntegrationArgs {
  key: IntegrationKey;
  is_enabled: boolean;
}

/** Providers that connect by signing in on their own page, not by a typed account. */
export type SignInKey = Extract<IntegrationKey, 'meta_lead_ads' | 'whatsapp' | 'gmail'>;

/**
 * Body of POST /integrations/:key/connect: a sign-in provider sends the option the user picked
 * after signing in; the others send the account they typed.
 */
export type ConnectDto = { option_id: string } | { account: string };

export type ConnectArgs = ConnectDto & { key: IntegrationKey };

/** GET /integrations/:key/connect-url: the provider's sign-in page, which comes back to the CRM. */
export interface ConnectUrl {
  url: string;
}

/** One thing to connect after signing in: a Facebook page, a WhatsApp number or a Gmail address. */
export interface ConnectOption {
  id: string;
  name: string;
  /** For example the business that owns the number. */
  detail: string;
}

/** The texts of a sign-in provider's connect dialog. */
export interface SignInInfo {
  signInLabel: string;
  /** What the provider shares with the CRM, shown before signing in. */
  access: readonly string[];
  chooseTitle: string;
}

/** start: before signing in; choose: back from the provider, picking what to connect. */
export type ConnectStep = 'start' | 'choose';

/** WhatsApp and Gmail bring leads too, so they are lead sources; their chats show in Conversations. */
export type IntegrationTab = 'all' | 'lead_sources' | 'calls' | 'partners';

export interface IntegrationInfo {
  name: string;
  description: string;
  /** What the owner needs before connecting it. */
  needs: string;
}

export interface IntegrationGroup {
  tab: Exclude<IntegrationTab, 'all' | 'partners'>;
  title: string;
  keys: readonly IntegrationKey[];
}

/** From the link /integrations/<provider>?connect=choose; the cards without a provider. */
export interface IntegrationsPageProps {
  provider: string | undefined;
  /** Set when a sign-in provider sends the user back: the dialog opens at the choice. */
  connect: string | undefined;
}

export interface IntegrationCardsProps {
  integrations: Integration[] | undefined;
}

export interface IntegrationCardProps {
  integration: Integration;
}

export interface ProviderPanelProps extends IntegrationCardProps {
  /** Opens the connect dialog at the choice, back from the provider's sign-in. */
  isBackFromSignIn: boolean;
}

export interface ConnectButtonProps extends ProviderPanelProps {
  size?: ButtonProps['size'];
}

export interface IntegrationSwitchProps extends IntegrationCardProps {
  /** Shows On or Off next to the switch. */
  hasLabel?: boolean;
}

export interface ProviderIconProps {
  provider: IntegrationKey;
}

export interface ConnectDialogProps extends IntegrationCardProps {
  onClose: () => void;
}

export interface SignInDialogProps {
  provider: SignInKey;
  step: ConnectStep;
  onClose: () => void;
}
