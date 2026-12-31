# Saved filters

The menu with the saved filters of a list, and Save with "Save" (only with saved filters; replaces the one the user
picks) and "Save as new" (asks a name). Used by the leads and the inventory. The page keeps its own filters and passes
them as `view`; without any filter left it shows the whole list again, and the saved filter keeps its own.

Not in the backend yet. Mock: `src/mocks/handlers/saved-filters.handlers.ts`, kept per user in `localStorage` under
`crm-demo:saved-filters:<user_id>`.

| Endpoint                    | Contract                                                                          |
| --------------------------- | --------------------------------------------------------------------------------- |
| `GET /saved-filters?list=`  | `leads` or `inventory`: `id`, `name`, `visibility` (`private`) and the view below |
| `POST /saved-filters`       | `{ list, name }` and the view; 409 `ALREADY_EXISTS` for a name taken in that list |
| `PATCH /saved-filters/:id`  | `name`, the view, or both                                                         |
| `DELETE /saved-filters/:id` | Null                                                                              |

The view of `leads`: `tab`, `filters`, `sort`. The view of `inventory`: `filters` (`tab` for the status, `condition` and
the ranges `min_days` … `max_km`) and `sort` or null; the words of the search are not saved.
