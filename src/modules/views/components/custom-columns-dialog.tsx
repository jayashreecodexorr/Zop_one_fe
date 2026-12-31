import { useState } from 'react';
import { hasPermission, useGetMeQuery } from '@/modules/auth';
import { Dialog } from '@/shared/components/ui/dialog';
import { COLUMN_LISTS, CUSTOM_COLUMNS_TEXT } from '../views.constants';
import type { CustomColumnsDialogProps, ListKey } from '../views.types';
import { ColumnSections } from './column-sections';
import { CustomColumnList } from './custom-column-list';

/** The sections of the CRM, and the columns the dealership added to the table of each. */
export function CustomColumnsDialog({ onClose, onBack }: CustomColumnsDialogProps) {
  const { data: me } = useGetMeQuery();
  const sections = COLUMN_LISTS.filter(({ permission }) => me && hasPermission(me, permission));
  const [chosen, setChosen] = useState<ListKey>();
  const section = sections.find(({ value }) => value === chosen) ?? sections[0];

  return (
    <Dialog
      title={CUSTOM_COLUMNS_TEXT.TITLE}
      subtitle={CUSTOM_COLUMNS_TEXT.SUBTITLE}
      size="2xl"
      onClose={onClose}
      onBack={onBack}
    >
      {section && (
        <div className="border-line divide-line -mx-6 -mb-6 grid min-h-0 flex-1 border-t max-md:grid-rows-[auto_minmax(0,1fr)] max-md:divide-y md:grid-cols-[220px_minmax(0,1fr)] md:divide-x">
          <ColumnSections sections={sections} openSection={section.value} onOpen={setChosen} />
          <CustomColumnList key={section.value} section={section} />
        </div>
      )}
    </Dialog>
  );
}
