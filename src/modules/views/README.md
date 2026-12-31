# Views: the columns of a list

Every list (`leads`, `customers`, `inventory`, `appointments`, `users`) shows its rows with one shared table. The columns come
from the API, so a page only says how to draw a cell.

- `ListTable` (this module) loads the columns of a list and shows the loading and error states.
- `DataTable` (`src/shared/components/ui/data-table.tsx`) draws the rows. A key without its own cell is drawn by the
  `type` of its column, so a new custom field needs no code.

Mock: `src/mocks/data/columns.data.ts` and `src/mocks/handlers/views.handlers.ts`. These endpoints do not exist in the
backend yet. The mock keeps the choice in `localStorage` under `crm-demo:columns:<user_id>:<list>`.

## Endpoints

| Endpoint                        | Contract                                                                   |
| ------------------------------- | -------------------------------------------------------------------------- |
| `GET /views/columns?list=leads` | `{ available: TableColumn[], selected: string[] }`; `selected` is in order |
| `PUT /views/columns`            | `{ list, selected }`. Returns the same shape as GET                        |

`TableColumn`: `key`, `label`, `type`, `sortable`, `is_required`, `is_default`, `is_custom`.

## Two places

- **Manage columns** (`TableMenu`, the three dots above every table): the active columns only, put in order by dragging.
- **Customize columns** (Settings): turns every column of a section on or off, for the user. With `dealership.manage` it
  also adds, renames and deletes custom columns, for the whole dealership. No order here.

## Custom columns

A custom column has `is_custom: true`, a `key` of the server and comes after the standard ones. Its
value is filled in the table cell (click, then Enter; Esc cancels).

The custom columns of `leads` are also optional fields of the Create and Edit lead form (section Additional information)
and rows of Lead Details, also when the user turned the column off in the table. The form sends them as
`custom_values: { [key]: value }` in `POST /leads` and `PATCH /leads/:id`, only the ones that changed.

| Endpoint                            | Contract                                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `POST /views/custom-columns`        | `{ list, label, type }`, type `text`, `number`, `money` or `date`. Returns `TableColumn` |
| `PATCH /views/custom-columns/:key`  | `{ label }`; the type cannot change. Returns `TableColumn`                               |
| `DELETE /views/custom-columns/:key` | Deletes its values too                                                                   |
| `GET /views/custom-values?list=`    | `{ [row_id]: { [key]: value } }`, values as text                                         |
| `PUT /views/custom-values`          | `{ list, row_id, key, value }`; empty clears                                             |

- A name that the table already has is 409 `ALREADY_EXISTS`; at most 40 characters. A value has at most 100.
- Filling needs `leads.update` (leads, customers), `integrations.manage` (inventory), `appointments.book`
  (appointments) or `users.invite` (users); without it the cell is read-only.
- A new column shows for its creator and for users without a saved choice; others turn it on in Customize columns.

## Rules

- The choice belongs to the logged-in user, not to the dealership.
- Without a saved choice, `selected` holds the columns with `is_default`.
- Required columns always stay in; the server puts a missing one first.
- Unknown and repeated keys are left out.
- An unknown `list` is 400 `VALIDATION_FAILED`.
