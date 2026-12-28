import { http } from 'msw';
import { hasPermission } from '@/modules/auth';
import { buildSalesHome, buildTeamHome } from '../data/home.data';
import { withActiveTenant } from '../data/locations.data';
import { leadsInView, locationIdsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, failure, success } from '../mock-utils';

export const homeHandlers = [
  http.get(apiUrl('/home/sales'), ({ request }) =>
    success(
      buildSalesHome(crmUserOf(request).id, leadsInView(request), locationIdsInView(request)),
    ),
  ),
  // The team view needs reports.team, as the backend checks it
  http.get<never>(apiUrl('/home/team'), ({ request }) =>
    hasPermission(withActiveTenant(crmUserOf(request)), 'reports.team')
      ? success(buildTeamHome(leadsInView(request), locationIdsInView(request)))
      : failure('FORBIDDEN'),
  ),
];
