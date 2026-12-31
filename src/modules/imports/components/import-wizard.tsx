'use client';

import { CircleCheck, FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';
import { useLocationFilter } from '@/modules/workspace';
import { Button } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { FormError } from '@/shared/components/ui/form';
import { Stepper } from '@/shared/components/ui/stepper';
import {
  usePreviewImportMutation,
  useRunImportMutation,
  useValidateImportMutation,
} from '../imports.api';
import { IMPORT_ACCEPT, IMPORT_STEPS, IMPORT_TEXT, IMPORT_TYPES } from '../imports.constants';
import type { ImportColumn, ImportStep, ImportWizardProps } from '../imports.types';
import { ImportMapping } from './import-mapping';
import { ImportPreviewTable } from './import-preview-table';

/**
 * Upload a file, check where its columns go, see what happens to each row, then import. The same
 * steps for every type; leads go to the location of the account.
 */
export function ImportWizard({ type, onClose }: ImportWizardProps) {
  const look = IMPORT_TYPES[type];
  const { location, locations } = useLocationFilter();
  const storeId = location?.id ?? locations[0]?.id;
  const [step, setStep] = useState<ImportStep>('upload');
  const [columns, setColumns] = useState<ImportColumn[]>([]);
  const [readFile, reading] = usePreviewImportMutation();
  const [validate, checking] = useValidateImportMutation();
  const [runImport, importing] = useRunImportMutation();
  // After the mapping step the rows are checked again with the mapping of the user
  const preview = checking.data ?? reading.data;
  const result = importing.data;
  const missing = look.required.filter(
    (group) => !columns.some(({ field }) => group.includes(field)),
  );
  const labelOf = (field: string) => look.fields.find(({ value }) => value === field)?.label;

  const upload = async (file: File | undefined) => {
    if (!file) return;
    const { data } = await readFile({ type, file });
    if (!data) return;
    setColumns(data.columns);
    setStep('map');
  };

  const mappingOf = () => columns.map(({ source, field }) => ({ source, field }));

  const check = async () => {
    if (!reading.data) return;
    const { data } = await validate({ type, file_id: reading.data.file_id, mapping: mappingOf() });
    if (data) setStep('preview');
  };

  const finish = async () => {
    if (!preview) return;
    const { data } = await runImport({
      type,
      file_id: preview.file_id,
      mapping: mappingOf(),
      ...(type === 'leads' && storeId && { store_id: storeId }),
    });
    if (data) setStep('import');
  };

  return (
    <Dialog title={look.title} size="lg" onClose={onClose}>
      {/* Only the table scrolls, so the buttons below it always stay visible */}
      <div className="flex min-h-0 flex-col gap-4">
        <Stepper steps={IMPORT_STEPS} current={step} />
        {step === 'upload' && (
          <label className="border-line hover:border-primary hover:bg-tint/40 flex cursor-pointer flex-col items-center gap-1 rounded-md border border-dashed px-4 py-9 text-center">
            <FileSpreadsheet size={28} className="text-primary" />
            <span className="font-medium">
              {reading.isLoading ? IMPORT_TEXT.READING : IMPORT_TEXT.CHOOSE}
            </span>
            <span className="text-muted text-xs">{IMPORT_TEXT.FORMATS}</span>
            <span className="text-muted mt-2 max-w-sm text-xs">{look.hint}</span>
            <input
              type="file"
              accept={IMPORT_ACCEPT}
              className="sr-only"
              disabled={reading.isLoading}
              onChange={({ target }) => void upload(target.files?.[0])}
            />
          </label>
        )}
        {step === 'map' && (
          <ImportMapping
            fields={look.fields}
            columns={columns}
            onChange={(source, field) =>
              setColumns(
                columns.map((column) => (column.source === source ? { ...column, field } : column)),
              )
            }
          />
        )}
        {step === 'map' && missing.length > 0 && (
          <p className="text-danger text-xs">
            {IMPORT_TEXT.MISSING}{' '}
            {missing.map((group) => group.map(labelOf).join(` ${IMPORT_TEXT.OR} `)).join(', ')}
          </p>
        )}
        {step === 'preview' && preview && <ImportPreviewTable preview={preview} />}
        {step === 'import' && result && (
          <p className="bg-success-soft text-success flex items-center gap-2 rounded-md px-3 py-3 font-medium">
            <CircleCheck size={18} />
            {result.created} {IMPORT_TEXT.CREATED} • {result.updated} {IMPORT_TEXT.UPDATED} •{' '}
            {result.skipped} {IMPORT_TEXT.SKIPPED} • {result.failed} {IMPORT_TEXT.FAILED}
          </p>
        )}
        {step === 'import' && result && result.errors.length > 0 && (
          <ul className="text-danger max-h-40 overflow-y-auto text-xs">
            {result.errors.map(({ row, message }) => (
              <li key={row}>
                {IMPORT_TEXT.ROW} {row}: {message}
              </li>
            ))}
          </ul>
        )}
        <FormError
          message={reading.error?.message ?? checking.error?.message ?? importing.error?.message}
        />
        <footer className="flex justify-end gap-2">
          {step === 'map' && (
            <>
              <Button variant="outline" onClick={() => setStep('upload')}>
                {IMPORT_TEXT.BACK}
              </Button>
              <Button
                disabled={missing.length > 0 || checking.isLoading}
                onClick={() => void check()}
              >
                {checking.isLoading ? IMPORT_TEXT.CHECKING : IMPORT_TEXT.NEXT}
              </Button>
            </>
          )}
          {step === 'preview' && preview && (
            <>
              <Button variant="outline" onClick={() => setStep('map')}>
                {IMPORT_TEXT.BACK}
              </Button>
              <Button disabled={importing.isLoading} onClick={() => void finish()}>
                {IMPORT_TEXT.IMPORT} {preview.counts.new + preview.counts.update} {look.unit}
              </Button>
            </>
          )}
          {step === 'import' && <Button onClick={onClose}>{IMPORT_TEXT.DONE}</Button>}
        </footer>
      </div>
    </Dialog>
  );
}
