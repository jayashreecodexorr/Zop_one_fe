# BDC Queue

Route `/bdc-queue`. With `bdcQueue.work` (BDC, Sales) the user works their own queue: list on the left, a focus card
with Call now (dialer), SMS, email, Book, a text template and outcome chips. Without it but with `bdcQueue.view`
(Sales Manager, Owner) the page is a read-only monitor of the location with Reassign.

## API contract

Follows `?store_id`. Types: `bdc-queue.types.ts`.

| Endpoint                            | Data                                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| `GET /bdc-queue`                    | query `filter` (`all`, `new`, `overdue`, `retry`); returns `items` (`QueueItem`) and `counts`  |
| `POST /bdc-queue/:lead_id/outcome`  | `outcome`; no answer and voicemail come back later (up to 3 tries), the others leave the queue |
| `POST /bdc-queue/:lead_id/reassign` | `worker_id`; needs `leads.assign`                                                              |
