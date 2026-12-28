import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { NextStepFields, type NextActionValues } from '@/modules/leads';
import { useGetOpportunitiesQuery } from '@/modules/opportunities';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { dayAt } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useCreateTaskMutation } from '../tasks.api';
import { TASKS_TEXT } from '../tasks.constants';
import type { AddTaskDialogProps } from '../tasks.types';

const NEXT_DAY_HOUR = 10;

export function AddTaskDialog({ leadId: fixedLeadId, onClose }: AddTaskDialogProps) {
  const canViewAll = useCan('leads.viewAll');
  const { data: board } = useGetOpportunitiesQuery(
    { view: canViewAll ? 'all' : 'mine' },
    { skip: fixedLeadId !== undefined },
  );
  const [leadId, setLeadId] = useState(fixedLeadId ?? '');
  const [values, setValues] = useState<NextActionValues>(() => ({
    type: 'call',
    title: '',
    due_at: dayAt(1, NEXT_DAY_HOUR),
  }));
  const [isChecked, setIsChecked] = useState(false);
  const [createTask, { isLoading, error }] = useCreateTaskMutation();
  const customers = (board?.items ?? []).map(({ lead_id: value, name, vehicle }) => ({
    value,
    label: `${name} · ${vehicle}`,
  }));

  return (
    <FormDialog
      title={TASKS_TEXT.ADD_TITLE}
      submitLabel={TASKS_TEXT.ADD}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!leadId || !values.title.trim() || !values.due_at) return;
        void createTask({ ...values, title: values.title.trim(), lead_id: leadId }).then(
          ({ data }) => {
            if (!data) return;
            notify.success(TASKS_TEXT.ADDED);
            onClose();
          },
        );
      }}
      onClose={onClose}
    >
      {!fixedLeadId && (
        <SelectField
          label={TASKS_TEXT.CUSTOMER}
          placeholder={TASKS_TEXT.CHOOSE_CUSTOMER}
          isRequired
          options={customers}
          value={leadId}
          onChange={setLeadId}
        />
      )}
      {isChecked && !leadId && <p className="text-danger text-xs">{TASKS_TEXT.REQUIRED}</p>}
      <NextStepFields
        values={values}
        isChecked={isChecked}
        onChange={(patch) => setValues((current) => ({ ...current, ...patch }))}
      />
    </FormDialog>
  );
}
