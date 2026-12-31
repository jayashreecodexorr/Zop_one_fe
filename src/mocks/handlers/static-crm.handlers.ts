import { appraisalsHandlers } from './appraisals.handlers';
import { creditHandlers } from './credit.handlers';
import { importsHandlers } from './imports.handlers';
import { quoteHandlers } from './quote.handlers';
import { receiptsHandlers } from './receipts.handlers';
import { staticInventoryHandlers } from './static-inventory.handlers';
import { staticLeadRecordsHandlers } from './static-lead-records.handlers';
import { staticLeadsHandlers } from './static-leads.handlers';
import { vehicleInterestsHandlers } from './vehicle-interests.handlers';

/** The modules that are connected to the backend; only the static demo still needs their mock. */
export const staticCrmHandlers = [
  ...staticLeadRecordsHandlers,
  ...staticLeadsHandlers,
  ...staticInventoryHandlers,
  ...importsHandlers,
  ...vehicleInterestsHandlers,
  ...appraisalsHandlers,
  ...creditHandlers,
  ...receiptsHandlers,
  ...quoteHandlers,
];
