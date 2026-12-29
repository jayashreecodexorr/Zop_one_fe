# Profile

`/profile` is the signed-in user's own page, for every role and for the super admin. It opens in
the user's own panel (the `(account)` route group has no fixed panel).

- **My profile** (`/profile`): name, email, role, dealership (not for a super admin) and access. Shown only; the administrator changes them in Settings → Team.
- **Change password** (`/profile/password`): current password, new password twice. Hidden in a
  super admin's read-only view of a dealership.

The profile menu in the header links to both tabs.

## API

| Method | Path                    | Use                                                  |
| ------ | ----------------------- | ---------------------------------------------------- |
| GET    | `/auth/me`              | The details shown (`CurrentUser`)                    |
| POST   | `/auth/change-password` | `{ current_password, new_password }`; answers `null` |

No new endpoint: both already exist in the backend.
