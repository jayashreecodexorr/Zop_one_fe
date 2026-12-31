/** The lists that have saved filters. */
export type SavedFilterList = 'leads' | 'inventory';

/** What every saved filter has; the module of a list adds its own filters and sort. */
export interface SavedFilterBase {
  id: string;
  name: string;
  /** Only private ones exist now; the whole team can follow. */
  visibility: 'private' | 'team';
}

/** Body of POST /saved-filters, with the filters and the sort of the list next to these. */
export interface CreateSavedFilterDto {
  list: SavedFilterList;
  name: string;
}

export interface CreateSavedFilterArgs extends CreateSavedFilterDto {
  view: object;
}

/** Body of PATCH /saved-filters/:id; what is left out stays. */
export type UpdateSavedFilterDto = Partial<Pick<CreateSavedFilterDto, 'name'>>;

export interface UpdateSavedFilterArgs extends UpdateSavedFilterDto {
  id: string;
  view?: object;
}

export interface SavedFilterMenuProps {
  /** Name of the list without a filter, for example "All leads". */
  allLabel: string;
  saved: readonly SavedFilterBase[];
  /** Undefined without an open filter. */
  openId: string | undefined;
  /** Undefined opens the list without a filter. */
  onOpen: (id?: string) => void;
}

export interface SavedFilterRowProps {
  name: string;
  isOpen: boolean;
  onOpen: () => void;
  /** Missing for the list without a filter, which nobody can change. */
  onRename?: () => void;
  onDelete?: () => void;
}

/** What the menu asks before it changes a saved filter. */
export interface SavedFilterDialogState {
  kind: 'rename' | 'delete';
  filter: SavedFilterBase;
}

export interface RenameFilterDialogProps {
  filter: SavedFilterBase;
  onClose: () => void;
}

export interface DeleteFilterDialogProps extends RenameFilterDialogProps {
  onDeleted: () => void;
}

/** What the Save menu shows: the two choices, or the form of one. */
export type SaveFilterStep = 'choose' | 'replace' | 'new';

export interface SaveFilterMenuProps {
  list: SavedFilterList;
  /** What the page shows now: its filters and sort. */
  view: object;
  saved: readonly SavedFilterBase[];
  openId: string | undefined;
  /** The view is kept under this filter now. */
  onSaved: (id: string) => void;
}

export interface NewFilterFormProps extends Pick<SaveFilterMenuProps, 'list' | 'view' | 'onSaved'> {
  onClose: () => void;
}

export interface ReplaceFilterFormProps extends Omit<SaveFilterMenuProps, 'list'> {
  onClose: () => void;
}
