import { http } from 'msw';
import {
  DECIDED,
  type ApplicantDto,
  type CreditApplication,
  type FinanceNoteDto,
  type RevealDto,
  type SensitiveField,
  type UpdateCreditDto,
} from '@/modules/credit';
import { localDateTime } from '@/shared/utils/format-date';
import {
  blankApplicant,
  CREDIT_APPLICATIONS,
  draftOf,
  LENDERS,
  SECRETS,
  withTotals,
} from '../data/credit.data';
import { can, leadsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { ApplicantParams, DocumentParams, IdParams } from '../mocks.types';

const CREDIT_URL = apiUrl('/leads/:id/credit-application');
const NOTE_MAX_LENGTH = 1000;

/** The rules of page 12: a decision needs its lender and date, an approval its amount. */
const decisionError = (application: CreditApplication): string | undefined => {
  const { status } = application;
  if (DECIDED.includes(status) && (!application.lender_id || !application.decision_date)) {
    return 'Choose the lender and the decision date';
  }
  if (status === 'approved' && application.approved_amount === null) {
    return 'Enter the approved amount';
  }
  if (status === 'conditional' && application.conditions.length === 0) {
    return 'Choose at least one condition';
  }
  if (application.conditions.includes('down_payment') && !application.down_payment_required) {
    return 'A down payment condition needs the required amount';
  }
  return undefined;
};

/** Saves a change with its author and time and answers with the whole application. */
const save = (request: Request, application: CreditApplication, message: string) => {
  const saved = withTotals({
    ...application,
    updated_at: localDateTime(new Date()),
    updated_by: crmUserOf(request).name,
  });
  CREDIT_APPLICATIONS.set(saved.lead_id, saved);
  return success(saved, message);
};

/** The application of a lead the user can see; a Response when there is none or no right. */
const found = (request: Request, leadId: string, needsUpdate = true) => {
  if (!leadsInView(request).some(({ id }) => id === leadId)) return notFound();
  if (needsUpdate && !can(request, 'leads.update')) return failure('FORBIDDEN');
  return CREDIT_APPLICATIONS.get(leadId) ?? notFound();
};

const isSensitiveField = (value: unknown): value is SensitiveField =>
  value === 'sin' || value === 'licence_number';

export const creditHandlers = [
  http.get(apiUrl('/lenders'), () => success(LENDERS)),
  http.get<IdParams>(CREDIT_URL, ({ params, request }) => {
    if (!leadsInView(request).some(({ id }) => id === params.id)) return notFound();
    return success(CREDIT_APPLICATIONS.get(params.id) ?? null);
  }),
  http.post<IdParams>(CREDIT_URL, ({ params, request }) => {
    const lead = leadsInView(request).find(({ id }) => id === params.id);
    if (!lead) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    if (CREDIT_APPLICATIONS.has(lead.id))
      return failure('INVALID_STATE', 'This lead has an application');
    const draft = draftOf(lead, crmUserOf(request).name, localDateTime(new Date()));
    CREDIT_APPLICATIONS.set(lead.id, draft);
    return created(draft, 'Credit application started');
  }),
  http.patch<IdParams, UpdateCreditDto>(CREDIT_URL, async ({ params, request }) => {
    const application = found(request, params.id);
    if (application instanceof Response) return application;
    const body = await request.json();
    const lender = LENDERS.find(({ id }) => id === (body.lender_id ?? application.lender_id));
    const next: CreditApplication = {
      ...application,
      ...body,
      lender_name: lender?.name ?? null,
      application_date:
        application.application_date ??
        (body.status === 'received' ? localDateTime(new Date()).slice(0, 10) : null),
    };
    const error = decisionError(next);
    return error ? failure('VALIDATION_FAILED', error) : save(request, next, 'Saved');
  }),
  http.post<IdParams, ApplicantDto>(`${CREDIT_URL}/applicants`, async ({ params, request }) => {
    const application = found(request, params.id);
    if (application instanceof Response) return application;
    const { role = 'co_applicant', relationship, ...fields } = await request.json();
    if (!relationship) return failure('VALIDATION_FAILED', 'Choose the relationship');
    const applicant = { ...blankApplicant('', ''), ...fields, role, relationship };
    const next = { ...application, applicants: [...application.applicants, applicant] };
    return save(request, next, 'Co-applicant added');
  }),
  http.patch<ApplicantParams, ApplicantDto>(
    `${CREDIT_URL}/applicants/:applicant_id`,
    async ({ params, request }) => {
      const application = found(request, params.id);
      if (application instanceof Response) return application;
      const body = await request.json();
      if (!application.applicants.some(({ id }) => id === params.applicant_id)) return notFound();
      const applicants = application.applicants.map((applicant) =>
        applicant.id === params.applicant_id ? { ...applicant, ...body } : applicant,
      );
      return save(request, { ...application, applicants }, 'Saved');
    },
  ),
  http.post<ApplicantParams, RevealDto>(
    `${CREDIT_URL}/applicants/:applicant_id/reveal`,
    async ({ params, request }) => {
      const application = found(request, params.id, false);
      if (application instanceof Response) return application;
      if (!can(request, 'credit.viewSensitive')) return failure('FORBIDDEN');
      const { field } = await request.json();
      if (!isSensitiveField(field)) return failure('VALIDATION_FAILED', 'Unknown field');
      const value = SECRETS.get(params.applicant_id)?.[field];
      return value ? success({ value }) : notFound();
    },
  ),
  http.post<IdParams>(`${CREDIT_URL}/documents`, async ({ params, request }) => {
    const application = found(request, params.id);
    if (application instanceof Response) return application;
    const file = (await request.formData()).get('file');
    if (!(file instanceof File)) return failure('VALIDATION_FAILED', 'Choose a file');
    const document = {
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      uploaded_by: crmUserOf(request).name,
      uploaded_at: localDateTime(new Date()),
      url: URL.createObjectURL(file),
    };
    const next = { ...application, documents: [...application.documents, document] };
    return save(request, next, 'Document uploaded');
  }),
  http.delete<DocumentParams>(`${CREDIT_URL}/documents/:document_id`, ({ params, request }) => {
    const application = found(request, params.id);
    if (application instanceof Response) return application;
    if (!application.documents.some(({ id }) => id === params.document_id)) return notFound();
    const documents = application.documents.filter(({ id }) => id !== params.document_id);
    return save(request, { ...application, documents }, 'Document removed');
  }),
  http.post<IdParams, FinanceNoteDto>(`${CREDIT_URL}/notes`, async ({ params, request }) => {
    const application = found(request, params.id);
    if (application instanceof Response) return application;
    const text = (await request.json()).body.trim();
    if (!text || text.length > NOTE_MAX_LENGTH) {
      return failure('VALIDATION_FAILED', `Write 1 to ${NOTE_MAX_LENGTH} characters`);
    }
    const note = {
      id: crypto.randomUUID(),
      body: text,
      author: crmUserOf(request).name,
      at: localDateTime(new Date()),
    };
    return save(request, { ...application, notes: [note, ...application.notes] }, 'Note added');
  }),
];
