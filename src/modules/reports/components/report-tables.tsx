import { useLeadOptions } from '@/modules/leads';
import { Card } from '@/shared/components/ui/card';
import { Table } from '@/shared/components/ui/table';
import { ACTIVITY_HEADERS, REPORTS_TEXT, SOURCE_HEADERS } from '../reports.constants';
import type { ReportTabProps } from '../reports.types';
import { percentOf } from '../reports.utils';

const CELL = 'px-1.5 py-2 text-right';

export function SourcesTab({ report }: ReportTabProps) {
  const { labelOf } = useLeadOptions();

  return (
    <Card title={REPORTS_TEXT.SOURCES}>
      <Table headers={SOURCE_HEADERS} sort={undefined} onSort={() => undefined}>
        {report.sources.map(({ source, leads, appointments, sold }) => (
          <tr key={source} className="hover:bg-slate-50">
            <td className="px-1.5 py-2 pl-3 font-medium">{labelOf('lead_source', source)}</td>
            <td className={CELL}>{leads}</td>
            <td className={CELL}>{appointments}</td>
            <td className={CELL}>{sold}</td>
            <td className={`${CELL} pr-3`}>{percentOf(sold, leads)}%</td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

export function ActivityTab({ report }: ReportTabProps) {
  return (
    <Card title={REPORTS_TEXT.ACTIVITY}>
      <Table headers={ACTIVITY_HEADERS} sort={undefined} onSort={() => undefined}>
        {report.activity.map(({ user, calls, sms, emails, appointments }) => (
          <tr key={user.id} className="hover:bg-slate-50">
            <td className="px-1.5 py-2 pl-3 font-medium">{user.name}</td>
            <td className={CELL}>{calls}</td>
            <td className={CELL}>{sms}</td>
            <td className={CELL}>{emails}</td>
            <td className={`${CELL} pr-3`}>{appointments}</td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}
