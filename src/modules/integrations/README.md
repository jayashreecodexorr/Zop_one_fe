# Integrations

Routes: `/integrations` shows a card per provider with tabs All, Lead sources (Meta Ads, Website forms, Google Ads, WhatsApp, Gmail), Calls & SMS (Twilio), DMS and partners;
`/integrations/<provider>` (for example `/integrations/meta-lead-ads`) shows one provider, full width. Needs
`integrations.manage`.

- DMS and partners tab: the Partner API with its own tabs API keys, API list and Activity log; ZOP DMS has no card or
  page. See `partner-api/README.md`.
- Every integration keeps its Activity log on its own page (website forms: Websites | Activity log), with the shared
  request table and drawer of `partner-api/components`.
- Every other provider starts **Not connected**: no switch, only Connect and what is needed. Connecting turns it on at
  once; then it has the On/Off switch and Disconnect (in the ⋯ menu, with a confirm). Disconnect stops new data; what is
  already in the CRM stays.

- Website forms: no sign-in; each website gets its own key; see `website-forms/README.md`.

ADF email leads and AutoTrader are taken out for now (not in `IntegrationKey`); they come back later.

## Connect

Sign-in providers (Meta Ads, WhatsApp, Gmail) connect on the provider's own page (OAuth):

1. Connect shows what the CRM gets, then `GET /integrations/:key/connect-url` → `{ url }`; the browser goes there.
   - Meta Ads: Facebook Login with `pages_show_list`, `leads_retrieval`, `pages_manage_metadata`.
   - WhatsApp: Meta Embedded Signup (WhatsApp Business Platform, Cloud API).
   - Gmail: Google sign-in with the Gmail read and send scopes.
2. The provider sends the user back to the backend (`/integrations/:key/callback`), which keeps the tokens (encrypted,
   never sent to the UI) and redirects to `/integrations/<provider>?connect=choose`.
3. The UI opens the choice: `GET /integrations/:key/options` → `ConnectOption[]` (`id`, `name`, `detail`): Facebook
   pages, WhatsApp numbers, or the Gmail address.
4. `POST /integrations/:key/connect` `{ option_id }` → the provider, `connected` and `is_enabled: true`, `account` = the
   option's name. The backend then subscribes: the page's `leadgen` webhook, the number's message webhook, Gmail
   `watch` (renewed every 7 days by a daily cron).

Gmail is per user: `GET /integrations` sends the signed-in user's own Gmail, and connect or disconnect act on it.
Users without `integrations.manage` will connect theirs from a "My Gmail" entry later.

Website forms has its own page (Connect opens it). The other providers still take a typed account: `POST /integrations/:key/connect` `{ account }`; their own flows
come later.

Data comes by webhooks while a provider is on; nothing polls. A cron only refreshes tokens and renews Gmail `watch`.

## API contract

Types: `integrations.types.ts`.

| Endpoint                             | Data                                                                                                                 |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `GET /integrations`                  | every provider: `key`, `status` (connected, not_connected, error), `is_enabled`, `account`, `last_event_at`, `error` |
| `PATCH /integrations/:key`           | `is_enabled`; only for a connected provider (409 `INVALID_STATE` otherwise)                                          |
| `GET /integrations/:key/connect-url` | `{ url }`; only for meta_lead_ads, whatsapp, gmail                                                                   |
| `GET /integrations/:key/options`     | `ConnectOption[]` after the sign-in                                                                                  |
| `POST /integrations/:key/connect`    | `ConnectDto`: `{ option_id }` (sign-in providers) or `{ account }` (the others); turns it on                         |
| `POST /integrations/:key/disconnect` | `not_connected`, off, `account` null; refused for partner_api (revoke its keys instead)                              |

The inventory import wizard uses the shared import: see `src/modules/imports/README.md` (`type=inventory`).
