import { http } from 'msw';
import type {
  Appraisal,
  AppraisalNoteDto,
  CreateAppraisalDto,
  OfferDto,
  PhotoView,
  UpdateAppraisalDto,
} from '@/modules/appraisals';
import { localDateTime } from '@/shared/utils/format-date';
import { APPRAISALS, blankAppraisal, withAppraisalTotals } from '../data/appraisals.data';
import { can, leadsInView } from '../data/scope.data';
import { crmUserOf, USERS } from '../data/users.data';
import { apiUrl, created, failure, notFound, success, TODAY_DATE } from '../mock-utils';
import type { IdParams } from '../mocks.types';
import type { DocumentParams } from '../static.types';

const APPRAISAL_URL = apiUrl('/appraisals/:id');
const NOTE_MAX_LENGTH = 1000;
const REFERENCE_BASE = 1042;
const VIEWS: readonly PhotoView[] = [
  'front',
  'driver_side',
  'passenger_side',
  'back',
  'dash',
  'interior',
  'damage',
];

/** The appraisal of a lead the user can see and change; a Response otherwise. */
const found = (request: Request, id: string) => {
  const appraisal = APPRAISALS.find((item) => item.id === id);
  if (!appraisal || !leadsInView(request).some(({ id: leadId }) => leadId === appraisal.lead_id))
    return notFound();
  return can(request, 'leads.update') ? appraisal : failure('FORBIDDEN');
};

const nameOf = (id: string | null | undefined): string | undefined =>
  Object.values(USERS).find((user) => user.id === id)?.name;

const save = (appraisal: Appraisal, message: string) => {
  const saved = withAppraisalTotals(appraisal);
  APPRAISALS.splice(
    APPRAISALS.findIndex(({ id }) => id === saved.id),
    1,
    saved,
  );
  return success(saved, message);
};

const fileOf = async (request: Request) => {
  const file = (await request.formData()).get('file');
  return file instanceof File ? file : null;
};

export const appraisalsHandlers = [
  http.get<IdParams>(apiUrl('/leads/:id/appraisals'), ({ params, request }) => {
    if (!leadsInView(request).some(({ id }) => id === params.id)) return notFound();
    return success(APPRAISALS.filter(({ lead_id: leadId }) => leadId === params.id));
  }),
  http.post<IdParams, CreateAppraisalDto>(
    apiUrl('/leads/:id/appraisals'),
    async ({ params, request }) => {
      if (!leadsInView(request).some(({ id }) => id === params.id)) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      const user = crmUserOf(request);
      const body = await request.json();
      const appraisal = {
        ...blankAppraisal(params.id, `AP-${REFERENCE_BASE + APPRAISALS.length}`),
        appraiser_id: user.id,
        ...body,
        appraiser_name: nameOf(body.appraiser_id) ?? user.name,
      };
      APPRAISALS.push(appraisal);
      return created(appraisal, 'Appraisal created');
    },
  ),
  http.patch<IdParams, UpdateAppraisalDto>(APPRAISAL_URL, async ({ params, request }) => {
    const appraisal = found(request, params.id);
    if (appraisal instanceof Response) return appraisal;
    const body = await request.json();
    const hasAccepted = appraisal.offers.some(({ response }) => response === 'accepted');
    if (body.status_code === 'accepted' && !hasAccepted) {
      return failure('VALIDATION_FAILED', 'Add the accepted offer first');
    }
    const { liens, ...fields } = body;
    const next = {
      ...appraisal,
      ...fields,
      appraiser_name: nameOf(fields.appraiser_id) ?? appraisal.appraiser_name,
    };
    if (liens) {
      next.liens = liens.map((lien) => ({
        ...lien,
        id: lien.id ?? crypto.randomUUID(),
        is_payoff_expired: Boolean(lien.payoff_valid_until && lien.payoff_valid_until < TODAY_DATE),
      }));
    }
    return save(next, 'Saved');
  }),
  http.post<IdParams, OfferDto>(`${APPRAISAL_URL}/offers`, async ({ params, request }) => {
    const appraisal = found(request, params.id);
    if (appraisal instanceof Response) return appraisal;
    const body = await request.json();
    if (!(body.amount > 0)) return failure('VALIDATION_FAILED', 'Enter the amount');
    const isAccepted = body.response === 'accepted';
    const offer = {
      ...body,
      id: crypto.randomUUID(),
      comments: null,
      offered_by: crmUserOf(request).name,
      offered_at: localDateTime(new Date()),
    };
    const offers = appraisal.offers.map((item) =>
      isAccepted && item.response === 'accepted'
        ? { ...item, response: 'declined' as const }
        : item,
    );
    return save(
      {
        ...appraisal,
        offers: [...offers, offer],
        status_code: isAccepted ? 'accepted' : 'offer_given',
      },
      'Offer saved',
    );
  }),
  http.post<IdParams>(`${APPRAISAL_URL}/photos`, async ({ params, request }) => {
    const appraisal = found(request, params.id);
    if (appraisal instanceof Response) return appraisal;
    const file = await fileOf(request);
    if (!file) return failure('VALIDATION_FAILED', 'Choose a photo');
    const code = new URL(request.url).searchParams.get('view_code');
    const items = appraisal.photo_items;
    const photo = {
      id: crypto.randomUUID(),
      view_code: VIEWS.find((view) => view === code) ?? 'front',
      position: items.length,
      url: URL.createObjectURL(file),
    };
    return save(
      {
        ...appraisal,
        photos: [...appraisal.photos, photo.url],
        photo_items: [...items, photo],
      },
      'Photo added',
    );
  }),
  http.post<IdParams>(`${APPRAISAL_URL}/documents`, async ({ params, request }) => {
    const appraisal = found(request, params.id);
    if (appraisal instanceof Response) return appraisal;
    const file = await fileOf(request);
    if (!file) return failure('VALIDATION_FAILED', 'Choose a file');
    const query = new URL(request.url).searchParams;
    const previousId = query.get('previous_file_id');
    const document = {
      id: crypto.randomUUID(),
      previous_file_id: appraisal.documents.find(({ id }) => id === previousId)?.id ?? null,
      category: query.get('category') ?? 'other',
      name: file.name,
      size: file.size,
      uploaded_by: crmUserOf(request).name,
      uploaded_at: localDateTime(new Date()),
      url: URL.createObjectURL(file),
    };
    return save(
      {
        ...appraisal,
        documents: [...appraisal.documents, document],
        ...(document.category === 'inspection_report' && { inspection_url: document.url }),
      },
      'Uploaded',
    );
  }),
  http.delete<DocumentParams>(`${APPRAISAL_URL}/documents/:document_id`, ({ params, request }) => {
    const appraisal = found(request, params.id);
    if (appraisal instanceof Response) return appraisal;
    if (!appraisal.documents.some(({ id }) => id === params.document_id)) return notFound();
    const documents = appraisal.documents.filter(({ id }) => id !== params.document_id);
    return save({ ...appraisal, documents }, 'Document removed');
  }),
  http.post<IdParams, AppraisalNoteDto>(`${APPRAISAL_URL}/notes`, async ({ params, request }) => {
    const appraisal = found(request, params.id);
    if (appraisal instanceof Response) return appraisal;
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
    return save({ ...appraisal, notes: [note, ...appraisal.notes] }, 'Note added');
  }),
];
