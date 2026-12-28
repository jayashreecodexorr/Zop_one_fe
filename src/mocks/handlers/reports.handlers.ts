import { http } from 'msw';
import { hasPermission } from '@/modules/auth';
import type { Report, ReportKpis, SourceRow } from '@/modules/reports';
import type { UserSummary } from '@/shared/types/user.types';
import { DEALS, isSoldIn } from '../data/deals.data';
import { withActiveTenant } from '../data/locations.data';
import { LAST_MONTH_FACTOR, PERSON_STATS, SOURCE_STATS_BY_LOCATION } from '../data/reports.data';
import { locationIdsInView } from '../data/scope.data';
import { LAST_MONTH, TARGETS, THIS_MONTH } from '../data/targets.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, success } from '../mock-utils';

const PERCENT = 100;

const rate = (part: number, whole: number): number => {
  if (!whole) return 0;
  const value = (part / whole) * PERCENT;
  return value < 20 ? Math.round(value * 10) / 10 : Math.round(value);
};

const sum = <T>(items: T[], pick: (item: T) => number): number =>
  items.reduce((total, item) => total + pick(item), 0);

export const reportsHandlers = [
  http.get(apiUrl('/reports'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const isLastMonth = params.get('range') === 'last_month';
    const month = isLastMonth ? LAST_MONTH : THIS_MONTH;
    const factor = isLastMonth ? LAST_MONTH_FACTOR : 1;
    const user = withActiveTenant(crmUserOf(request));
    const canSeeTeam = hasPermission(user, 'reports.team');
    const locationIds = locationIdsInView(request);
    const inView = PERSON_STATS.filter(({ location_id: locationId }) =>
      locationIds.includes(locationId),
    );
    const team = [...new Map(inView.map((item) => [item.user.id, item.user])).values()];
    // Without team reports the user sees only their own numbers
    const ownerId = canSeeTeam ? params.get('owner_id') : user.id;
    const people = team.filter(({ id }) => !ownerId || id === ownerId);
    const scaled = (value: number) => Math.round(value * factor);

    const rowsOf = (person: UserSummary) => inView.filter((item) => item.user.id === person.id);
    const soldOf = (person: UserSummary) =>
      DEALS.filter(
        (deal) =>
          deal.owner.id === person.id &&
          locationIds.includes(deal.location_id) &&
          isSoldIn(deal, month),
      ).length;
    const targetOf = (person: UserSummary) =>
      sum(
        TARGETS.filter(
          (item) =>
            item.user.id === person.id &&
            item.month === month &&
            locationIds.includes(item.location_id),
        ),
        ({ target }) => target,
      );
    const total = (pick: (item: (typeof inView)[number]) => number) =>
      sum(people, (person) => scaled(sum(rowsOf(person), pick)));

    const sales = people.map((person) => ({
      user: person,
      sold: soldOf(person),
      target: targetOf(person),
    }));
    const leads = total(({ leads: value }) => value);
    const appointments = total(({ appointments: value }) => value);
    const shown = total(({ shown: value }) => value);
    const sold = sum(sales, (row) => row.sold);
    const kpis: ReportKpis = {
      sold,
      target: sum(sales, (row) => row.target),
      leads,
      appointments,
      show_rate: rate(shown, appointments),
      close_rate: rate(sold, leads),
    };

    // Sources of the locations, shared out to the people chosen by their part of the leads and sold
    const allLeads = sum(inView, ({ leads: value }) => value);
    const merged = new Map<string, SourceRow>();
    locationIds.forEach((id) =>
      (SOURCE_STATS_BY_LOCATION[id] ?? []).forEach((row) => {
        const saved = merged.get(row.source) ?? {
          source: row.source,
          leads: 0,
          appointments: 0,
          sold: 0,
        };
        merged.set(row.source, {
          ...saved,
          leads: saved.leads + row.leads,
          appointments: saved.appointments + row.appointments,
          sold: saved.sold + row.sold,
        });
      }),
    );
    const sourceSold = sum([...merged.values()], (row) => row.sold) || 1;
    const leadShare = allLeads ? leads / allLeads : 0;
    const sources = [...merged.values()].map((row) => ({
      source: row.source,
      leads: Math.round(row.leads * leadShare),
      appointments: Math.round(row.appointments * leadShare),
      sold: Math.round((row.sold * sold) / sourceSold),
    }));

    const report: Report = {
      kpis,
      sales,
      funnel: [
        { label: 'Leads', count: leads },
        { label: 'Contacted', count: total(({ contacted }) => contacted) },
        { label: 'Appointments', count: appointments },
        { label: 'Shown', count: shown },
        { label: 'Sold', count: sold },
      ],
      sources,
      activity: people.map((person) => ({
        user: person,
        calls: scaled(sum(rowsOf(person), ({ calls }) => calls)),
        sms: scaled(sum(rowsOf(person), ({ sms }) => sms)),
        emails: scaled(sum(rowsOf(person), ({ emails }) => emails)),
        appointments: scaled(sum(rowsOf(person), ({ appointments: value }) => value)),
      })),
      salespeople: canSeeTeam ? team : [],
    };
    return success(report);
  }),
];
