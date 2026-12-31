import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { COLUMNS_TEXT } from '../views.constants';
import type { TableMenuProps } from '../views.types';

const ManageColumnsDialog = dynamic(() =>
  import('./manage-columns-dialog').then((file) => file.ManageColumnsDialog),
);

/** The three dots above a table. */
export function TableMenu({ list }: TableMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <ActionMenu
        label={COLUMNS_TEXT.MENU}
        actions={[COLUMNS_TEXT.TITLE]}
        onSelect={() => setIsOpen(true)}
        hasBorder
      />
      {isOpen && <ManageColumnsDialog list={list} onClose={() => setIsOpen(false)} />}
    </>
  );
}
