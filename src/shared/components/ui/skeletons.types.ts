import type { ReactNode } from 'react';
import type { TableHeader } from './ui.types';

export interface BoneProps {
  className?: string;
}

export interface LoadingAreaProps {
  className?: string;
  children: ReactNode;
}

export interface TableSkeletonProps {
  /** The headers of the real table, so the columns do not jump when the rows arrive. */
  headers: readonly TableHeader<string>[];
  rows?: number;
  /** A round picture or a checkbox before the first text. */
  hasAvatar?: boolean;
  hasCheckbox?: boolean;
  /** Inside a card, as `isFlush` of Table. */
  isFlush?: boolean;
}

export interface RowsSkeletonProps {
  rows?: number;
  hasAvatar?: boolean;
  /** Each row in its own box, as the notes and inquiries of a lead. */
  isBoxed?: boolean;
  className?: string;
}

export interface FieldsSkeletonProps {
  rows?: number;
  columns?: 1 | 2;
}

export interface CardSkeletonProps {
  className?: string;
  /** Without it the card shows a list of labels and values. */
  children?: ReactNode;
}

export interface SplitSkeletonProps {
  /** Classes of the two columns, the same as on the page itself. */
  className: string;
  hasPhoto?: boolean;
}
