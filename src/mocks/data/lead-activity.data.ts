import type { LeadEvent } from '@/modules/leads';
import type { LeadChanges } from '../lead-flow.types';
import { changesOf } from './lead-flow.data';
import { LEADS } from './leads.data';
import { crmUserOf } from './users.data';

/** How much of a note or message the activity shows. */
const PREVIEW_LENGTH = 60;

export const previewOf = (text: string): string =>
  text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH - 1)}…` : text;

/** The log of the lead, with the user of the request as the author; undefined for no lead. */
export const changesFor = (
  leadId: string | null | undefined,
  request: Request,
): LeadChanges | undefined => {
  const lead = LEADS.find(({ id }) => id === leadId);
  return lead && changesOf(lead, crmUserOf(request).name);
};

/** Adds one entry to the activity of the lead, as the backend does for work done elsewhere. */
export const logLead = (
  leadId: string | null | undefined,
  request: Request,
  event: LeadEvent,
  detail: string | null = null,
): void => changesFor(leadId, request)?.event(event, detail);
