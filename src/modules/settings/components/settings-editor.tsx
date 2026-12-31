import dynamic from 'next/dynamic';
import type { SettingsEditorProps } from '../settings-home.types';

const CustomColumnsDialog = dynamic(() =>
  import('@/modules/views').then((file) => file.CustomColumnsDialog),
);
const PipelinesDialog = dynamic(() =>
  import('@/modules/pipelines').then((file) => file.PipelinesDialog),
);

/** The editor of one setting. */
export function SettingsEditor({ modal, ...props }: SettingsEditorProps) {
  if (modal === 'columns') return <CustomColumnsDialog {...props} />;
  return <PipelinesDialog {...props} />;
}
