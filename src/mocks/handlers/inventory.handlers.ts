import { http } from 'msw';
import { vehicleDetailOf } from '../data/inventory-detail.data';
import { INVENTORY } from '../data/vehicles.data';
import { apiUrl, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

/** One demo vehicle, which the search opens. The inventory itself comes from the backend. */
export const inventoryHandlers = [
  http.get<IdParams>(apiUrl('/inventory/:id'), ({ params }) => {
    const vehicle = INVENTORY.find(({ id }) => id === params.id);
    return vehicle ? success(vehicleDetailOf(vehicle)) : notFound();
  }),
];
