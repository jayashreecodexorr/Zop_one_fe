# Audit log

Route `/audit-log` (super admin). What super admins did: read-only views, dealerships created, edited, suspended or
activated, invites resent, super admins invited. Filters: action, dealership, search by person or
details.

## API contract

Types: `audit-log.types.ts`.

| Endpoint               | Data                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `GET /admin/audit-log` | query `action`, `tenant`, `search`; returns `items` (`AuditEntry`, newest first), `tenants` |
