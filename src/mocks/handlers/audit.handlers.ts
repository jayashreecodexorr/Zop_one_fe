import { http } from 'msw';
import { AUDIT_LOG } from '../data/audit.data';
import { apiUrl, success } from '../mock-utils';

export const auditHandlers = [
  http.get(apiUrl('/admin/audit-log'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const action = params.get('action');
    const tenant = params.get('tenant');
    const search = params.get('search')?.toLowerCase();
    const items = AUDIT_LOG.filter(
      (item) =>
        (!action || item.action === action) &&
        (!tenant || item.tenant === tenant) &&
        (!search ||
          [item.actor.name, item.actor.email, item.details].some((text) =>
            text.toLowerCase().includes(search),
          )),
    );
    const tenants = [...new Set(AUDIT_LOG.flatMap(({ tenant: name }) => (name ? [name] : [])))];
    return success({ items, tenants: tenants.sort() });
  }),
];
