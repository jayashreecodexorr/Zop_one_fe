import { http } from 'msw';
import { vehicleName } from '@/modules/inventory';
import type { SearchResult } from '@/modules/search';
import { formatCurrency } from '@/shared/utils/format-currency';
import { DEALS } from '../data/deals.data';
import { LEADS } from '../data/leads.data';
import { INVENTORY } from '../data/vehicles.data';
import { apiUrl, success } from '../mock-utils';

/** Results of each type, as the backend limits them. */
const LIMIT = 5;

const has = (texts: string[], query: string): boolean =>
  texts.some((text) => text.toLowerCase().includes(query));

export const searchHandlers = [
  http.get(apiUrl('/search'), ({ request }) => {
    const query = (new URL(request.url).searchParams.get('q') ?? '').trim().toLowerCase();
    const leads = LEADS.filter(({ name, phone, email }) => has([name, phone, email], query));
    // One customer per person, even with more leads
    const customers = leads.filter(
      (lead, index) => leads.findIndex(({ email }) => email === lead.email) === index,
    );
    const vehicles = INVENTORY.filter((vehicle) =>
      has([vehicleName(vehicle), vehicle.stock_number, vehicle.vin], query),
    );
    const deals = DEALS.filter(
      ({ customer, vehicle, stock_number: stockNumber, dms_number: dmsNumber }) =>
        has([customer, vehicle, stockNumber, dmsNumber], query),
    );
    const results: SearchResult[] = [
      ...leads.slice(0, LIMIT).map((lead) => ({
        type: 'lead' as const,
        id: lead.id,
        title: lead.name,
        subtitle: [lead.phone, lead.vehicles[0]].filter(Boolean).join(' • '),
      })),
      ...customers.slice(0, LIMIT).map((lead) => ({
        type: 'customer' as const,
        id: lead.id.replace('lead', 'customer'),
        title: lead.name,
        subtitle: lead.email,
      })),
      ...vehicles.slice(0, LIMIT).map((vehicle) => ({
        type: 'vehicle' as const,
        id: vehicle.id,
        title: vehicleName(vehicle),
        subtitle: `Stock #${vehicle.stock_number} • ${formatCurrency(vehicle.advertised_price)}`,
      })),
      ...deals.slice(0, LIMIT).map((deal) => ({
        type: 'deal' as const,
        id: deal.id,
        title: deal.customer,
        subtitle: `${deal.dms_number} • ${deal.vehicle}`,
        deal_status: deal.status,
      })),
    ];
    return success(results);
  }),
];
