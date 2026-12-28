# Partner API (ZOP DMS)

No page of its own: it is the **DMS and partners** tab of `/integrations`, with tabs API keys (stats and keys), API list
(each partner API opens its description and answer) and Activity log. Needs `integrations.manage`; Create, Rotate,
Revoke and the switch check `useCan('integrations.manage')` too. The full key lives only in the banner state of
the API keys tab: never in storage, logs or the cache.

## API contract

Types: `partner-api.types.ts`. Paths start with `/integrations/partner-api`, except new keys: `POST /integrations/generate-key`.

| Endpoint                          | Data                                                                                                                                                                                                                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                           | `{ is_enabled }`                                                                                                                                                                                                                                                                         |
| `PATCH /`                         | `{ is_enabled }`; off keeps the keys, but every partner request gets 403. `GET /integrations` shows partner_api `connected` while on                                                                                                                                                     |
| `GET /keys`                       | `ApiKey[]`: `id`, `name`, `prefix` (14 chars), `last_four`, `scopes`, `created_at`, `created_by`, `last_used_at`, `expires_at` (null = never), `status` (active, revoked, expired). Working keys first, newest first                                                                     |
| `POST /integrations/generate-key` | `CreateApiKeyDto`: `name` (1–80), `scopes` (1+ of leads, customers, inventory, deals), `expires_in_days` (null, 90, 365). 201 `CreatedApiKey` (`key` + `ApiKey`): the only time the full key is sent; keep only a hash. Key starts `pk_`; there is no live or test environment (removed) |
| `POST /keys/:id/rotate`           | 201 `CreatedApiKey` with the same settings; the old key gets `expires_at` = now + 24 h. 409 INVALID_STATE for a revoked or expired key                                                                                                                                                   |
| `POST /keys/:id/revoke`           | `ApiKey`, stops at once (401 after). 409 INVALID_STATE when already revoked                                                                                                                                                                                                              |
| `GET /stats`                      | `PartnerStats`: `requests_today`, `success_rate` (percent, 24 h), `failed_count` (24 h), `last_request_at`                                                                                                                                                                               |
| `GET /requests`                   | `page`, `limit`, `status` (success = below 400, failed), `path`, `key_id`, `from`, `to` (YYYY-MM-DD), `search` (path, result, last 4); rows `ApiRequestLog`, newest first                                                                                                                |
| `GET /requests/:id`               | `ApiRequestDetail`: + `headers` (Authorization masked as prefix…last4), `request_body` (null for GET), `response_body`                                                                                                                                                                   |

Partner endpoints (ZOP calls them with `Authorization: Bearer <key>`), listed on the Overview from `partner-api-docs.constants.ts`.
All are POST and none asks for a location: a key belongs to one dealership, which has one location, so all data
lands there.

Every endpoint takes any JSON (dynamic payload), because a partner's fields are not known in advance:

- Any JSON object up to 100 KB (413 above), with the partner's own field names.
- Known fields are found by name, case ignored (aliases below). Missing required ones give 400 `VALIDATION_FAILED`.
- Every other field becomes an extra detail `{ key, value }` on the saved record: nested keys joined with dots
  (`trade_in.mileage`), values as text, arrays as comma lists. At most 50; the rest stay only in the raw copy.
- The whole body is kept as it came in the request log (Activity log), so nothing is lost.
- Extra details are text only: the CRM never runs or renders them as HTML.
- A field mapping screen (partner field → CRM field) comes later.

Shared aliases: phone (`phone`, `mobile`, `mobile_no`, `contact_number`), email (`email`, `email_address`, `mail`),
name (`first_name`, `last_name`, `first_name`, `last_name`, `name`, `full_name`; missing becomes "Unknown").

- `POST /partner/leads`: one lead, JSON or ADF XML (`Content-Type: application/xml`); `/partner/leads/adf` is gone.
  Phone or email required; external_id (`external_id`, `id`, `lead_id`), `vehicles`. 200 `{ lead_id, is_duplicate }`;
  a duplicate makes no second lead. Extras show on the lead page (`GET /leads/:id` → `extra_details`).
- `POST /partner/customers`: one customer. Phone or email required; external_id (`external_id`, `id`, `customer_id`),
  address (`address`, `street`, `full_address`). Matched by external_id, then phone or email; 200
  `{ customer_id, is_duplicate }` (true = the match was updated). Extras are saved on the customer as `extra_details`.
- `POST /partner/inventory`: 1 to 500 vehicles, as a plain array or under any one key (`vehicles`, `items`, …).
  Stock number (`stock_number`, `stock`, `stock_no`) or VIN (`vin`, `vin_number`) required; `year`, `make`, `model`,
  `trim` for a new vehicle; price (`price`, `list_price`, `selling_price`); status (`status`, or `sold: true`).
  Also kilometres (`kilometres`, `kilometers`, `mileage`, `odometer`, `km`), colour (`color`, `colour`,
  `exterior_color`), `condition` (new or used words). Without a stock number the VIN becomes the stock number; a
  vehicle matched by VIN keeps its stock number. Items that are not objects, or have neither stock nor VIN, count as
  skipped. A body with two lists, none named `vehicles`, `items`, `inventory` or `data`, gives 400.
  200 `{ created, updated, sold, skipped }`. Extras are saved on the vehicle as `extra_details`. **Built in the
  backend** (with `POST /integrations/generate-key`); the raw body is kept 30 days, 90 for failed calls.
- `POST /partner/deals`: a deal or its new stage. external_id (`external_id`, `id`, `deal_id`) required; lead
  (`lead_id`, `lead_id`, or customer phone or email); stock (`stock_number`, `stock`, `stock_no`, `vin`); stage
  (`stage`, `status`); amount (`amount`, `total`, `sale_price`). The same external_id updates it; 200
  `{ deal_id, stage }`. Extras are saved on the deal as `extra_details`.
- Removed: `GET /partner/locations`, `location_id` in every body, the location of a key and the `locations` scope.

Errors 400, 401 (key wrong, revoked or expired), 403 (integration off or scope missing), 429 (60 a minute per key).
`Idempotency-Key` makes retries safe. A key works only for its scopes. Every key writes to real data: there is no sandbox.
