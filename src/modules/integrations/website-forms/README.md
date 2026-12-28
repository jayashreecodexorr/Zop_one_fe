# Website forms

Route `/integrations/website-forms`, with tabs Websites and Activity log. Nothing changes on the website: its own server (or a form tool's webhook) sends
each form to the CRM. Each website has its own key, so a dealer group can add any number of websites and every lead
shows where it came from. Needs `integrations.manage`.

- Website forms is **connected** while at least one website has a working key; the first website turns it on.
- Activity log: every form any website sent, newest first; failed ones in red with the reason. View log on a website
  opens it with only that website (a chip clears it). A row opens the body as it came and the answer.
- A website is `waiting` until its first lead, then `receiving`; `revoked` keys stay in the list, grey, last.
- No host is written in the frontend: the endpoint shown comes from `NEXT_PUBLIC_API_URL`, and the webhook link is
  the `webhook_url` the backend sends (built from its `PUBLIC_URL`).
- The key and the webhook link show once, right after Add website (only a hash is kept).

## Admin API

Types: `website-forms.types.ts`. Paths start with `/integrations/website-forms`.

| Endpoint                 | Data                                                                                                                                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /sites`             | `page`, `limit`, `search` (name, domain); `PaginatedList<WebsiteSite>`: `id`, `name`, `domain`, `prefix` (14), `last_four`, `leads_count`, `last_lead_at`, `created_at`, `status`. Working first, newest first                                                                  |
| `POST /sites`            | `CreateSiteDto` (`name` 1–80, `domain` without https://). 201 `CreatedSite` = site + `key` (`wf_…`) + `webhook_url`. 409 `ALREADY_EXISTS` when the domain already has a working key                                                                                             |
| `POST /sites/:id/test`   | sends a sample lead through the key; `{ lead_id }`; the website becomes `receiving`                                                                                                                                                                                             |
| `POST /sites/:id/revoke` | the key stops at once; leads already in the CRM stay                                                                                                                                                                                                                            |
| `GET /requests`          | `page`, `limit`, `site_id`, `status` (success = below 400, failed), `from`, `to` (YYYY-MM-DD), `search` (result, domain, name, phone or email in the body); `PaginatedList<FormRequestLog>` = `ApiRequestLog` + `site_id`, `site_domain`, newest first. Kept 30 days, failed 90 |
| `GET /requests/:id`      | `FormRequestDetail`: + `headers` (key masked), `request_body` as it came, `response_body`                                                                                                                                                                                       |

## Intake API (called by the website's server)

- `POST /forms/leads` with `Authorization: Bearer wf_…`, or the webhook link `POST /forms/leads?key=wf_…` for form tools
  that cannot set headers (WordPress, Webflow, Zapier, Make).
- Body: any JSON up to 100 KB, the same rules as `POST /partner/leads`: phone or email required (aliases), every other
  field becomes `extra_details`, the raw body is kept. Answer 200 `{ lead_id, is_duplicate }`.
- The lead gets source Website, the website's name and domain, the page URL and `utm_*` when sent.
- A wf key can only create leads, and only for its own website. 401 for a wrong or revoked key, 403 while Website forms
  is off, 413 above 100 KB, 429 above 60 a minute per key. `Idempotency-Key` (the form's own submission id) stops
  duplicates on retry.
- Advice for developers: send it in the background after saving the form, so the visitor never waits for the CRM.
