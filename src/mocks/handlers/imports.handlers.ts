import { http } from 'msw';
import { createdLogOf } from '../data/lead-log.data';
import { crmUserOf } from '../data/users.data';
import type { ImportPreview, ImportResult, ImportType, ValidateImportDto } from '@/modules/imports';
import { LEAD_SOURCES, type LeadSource } from '@/modules/leads';
import { INTEGRATIONS } from '../data/integrations.data';
import { importedVehicles, importPreviewOf, PREVIEWS } from '../data/imports.data';
import { LEADS } from '../data/leads.data';
import { locationIdOf } from '../data/scope.data';
import { INVENTORY } from '../data/vehicles.data';
import { apiUrl, failure, success } from '../mock-utils';
import { buildNewLead } from './leads.handlers';

const TYPES: readonly ImportType[] = ['leads', 'customers', 'inventory'];

const SOURCE_KEYS = Object.keys(LEAD_SOURCES).filter(
  (key): key is LeadSource => key in LEAD_SOURCES,
);

/** The source whose label the file has; Website when it is not known. */
const sourceOf = (label: string | undefined): LeadSource =>
  SOURCE_KEYS.find((key) => LEAD_SOURCES[key] === label) ?? 'website';

const GONE = 'The file is no longer there; upload it again';

/** The kept file of this type; an unknown, used or other-type id is gone. */
const previewOf = ({ type, file_id: fileId }: ValidateImportDto): ImportPreview | undefined => {
  const preview = PREVIEWS.get(fileId);
  return preview?.type === type ? preview : undefined;
};

export const importsHandlers = [
  // The real backend reads the file; the demo answers the sample sheet of the type for any file
  http.post<never>(apiUrl('/imports/preview'), async ({ request }) => {
    const form = await request.formData();
    const file = form.get('file');
    const type = TYPES.find((item) => item === form.get('type'));
    if (!type) return failure('VALIDATION_FAILED', 'Type is leads, customers or inventory');
    if (!(file instanceof File)) return failure('VALIDATION_FAILED', 'Choose a file');
    // Excel waits for a library the backend has not added yet
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return failure('VALIDATION_FAILED', 'Only CSV files can be read for now');
    }
    return success(importPreviewOf(type, file.name));
  }),
  // The demo sheet does not change with the mapping, so the check answers the same rows
  http.post<never, ValidateImportDto>(apiUrl('/imports/validate'), async ({ request }) => {
    const preview = previewOf(await request.json());
    return preview ? success(preview) : failure('LINK_EXPIRED', GONE);
  }),
  http.post<never, ValidateImportDto>(apiUrl('/imports'), async ({ request }) => {
    const dto = await request.json();
    const { type, file_id: fileId } = dto;
    const preview = previewOf(dto);
    if (!preview) return failure('LINK_EXPIRED', GONE);
    // One location per dealership: new leads go to the location of the account
    const locationId = locationIdOf(request);
    PREVIEWS.delete(fileId);
    if (type === 'inventory') {
      INVENTORY.unshift(...importedVehicles(preview.counts.new));
      const partner = INTEGRATIONS.find(({ key }) => key === 'partner_api');
      if (partner) partner.last_event_at = new Date().toISOString();
    }
    // New leads come from the new rows; customers come from leads, so they are not saved apart
    if (type === 'leads') {
      preview.rows
        .filter(({ result }) => result === 'new')
        .forEach(({ values }) => {
          const lead = buildNewLead(
            {
              customer_id: null,
              first_name: values.first_name ?? '',
              last_name: values.last_name ?? '',
              phone: values.phone ?? '',
              email: values.email ?? '',
              source: sourceOf(values.source),
              campaign: '',
              owner_id: null,
              journey_stage: 'created',
              purchase_type: 'finance',
              vehicles: [],
              note: '',
            },
            null,
            [],
            locationId,
          );
          lead.log = createdLogOf(crmUserOf(request).name);
          LEADS.unshift(lead);
        });
    }
    const result: ImportResult = {
      created: preview.counts.new,
      updated: preview.counts.update,
      skipped: preview.counts.skip,
      failed: preview.counts.error,
      errors: preview.errors,
    };
    return success(result, 'Import finished');
  }),
];
