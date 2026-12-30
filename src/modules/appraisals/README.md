# Appraisals

The Appraisals tab of a lead. A lead can have several appraisals, one for each of the customer's vehicles. The picker shows them by reference (AP-1042). The types live in `appraisals.types.ts`. The codes come from page 19 of the field dictionary.

## Endpoints

Every endpoint is on the backend. A demo lead (`lead-1`, opened from Home, the calendar or Conversations) has no data here; the tab says so. Picking `accepted` without an accepted offer, or `offer_given` without any offer, opens the offer dialog. Every endpoint answers with the whole `Appraisal`. The global `?store_id` applies to all of them.

| Method | Path                                     | Body                 | Notes                                                                                                               |
| ------ | ---------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------- |
| GET    | `/leads/:id/appraisals`                  | —                    | `Appraisal[]`, newest last                                                                                          |
| POST   | `/leads/:id/appraisals`                  | `CreateAppraisalDto` | starts at `new_request`; the appraiser is the current user                                                          |
| PATCH  | `/appraisals/:id`                        | `UpdateAppraisalDto` | `status_code: 'accepted'` without an accepted offer → 400                                                           |
| POST   | `/appraisals/:id/offers`                 | `OfferDto`           | an accepted offer declines the earlier accepted one and sets the status to `accepted`; any other sets `offer_given` |
| POST   | `/appraisals/:id/photos`                 | form-data `file`     | `?view_code=` the side it shows; the first photo is the main one                                                    |
| POST   | `/appraisals/:id/documents`              | form-data `file`     | `?category=`; `lien_payoff_statement` for a lien                                                                    |
| DELETE | `/appraisals/:id/documents/:document_id` | —                    |                                                                                                                     |
| POST   | `/appraisals/:id/notes`                  | `{ body }`           | 1–1000 characters; newest first                                                                                     |

Changes need `leads.update` (403). A lead outside the user's view → 404.

## Forms

- Edit appraisal: the vehicle and its valuation.
- The pencil of Ownership & lien: `liens`, sent as the whole list. Financed or leased needs the lender; No lien needs a vehicle owned outright; Verified needs the payoff amount, its date and the payoff statement.
- The pencil of Vehicle condition: conditions, tires, brakes, warning lights, painted or repaired parts, accidents and reconditioning.
- Add photos: one or more photos of one side; several photos of one side are numbered (Damage 1, Damage 2). It also removes photos.

## Computed by the server

- `accepted_value`: the amount of the accepted offer, or null.
- `total_payoff`: the sum of the lien payoffs. It is 0 with no lien, and null while any lien is pending or disputed.
- `net_equity`: `accepted_value - total_payoff`. It may be negative, and it is null when either value is null.
- Offer expiry on screen: the `expires_on` of the accepted offer, or else of the latest offer.
