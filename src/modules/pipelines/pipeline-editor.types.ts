import type { ReactNode } from 'react';
import type { AutoRule, Pipeline, SaveStageDto, Stage } from './pipelines.types';

export interface PipelinesDialogProps {
  onClose: () => void;
  /** Back to the settings it was opened from. */
  onBack?: (() => void) | undefined;
}

/** What runs once the user agrees to lose the changes. */
export interface PendingLeave {
  run: () => void;
}

/** A stage while it is edited. */
export interface StageDraft extends SaveStageDto {
  /** Tells the rows apart; a new stage has no id yet. */
  key: string;
}

/** A pipeline while it is edited; a new one has no id. */
export interface PipelineDraft extends Pick<Pipeline, 'name' | 'is_default' | 'default_rule'> {
  id: string | null;
  stages: StageDraft[];
}

export interface PipelineListProps {
  pipelines: readonly Pipeline[];
  /** Id of the open one; null is a new one. */
  openId: string | null;
  /** Name of the new pipeline that is not saved yet. */
  newName: string | undefined;
  canEdit: boolean;
  isBusy: boolean;
  onOpen: (pipeline: Pipeline) => void;
  onNew: () => void;
}

export interface PipelineEditorProps {
  draft: PipelineDraft;
  /** The saved one; undefined for a new pipeline. */
  saved: Pipeline | undefined;
  canEdit: boolean;
  /** Shown at the name after a try to save. */
  nameError: string | undefined;
  onChange: (patch: Partial<PipelineDraft>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export type PipelineFieldsProps = Pick<
  PipelineEditorProps,
  'draft' | 'saved' | 'canEdit' | 'nameError' | 'onChange'
>;

export interface StagesTableProps {
  stages: StageDraft[];
  canEdit: boolean;
  onChange: (stages: StageDraft[]) => void;
}

export interface StageRowProps {
  stage: StageDraft;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export type StageValues = Pick<Stage, 'name' | 'colour' | 'type' | 'auto_rule'>;

export interface StageFormProps {
  /** The stage that is edited; undefined adds one. */
  stage?: StageDraft;
  /** Names of the other stages, which cannot be used again. */
  takenNames: readonly string[];
  /** Work that already ticks another stage. */
  takenRules: readonly AutoRule[];
  onSave: (values: StageValues) => void;
  onCancel: () => void;
}

export interface JourneyPreviewProps {
  stages: readonly StageDraft[];
}

export interface ColourPickerProps {
  value: Stage['colour'];
  onChange: (colour: Stage['colour']) => void;
}

export interface DeletePipelineDialogProps {
  pipeline: Pipeline;
  others: readonly Pipeline[];
  onDeleted: () => void;
  onClose: () => void;
}

export interface FieldBoxProps {
  label: string;
  children: ReactNode;
}
