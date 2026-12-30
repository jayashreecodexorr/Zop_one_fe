import type { Report, ReportTab } from './reports.types';

const PERCENT = 100;

/** Whole percent, or one decimal under 20% where a point matters, as 12.5%. */
export const percentOf = (part: number, whole: number): number => {
  if (!whole) return 0;
  const value = (part / whole) * PERCENT;
  return value < 20 ? Math.round(value * 10) / 10 : Math.round(value);
};

const quote = (cell: string | number): string => {
  const text = String(cell);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** The rows of a tab as CSV, the first row the headers; `sourceName` is the label of a source. */
export const csvOf = (
  report: Report,
  tab: ReportTab,
  sourceName: (source: string) => string,
): string => {
  const rows: (string | number)[][] =
    tab === 'sales'
      ? [
          ['Salesperson', 'Sold', 'Target'],
          ...report.sales.map((row) => [row.user.name, row.sold, row.target]),
        ]
      : tab === 'sources'
        ? [
            ['Source', 'Leads', 'Appointments', 'Sold'],
            ...report.sources.map((row) => [
              sourceName(row.source),
              row.leads,
              row.appointments,
              row.sold,
            ]),
          ]
        : tab === 'funnel'
          ? [['Step', 'Count'], ...report.funnel.map((step) => [step.label, step.count])]
          : [
              ['Salesperson', 'Calls', 'SMS', 'Emails', 'Appointments'],
              ...report.activity.map((row) => [
                row.user.name,
                row.calls,
                row.sms,
                row.emails,
                row.appointments,
              ]),
            ];
  return rows.map((row) => row.map(quote).join(',')).join('\n');
};

export const downloadCsv = (name: string, csv: string): void => {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
};
