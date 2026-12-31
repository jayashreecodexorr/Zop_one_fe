# Pipelines: the sales processes of a dealership

A pipeline is a list of stages in order. Every lead is in one stage of one pipeline. The lead status (19 values) is
separate from the stage.

Mock: `src/mocks/data/pipelines.data.ts`. Nothing of this exists in the backend yet.

## On every lead of `GET /leads`

| Field             | Value                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------- |
| `pipeline`        | `{ id, name }`                                                                        |
| `stage`           | `{ id, name, order, type }`; `type` is `open`, `won` or `lost`                        |
| `stage_count`     | Stages without the lost ones                                                          |
| `owner`           | `{ id, name }` or null                                                                |
| `secondary_owner` | `{ id, name }` or null; never the same person as the owner                            |
| `follow_up`       | Array of `overdue`, `no_next_action`, `missed_appointment`; empty when nothing is due |

## Rules

- `default_rule.purchase_type` picks the pipeline of a new lead; without a match it is the one with `is_default`.
- A stage with an `auto_rule` ticks itself when that work is done; the staff ticks the others.
- Status Sold or Acquired moves the lead to the won stage, and Junk Lead, Bought Elsewhere and Not Qualified to the
  lost stage. In a pipeline without such a stage the lead stays where it is; only its status changes.
- The dealership always has one default pipeline. A purchase type belongs to one pipeline: the one saved last takes it.
- A dealership starts with the pipeline **Standard**: Created, Contacted, Appt., Visit, Test Drive, Numbers, Sold.
- A pipeline needs one stage; won and lost stages are optional. The lead form
  offers the stage with the rule `first_contact` (Contacted) first, else the first open stage.
- The auto rules are a fixed list (`STAGE_AUTO_RULES`). One rule belongs to one stage of a pipeline.
- When a stage is deleted, its leads stand at the furthest stage their work reached.

## Endpoints

Changes need `pipelines.manage` (owner, GM and sales manager by default); everyone with `leads.view` can read.

| Endpoint                      | Contract                                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `GET /pipelines?module=leads` | `Pipeline[]` with `stages` and `leads_count`                                                   |
| `POST /pipelines`             | `SavePipelineDto`; a stage with `id: null` is new. 409 `ALREADY_EXISTS` for a taken name       |
| `PATCH /pipelines/:id`        | The same body; `stages` replaces the list, its order is the order. The default cannot be unset |
| `DELETE /pipelines/:id`       | `{ move_to_pipeline_id }`, needed when it has leads. The default is 409 `INVALID_STATE`        |

## Journey line of a lead

`journey` of a lead is its pipeline without the lost stages: `{ code (stage id), label, state, is_manual, auto_rule }`.
A manual stage is ticked with `PATCH /leads/:id` `{ journey_step: { code, is_done } }`; an auto stage answers 409.
Passed manual stages that nobody ticked are `skipped`. The log keeps the work (`visit`), found by `auto_rule`.
