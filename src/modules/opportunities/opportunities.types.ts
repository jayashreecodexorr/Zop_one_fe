import type { LeadAppointment, LeadNextAction, LeadSource, LeadStatus } from '@/modules/leads';
import type { SelectOption } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

/**
 * A column of the board: the code of a journey step of the dealership. Visit and test drive share
 * one column; Sold is not a column.
 */
export type OpportunityStage = string;

export type OpportunityView = 'mine' | 'all';

export type OpportunityTab = OpportunityView | 'lost';

export type BoardMode = 'board' | 'list';

export interface StageCount<T extends string> {
  stage: T;
  count: number;
}

/** A column with its name, as the backend sends it. */
export interface PipelineStage extends StageCount<OpportunityStage> {
  label: string;
}

export interface BoardStage extends PipelineStage {
  /** A step the dealership added: a card dropped here marks it done. */
  is_manual: boolean;
}

/** An open lead as a card of the board. */
export interface OpportunityCard {
  lead_id: string;
  name: string;
  /** The primary vehicle. */
  vehicle: string;
  /** How many more vehicles the customer looks at. */
  more_vehicles: number;
  source_id: LeadSource;
  stage: OpportunityStage;
  /** Null while nobody works on the lead. */
  owner: UserSummary | null;
  /** Starts again on every journey move. */
  days_in_stage: number;
  /** The lead is flagged. */
  is_hot: boolean;
  next_action: LeadNextAction | null;
  appointment: LeadAppointment | null;
  /** Always null for now: quotes are in the DMS. */
  quote_total: number | null;
}

/** Response of GET /opportunities. Counts of the tabs ignore the filters; `all` is null without leads.viewAll. */
export interface OpportunityBoard {
  stages: BoardStage[];
  items: OpportunityCard[];
  tabs: { mine: number; all: number | null; lost: number };
}

export interface OpportunityFilters {
  owner?: string;
  source_id?: LeadSource;
  /** Part of the vehicle name, for example "Civic". */
  vehicle?: string;
  /** Only cards at least this many days in their stage. */
  min_days?: number;
}

/** Query of GET /opportunities; the location is added as ?locationId. */
export interface OpportunityArgs extends OpportunityFilters {
  view: OpportunityView;
}

/** Row of GET /opportunities/lost: lost and junk leads of the chosen locations. */
export interface LostOpportunity {
  lead_id: string;
  name: string;
  vehicle: string;
  status_code: Extract<LeadStatus, 'bought_elsewhere' | 'junk_lead'>;
  /** The text typed when the lead was closed. */
  reason: string | null;
  lost_at: string;
  owner: UserSummary | null;
}

/** A card dropped on a column of a step the dealership added: PATCH /leads/:id marks it done. */
export interface MoveStageArgs {
  id: string;
  stage: OpportunityStage;
  /** The board on screen, changed at once and put back if the request fails. */
  board: OpportunityArgs;
}

type LeadDialogKind = 'book' | 'sold';

export interface LeadDialogTarget {
  kind: LeadDialogKind;
  lead_id: string;
}

export interface OpportunityTabConfig {
  value: OpportunityTab;
  label: string;
  href: string;
}

export interface OpportunitiesPageProps {
  /** Undefined opens the default: All for users who see all leads, else My. */
  tab: OpportunityTab | undefined;
}

export interface OpportunityToolbarProps {
  view: OpportunityView;
  filters: OpportunityFilters;
  onChange: (filters: OpportunityFilters) => void;
  mode: BoardMode;
  onModeChange: (mode: BoardMode) => void;
}

export interface OpportunityBoardProps {
  board: OpportunityBoard | undefined;
  args: OpportunityArgs;
  onOpenDialog: (target: LeadDialogTarget) => void;
}

export interface BoardColumnProps {
  column: BoardStage;
  items: OpportunityCard[];
  isLoading: boolean;
  onOpenDialog: (target: LeadDialogTarget) => void;
}

export interface OpportunityCardViewProps {
  card: OpportunityCard;
  onOpenDialog?: (target: LeadDialogTarget) => void;
  isOverlay?: boolean;
}

export interface OpportunityTableProps {
  board: OpportunityBoard | undefined;
}

export interface LeadActionDialogProps {
  target: LeadDialogTarget;
  onClose: () => void;
}

export type DaysOption = SelectOption<string>;

export interface LeadPickerDialogProps {
  /** Book an appointment for an open lead, or mark a lead in Numbers as sold. */
  kind: LeadDialogKind;
  onClose: () => void;
}
