# Workspace: linked dealership accounts

Every dealership (tenant) has one location and one Owner login, which the super admin creates. An owner can link
other dealership logins and switch between them from the sidebar without a password.

Mock: `src/mocks/data/linked-accounts.data.ts` and `src/mocks/handlers/workspace.handlers.ts`. None of these
endpoints exist in the backend yet.

## Endpoints

| Endpoint                     | Contract                                                                                                                                                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /auth/workspace`        | `locations` (`id`, `name`) of the current tenant; `memberships` is gone                                                                                                                                                                       |
| `GET /auth/accounts`         | `AccountList`: `origin` (the account that logged in) and `links` of the origin. Each is an `AccountSummary`: `user_id`, `email`, `dealer_id`, `tenant_name`, `location_name`, `role_name`; a link adds `status` (`active`, `reauth_required`) |
| `POST /auth/accounts/link`   | `{ email, password }` of the other login. Checks them, saves or updates the row in `linked_accounts`, and returns `LoginResult` for the linked user (the user works in it right away). Used for Add account and for re-auth                   |
| `POST /auth/accounts/switch` | `{ user_id }`: a linked user, or the origin user to switch back. Returns `LoginResult`                                                                                                                                                        |

## Rules

- **Table** `linked_accounts`: `owner_user_id`, `linked_user_id`, `linked_tenant_id`, `credential_version`, `status`.
  No password and no raw token of the linked account is stored.
- **Tokens** of a linked account carry `originUserId`. `GET /auth/accounts` and the switch read the origin from it,
  so the dropdown still shows the origin's dealership and the user can switch back.
- **Switch checks:** the link belongs to the origin; the linked user and their tenant are active (else 403
  `TENANT_SUSPENDED`); the stored `credential_version` matches the linked user's current one (else 409
  `LINK_REAUTH_REQUIRED`). The UI then opens `/add-account?reauth=1&email=…` with "Password changed. Sign in again to
  switch". Signing in again updates `credential_version`.
- **Link errors:** wrong email or password is 401 `INVALID_CREDENTIALS`; the user's own login is 400
  `VALIDATION_FAILED`; a login without an open dealership is 403 `TENANT_SUSPENDED`.
- **One-way:** the linked user, logged in on their own, never sees the account that linked them.
- **Who:** only users with `dealership.manage` see the accounts and Add account. A super admin who views
  a dealership gets the list of dealerships there instead (`DealershipSwitcher` of admin/tenants).
- **Change password:** `POST /auth/change-password` in a linked account is 403 `FORBIDDEN`, so the user menu hides
  Change password there; switch back to your own account to change it.
- **Audit log:** add account, switch and re-auth are written to it.
- **Mock only:** links are kept in `localStorage`; a page reload resets changed passwords, so re-auth is shown by an
  older `credentialVersion` on the link.
