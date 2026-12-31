import { useAddOption, useLeadOptions } from '../../hooks/use-lead-options';
import { FormSearch, FormSelect } from './form-field';
import { FormSection } from './form-section';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { LeadDetailsSectionProps } from './lead-create.types';
import { LeadPeopleRows } from './lead-people-rows';

/** Where the lead came from, who works on it and where it stands in its pipeline. */
export function LeadDetailsSection({
  values,
  field,
  onChange,
  pipelines,
  pipeline,
  ...people
}: LeadDetailsSectionProps) {
  const { optionsOf } = useLeadOptions();
  const { source_id: source } = values;
  const addSource = useAddOption('lead_source');
  const addCampaign = useAddOption('campaign', source);

  /** A subsource or campaign of the old source goes away; one of every source stays. */
  const changeSource = (next: string) => {
    const kept = (kind: 'lead_subsource' | 'campaign', code: string) =>
      optionsOf(kind, '', next).some(({ value }) => value === code) ? code : '';
    onChange({
      source_id: next,
      subsource_id: kept('lead_subsource', values.subsource_id),
      campaign_id: kept('campaign', values.campaign_id),
    });
  };

  return (
    <FormSection title={CREATE_LEAD_TEXT.DETAILS}>
      <FormSearch
        label={CREATE_LEAD_TEXT.SOURCE}
        isRequired
        options={optionsOf('lead_source', source)}
        value={source}
        onChange={changeSource}
        onAdd={addSource}
      />
      <FormSearch
        label={CREATE_LEAD_TEXT.CAMPAIGN}
        placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
        options={optionsOf('campaign', values.campaign_id, source)}
        value={values.campaign_id}
        onChange={(campaign) => onChange({ campaign_id: campaign })}
        onAdd={addCampaign}
      />
      <LeadPeopleRows values={values} field={field} onChange={onChange} {...people} />
      <FormSelect
        label={CREATE_LEAD_TEXT.TYPE}
        placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
        options={optionsOf('lead_type', values.lead_type)}
        value={values.lead_type}
        onChange={(type) => onChange({ lead_type: type })}
      />
      <FormSelect
        label={CREATE_LEAD_TEXT.PIPELINE}
        isRequired
        options={pipelines.map(({ id, name }) => ({ value: id, label: name }))}
        value={values.pipeline_id}
        // The starting stage of the new pipeline
        onChange={(id) => onChange({ pipeline_id: id, stage_id: '' })}
      />
      <FormSelect
        label={CREATE_LEAD_TEXT.STAGE}
        isRequired
        // A sale is made with "Mark as sold", not here
        options={(pipeline?.stages ?? [])
          .filter(({ id, type }) => type !== 'won' || id === values.stage_id)
          .map(({ id, name }) => ({ value: id, label: name }))}
        value={values.stage_id}
        onChange={(id) => onChange({ stage_id: id })}
      />
    </FormSection>
  );
}
