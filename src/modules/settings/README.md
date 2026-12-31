# Settings

Two pages:

- **Users** `/team` (its own sidebar item, above Team chat). Tabs: Users (count, `users.invite`), Teams
  (count, `users.invite`, `/team?tab=teams`) and Roles and permissions (`roles.manage`, `/team?tab=roles`). + Invite
  user shows only with `users.invite`. A tab the user may not open is hidden.
- **Settings** `/settings` (everyone): cards of links, each by its own permission, with a search. The links are in
  `settings-home.constants.ts`; one without a page yet has `href: null` and stays hidden. The editors open over the
  page: `?modal=columns` (module `views`), `?modal=pipelines` (module `pipelines`).
  The Dealership profile is `/settings/dealership` (`dealership.manage`). Old `/settings/team` and
  `/settings/roles` links go to Users.
- **Settings dialog** (`SettingsDialog`): the same cards over another page, opened by the settings icon of the leads
  list. An editor takes the place of the cards and has a back arrow.

Sales targets and Lead sources are removed (no screen, no endpoint, no `targets.manage`).

**One location per dealership:** another location is a separate dealership account (sidebar switch). So a member
belongs to this dealership only: no location access on invites or members, and the Locations page is gone.

- Members: status chips with counts (All, Active,
  Invited, Deactivated), Role and Team dropdowns; no search box. Columns: Member (your own row says (you)), Role,
  Team(s), Status (Invited shows "Sent … · expires in N days" from `invite.expiresAt`), Open leads, Last active,
  Actions. Actions: Edit, Message (opens the direct chat via `POST /team-chat/direct`), ⋯ Change role, Change team,
  Reassign open leads, Deactivate (Enable when deactivated). Invited rows: Edit, ⋯ Resend invite, Cancel invite. The
  locked member (Owner) shows only Edit (teams only) and cannot be deactivated. Deactivate asks "Reassign N open
  leads to" (or leave them).
- Teams: a card per team with its lead and members; + New team and a click open a drawer (name, lead, members).
- **Signed out at once:** Disable, and another role (`PATCH /settings/team/:id` with a new `role_id`), end every
  session of the member. Their next request gets 401 `SESSION_ENDED` with the reason in `details` ("Your account was
  disabled…" or "Your role was changed…"); the refresh is refused too. The UI does not refresh the token on
  `SESSION_ENDED`: it opens the login page with that message. A disabled member's login is 403 `ACCOUNT_INACTIVE`.
  Invite user: Full name, Email, Role, Teams. The member gets an email link, sets a password and joins (accept invite
  flow, no code). Someone working at two dealerships gets an invite from each.
- Disable, never delete: a disabled member cannot sign in; their leads, notes and activity stay. Enable brings back
  Active, or Invited when they never joined.
- Roles: the permission matrix of every role (✓ / —), grouped Leads, Sales, Work, Reports, Admin; a menu of the CRM
  shows only with its view permission. + Custom role picks permissions by the same groups. The pencil next to a role name edits its name and permissions (same dialog, filled in); permissions the matrix does not show stay as they are. The locked role (`is_locked`, the one with every permission) shows a lock and cannot change, so the dealership never locks itself out. Roles and their
  permissions come from the database; the code checks permissions, never role names.
- Dealership profile is read only: support changes it.

## API contract

Types: `settings.types.ts`.

| Endpoint                                            | Data                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /settings/team`                                | `members` (`TeamMember`: `id` (user id), `name`, `email`, `role_id`, `role_name`, `is_locked`, `team_ids`, `status`, `open_leads_count` (open, working, nurture leads owned), `last_active_at`, `invite` `{ sent_at, expires_at }` or null), `roles` (`id`, `name`; not the locked role), `teams` (`id`, `name`, `lead_user_id`); needs `users.invite` |
| `POST /settings/team/invites`                       | `InviteUserDto`: `name`, `email`, `role_id`, `team_ids`; sends the invite email (link, no code); the invite lasts 72 hours; 409 `ALREADY_EXISTS`                                                                                                                                                                                                       |
| `PATCH /settings/team/:id`                          | `UpdateMemberDto`: `role_id` and/or `team_ids` (at least one); the locked member takes only `team_ids`                                                                                                                                                                                                                                                 |
| `POST /settings/team/:id/disable`                   | `DisableMemberDto` `{ reassign_to_id }` (null leaves the leads); `TeamMember` with `disabled`; sessions end at once. 409 `INVALID_STATE` for yourself, the locked member, or when already disabled                                                                                                                                                     |
| `POST /settings/team/:id/enable`                    | `TeamMember` back to `active` (or `invited` if never joined); 409 `INVALID_STATE` when not disabled                                                                                                                                                                                                                                                    |
| `POST /settings/team/:id/resend`                    | only while invited; starts the 72 hours again                                                                                                                                                                                                                                                                                                          |
| `DELETE /settings/team/:id/invite`                  | Cancel invite, only while invited (409 otherwise); "Invite cancelled"                                                                                                                                                                                                                                                                                  |
| `POST /settings/team/:id/reassign-leads`            | `ReassignLeadsDto` `{ to_user_id }` (an active member); moves the member's open leads; "<n> open leads moved"                                                                                                                                                                                                                                          |
| `POST /settings/teams`, `PATCH /settings/teams/:id` | `TeamDto`: `name` (1–40, unique), `lead_user_id` (a member, or null), `member_ids` (replaces the members); "Team saved"; no delete                                                                                                                                                                                                                     |
| `GET /settings/roles`                               | `SettingsRole[]`: `id`, `name`, `is_custom`, `is_locked`, `permissions`; needs `roles.manage`                                                                                                                                                                                                                                                          |
| `POST /settings/roles`                              | `CreateRoleDto`: `name` (unique), `permissions`                                                                                                                                                                                                                                                                                                        |
| `PATCH /settings/roles/:id`                         | `name` (unique), `permissions` (the full new list); any role, custom or default, except `is_locked` (409 `INVALID_STATE`); 409 `ALREADY_EXISTS` for a taken name; members of the role get the new permissions on their next request; answers `SettingsRole`                                                                                            |
| `GET /settings/profile`                             | `DealershipProfile`                                                                                                                                                                                                                                                                                                                                    |
