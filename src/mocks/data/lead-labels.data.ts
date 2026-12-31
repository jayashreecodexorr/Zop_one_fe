import type { LeadSource, RequestedItemKey } from '@/modules/leads';

/** Names of the sources of the demo leads; real leads have the list of their dealership. */
const SOURCES: Readonly<Record<string, string>> = {
  meta_ads: 'Meta Ads',
  website: 'Website',
  google_ads: 'Google Ads',
  walk_in: 'Walk-in',
  phone_up: 'Phone',
  referral: 'Referral',
};

/** The documents of the demo leads. */
export const DOCUMENTS: Readonly<Record<string, string>> = {
  drivers_license: "Driver's license",
  insurance: 'Proof of insurance',
  proof_of_income: 'Proof of income',
  trade_payoff: 'Trade payoff',
};

export const sourceName = (source: LeadSource): string => SOURCES[source] ?? source;

export const documentName = (document: RequestedItemKey): string => DOCUMENTS[document] ?? document;

/** The id of a vehicle a demo lead wants. */
export const interestIdOf = (leadId: string, vehicle: string): string =>
  `${leadId}-vehicle-${vehicle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
