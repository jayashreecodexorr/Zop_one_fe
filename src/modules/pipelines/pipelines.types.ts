import type { PurchaseType } from '@/modules/leads';

/** Only leads have pipelines now; deals can follow. */
export type PipelineModule = 'leads';

/** An open stage is on the way; a lead ends in a won or a lost one. */
export type StageType = 'open' | 'won' | 'lost';

/** The work that ticks a stage by itself. */
export type AutoRule =
  | 'lead_created'
  | 'first_contact'
  | 'appointment_booked'
  | 'customer_checked_in'
  | 'test_drive_completed'
  | 'quote_presented'
  | 'marked_as_sold';

/** The nine colours of a stage. */
export type StageColour =
  'grey' | 'blue' | 'violet' | 'amber' | 'green' | 'sky' | 'indigo' | 'dark_green' | 'red';

export interface StageColourLook {
  label: string;
  /** Class of its dot. */
  dot: string;
}

export interface Stage {
  id: string;
  name: string;
  colour: StageColour;
  order: number;
  type: StageType;
  /** Null: the staff ticks it. */
  auto_rule: AutoRule | null;
}

/** One sales process of the dealership with its steps in order. */
export interface Pipeline {
  id: string;
  name: string;
  module: PipelineModule;
  is_default: boolean;
  /** New leads with this purchase type start in it. */
  default_rule: { purchase_type: PurchaseType } | null;
  stages: Stage[];
  /** Leads in it now; they must move before it can be deleted. */
  leads_count: number;
}

/** A stage as it is saved; its place in the list is its order. A new one has no id yet. */
export interface SaveStageDto extends Pick<Stage, 'name' | 'colour' | 'type'> {
  id: string | null;
  /** One rule belongs to one stage of the pipeline; null is ticked by hand. */
  auto_rule: AutoRule | null;
}

/** Body of POST /pipelines and PATCH /pipelines/:id; the stages replace the saved ones. */
export interface SavePipelineDto extends Pick<Pipeline, 'name' | 'is_default' | 'default_rule'> {
  module: PipelineModule;
  stages: SaveStageDto[];
}

export interface UpdatePipelineArgs extends SavePipelineDto {
  id: string;
}

export interface DeletePipelineArgs {
  id: string;
  /** Where its leads go; needed when it has any. */
  move_to_pipeline_id: string | null;
}

/** Where one lead is, as the lists show it. */
export interface LeadStage {
  pipeline: Pick<Pipeline, 'id' | 'name'>;
  stage: Pick<Stage, 'id' | 'name' | 'order' | 'type'>;
  /** Without the lost stages: a lead does not pass them on its way. */
  stage_count: number;
}
