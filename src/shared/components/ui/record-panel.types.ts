import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { NoteItem, StoredFile, Tone } from '../../types/common.types';
import type { SelectProps } from './ui.types';

/** A section of a record panel: an icon on the left, a title and its content. */
export interface InfoBlockProps {
  icon: LucideIcon;
  title: string;
  /** Next to the title, for example a badge. */
  badge?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}

interface DetailItem {
  label: string;
  value: ReactNode;
}

export interface DetailGridProps {
  items: readonly DetailItem[];
  columns?: 2 | 3 | 4 | 5 | 6;
}

export interface FileFieldProps {
  label: string;
  file: File | null;
  error?: string | undefined;
  isRequired?: boolean;
  onChange: (file: File | null) => void;
}

export interface FileRowProps {
  file: StoredFile;
  /** Before the size, for example the type of the file. */
  note?: string;
  /** A newer version took its place; it stays as history. */
  isReplaced?: boolean;
  /** Uploads a newer version of this file. */
  onReplace: (file: File) => void;
  onDelete: () => void;
}

/** A status list shown as a coloured pill. */
export interface ToneSelectProps<T extends string> extends Omit<
  SelectProps<T>,
  'isPlain' | 'hasDot'
> {
  tone: Tone;
  isBusy?: boolean;
}

export interface NotesBlockProps {
  icon: LucideIcon;
  title: string;
  addLabel: string;
  emptyText: string;
  notes: readonly NoteItem[];
  error: { message?: string } | undefined;
  isSaving: boolean;
  /** Resolves true when the note was saved, which closes the dialog. */
  onAdd: (body: string) => Promise<boolean>;
}

export interface PhotoGalleryProps {
  /** The first photo shows big. */
  photos: readonly string[];
  /** What each photo shows, in the order of the photos. */
  captions?: readonly (string | undefined)[];
  alt: string;
}
