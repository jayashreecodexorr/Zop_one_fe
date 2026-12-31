import { http } from 'msw';
import type {
  AddedLeadOption,
  AddLeadOptionDto,
  CreateInquiryDto,
  LeadCustomer,
  LeadInquiry,
  UpdateItemArgs,
} from '@/modules/leads';
import { changesFor } from '../data/lead-activity.data';
import { ADDED_INQUIRIES, CONTACTS, inquiriesOf, itemIdOf } from '../data/lead-extras.data';
import { documentName, interestIdOf } from '../data/lead-labels.data';
import { LEAD_OPTIONS } from '../data/lead-options.data';
import { changeDealInfo, dealInfoOf } from '../data/lead-profile.data';
import { LEADS } from '../data/leads.data';
import { can, leadsInView } from '../data/scope.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

/** Lists of the lead form, inquiries, contact details and documents of the static demo. */
export const staticLeadRecordsHandlers = [
  http.get(apiUrl('/leads/options'), () => success(LEAD_OPTIONS)),
  http.post<never, AddLeadOptionDto>(apiUrl('/leads/options'), async ({ request }) => {
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const { kind, label, parent_code: parent = null } = await request.json();
    const name = label.trim();
    if (!name) return failure('VALIDATION_FAILED', 'Enter the name');
    const saved = LEAD_OPTIONS[kind].find(
      (option) =>
        option.label.toLowerCase() === name.toLowerCase() &&
        (option.parent_code ?? null) === parent,
    );
    const option = saved ?? {
      code: `${kind}-${crypto.randomUUID()}`,
      label: name,
      parent_code: parent,
    };
    if (!saved) LEAD_OPTIONS[kind].push(option);
    const answer: AddedLeadOption = { ...option, kind, is_new: !saved };
    return created(answer, 'Added');
  }),
  http.get<IdParams>(apiUrl('/leads/:id/inquiries'), ({ params, request }) => {
    const lead = leadsInView(request).find(({ id }) => id === params.id);
    return lead ? success(inquiriesOf(lead)) : notFound();
  }),
  http.post<IdParams, CreateInquiryDto>(
    apiUrl('/leads/:id/inquiries'),
    async ({ params, request }) => {
      const lead = leadsInView(request).find(({ id }) => id === params.id);
      if (!lead) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      const { vehicle_interest_id: vehicleId, ...body } = await request.json();
      const inquiry: LeadInquiry = {
        ...body,
        id: `inquiry-${crypto.randomUUID()}`,
        channel: null,
        vehicle: lead.vehicles.find((name) => interestIdOf(lead.id, name) === vehicleId) ?? null,
      };
      ADDED_INQUIRIES.set(lead.id, [inquiry, ...(ADDED_INQUIRIES.get(lead.id) ?? [])]);
      return created(inquiriesOf(lead), 'Inquiry added');
    },
  ),
  // One person can have several leads: all of them show the new details
  http.patch<IdParams, LeadCustomer>(apiUrl('/customers/:id'), async ({ params, request }) => {
    const seen = leadsInView(request);
    const first = seen.find(({ id }) => id.replace('lead', 'customer') === params.id);
    if (!first) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const body = await request.json();
    if (!body.phone && !body.mobile && !body.email) {
      return failure('VALIDATION_FAILED', 'Enter a phone number or an email');
    }
    const { email } = first;
    const saved = { ...body, row_version: body.row_version + 1 };
    for (const lead of LEADS.filter((item) => item === first || (email && item.email === email))) {
      CONTACTS.set(lead.id.replace('lead', 'customer'), saved);
      lead.name = `${body.first_name} ${body.last_name}`.trim();
      lead.phone = body.phone ?? '';
      lead.email = body.email ?? '';
    }
    return success(saved, 'Saved');
  }),
  http.patch<IdParams, UpdateItemArgs['body']>(
    apiUrl('/requested-items/:id'),
    async ({ params, request }) => {
      const lead = leadsInView(request).find(({ id }) => params.id.startsWith(`${id}-item-`));
      if (!lead) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      const body = await request.json();
      const items = dealInfoOf(lead).requested_items;
      const item = items.find(({ document_type: key }) => itemIdOf(lead.id, key) === params.id);
      if (!item) return notFound();
      changeDealInfo(lead, {
        requested_items: items.map((other) => (other === item ? { ...other, ...body } : other)),
      });
      changesFor(lead.id, request)?.event(
        'item_status',
        `${documentName(item.document_type)}: ${body.status}`,
      );
      return success(null, 'Saved');
    },
  ),
];
