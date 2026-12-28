import { baseApi } from '@/services/base-api';
import type {
  ImportDto,
  ImportPreview,
  ImportResult,
  PreviewImportDto,
  ValidateImportDto,
} from './imports.types';

/** The lists a finished import changes. */
const TAGS = {
  leads: ['LeadList'],
  customers: ['LeadList'],
  inventory: ['Vehicle', 'Integration'],
} as const;

const importsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Reads the file and guesses the columns for its type; nothing is saved yet. */
    previewImport: build.mutation<ImportPreview, PreviewImportDto>({
      query: ({ type, file }) => {
        const body = new FormData();
        // The backend reads the fields before the file, so type comes first
        body.append('type', type);
        body.append('file', file);
        return { url: '/imports/preview', method: 'POST', body };
      },
    }),
    /** The preview again with the mapping of the user; nothing is saved. */
    validateImport: build.mutation<ImportPreview, ValidateImportDto>({
      query: (body) => ({ url: '/imports/validate', method: 'POST', body }),
    }),
    /** Adds the new rows and updates the matched ones; rows with errors are skipped. */
    runImport: build.mutation<ImportResult, ImportDto>({
      query: (body) => ({ url: '/imports', method: 'POST', body }),
      invalidatesTags: (result, _error, { type }) => (result ? [...TAGS[type]] : []),
    }),
  }),
});

export const { usePreviewImportMutation, useValidateImportMutation, useRunImportMutation } =
  importsApi;
