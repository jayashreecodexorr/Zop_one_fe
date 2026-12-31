# Inventory

The stock that the DMS owns. The CRM only shows it: there is no add, edit or delete here.
Every user with `inventory.view` sees all their locations (no `?store_id`).

The list, summary and detail come from the backend. The mock answers only `GET /inventory/:id` of its own demo ids (`veh_001`), which the demo leads use:
`src/mocks/data/vehicles.data.ts`, `src/mocks/data/inventory-detail.data.ts` and
`src/mocks/handlers/inventory.handlers.ts`. The backend does not send `photo_count` and `readiness`
yet, and `checks` and `disclosures` are null: the page shows a dash, as it does for a part of `spec` or `pricing` the
DMS did not send. The photo count comes from `photos`.

## Endpoints

| Endpoint                                 | Contract                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /inventory`                         | All optional: `availability` (`in_stock`, `in_transit`, `sold`; none is all), `is_available` (true: in stock or in transit, not sold; the Vehicle of interest search of Create/Edit Lead), `condition` (`new`, `used`), `make`, `search`, `min_days`/`max_days`, `min_price`/`max_price`, `min_km`/`max_km`, `sort`, `page`, `limit` (25, 50, 100; the UI asks 100 first; at most 100). Returns `PaginatedList<Vehicle>` |
| `GET /inventory/summary`                 | `InventorySummary`: `total`, `in_stock`, `in_transit`, `sold_not_delivered`, `over60`, `over90`, `is_connected`                                                                                                                                                                                                                                                                                                          |
| `GET /inventory/:id`                     | `VehicleDetail`: the `Vehicle` plus `photos`, `checks`, `spec`, `pricing`, `disclosures`, `leads`, `timeline`, `carfax_url`. 404 when the id is not known                                                                                                                                                                                                                                                                |
| `POST /imports/preview`, `POST /imports` | the import wizard (page `/inventory/import`) with `type=inventory`; see `src/modules/imports/README.md`                                                                                                                                                                                                                                                                                                                  |

`GET` and `POST /inventory/sync` are not used: the page has no Refresh and shows no sync time; the DMS syncs on its own.

## Rules

- **`odometer_km`** is null when the DMS did not send it; the page shows a dash. The names of `availability` come from `GET /leads/options`.

- **search** matches the stock number, VIN, year, make, model and trim, without case.
- **sort** is `days_in_stock`, `advertised_price`, `odometer_km`, `year`, `created_at` or `updated_at` (last change from the DMS); a leading `-` sorts high to low. With no sort: newest first.
- **Ranges** (`min_days`…`max_km`) are whole numbers ≥ 0 and include both ends; a min above its max is 400 VALIDATION_ERROR. 90+ days is `min_days=90` alone. `over60` and `over90` use the same day count.
- **Counts:** `sold_not_delivered` counts sold vehicles that are not delivered yet. A delivered vehicle leaves the inventory. `total` also counts reserved and unavailable vehicles.
- **`sub_status`** is the DMS text under the status, for example "Available for sale", "At auction", "Pending delivery" or "Arriving Dec 28".
- **`readiness`** runs from 0 to 100, in 25-point steps: photos, price, inspection, live on the website (`checks` has the four parts).
- **`lead_count` and `leads`** are the CRM's leads (open and closed) that have this vehicle in their vehicle interest. In `leads`, the newest activity comes first; `journey_stage` is the code of the journey step and `journey_label` its name.
- **`photos`** holds every photo URL ZOP has, the cover first; `photo_count` is its length.
- **`timeline`** is newest first. `kind` is `synced`, `price`, `lead` or `sold`.
- **`spec`**: `vehicle_type` (for example New, Used, Certified; empty when none), `body_style`, `doors`, `displacement` (litres), `cylinders`, `engine`, `transmission`, `drivetrain`, `seats`, `fuel_type`, `interior_colour`, `location`.
- **`pricing`**: `special_price` (null when none), `is_price_hidden` (hidden on the website), `has_financing`, `has_financing_special`.
- **`website_url`** (on every `Vehicle`, list rows too) is the vehicle on the dealership website, null while it is not live; the list Web column opens it in a new tab. `is_live` is gone from `Vehicle`; `checks.isLive` stays. **`carfax_url`** is the Carfax report, null when there is none.
- **Page:** a row opens `/inventory/:id` (no drawer). Tabs: General, Disclosures, Media, Inspection, Leads, Timeline. ‹ › walk the rows the list showed; the frontend keeps that order itself.
- **List page and URL:** the filters live in the URL, `/inventory?status=…&search=…&min_days=…&max_days=…&min_price=…&max_price=…&min_km=…&max_km=…&condition=…` (no `status` is every vehicle), and the page sends only the ones set. `sort` and `saved` (the id of the open saved filter, never sent to the API) are there too. A refresh opens every vehicle again; the way back from a vehicle shows the list as it was (`use-first-list.ts`). "All inventory" opens the saved filters and Save keeps the filters and the sort: see the module `saved-filters`. The header search fills `search` on this page (300 ms after typing stops, no results list below it) and empties when the user leaves. The filter button opens Status (In stock, In transit, Reserved, Sold, Unavailable), Days in stock (Any, 0–30, 31–60, 61–90, 60+, 90+), Price, Odometer and Condition with Apply and Reset; its badge counts the filters in use, and each one is a chip above the table. The six number cards only show counts; they are not clickable.
- **No inventory:** while the dealership has no vehicle, `GET /inventory/summary` returns `is_connected: false` and the page shows only "No inventory" and the Import button.

## Leads link

`GET /leads?inventory_vehicle_id=<id>` lists the leads that want one vehicle. The lead count in the inventory opens `/leads?vehicle=<id>`.
