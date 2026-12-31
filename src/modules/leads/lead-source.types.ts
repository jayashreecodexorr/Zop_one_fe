import type { LucideIcon } from 'lucide-react';

/** A lucide icon, or the outline of a brand that lucide does not have. */
export type SourceIconConfig = { className: string } & (
  { icon: LucideIcon; path?: undefined } | { path: string; icon?: undefined }
);

export interface SourceIconProps {
  /** A code of the list of sources of the dealership. */
  source: string;
  size?: 'sm' | 'md';
}
