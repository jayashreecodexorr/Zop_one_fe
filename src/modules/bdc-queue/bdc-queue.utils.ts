import { SMS_TEMPLATE } from './bdc-queue.constants';
import type { QueueItem } from './bdc-queue.types';

/** The suggested SMS with the customer's first name, the agent, the location and the vehicle. */
export const smsFor = (item: QueueItem, agent: string): string =>
  SMS_TEMPLATE.replace('{first}', item.customer.split(' ')[0] ?? item.customer)
    .replace('{agent}', agent.split(' ')[0] ?? agent)
    .replace('{location}', item.location)
    .replace('{vehicle}', item.vehicle?.name ?? 'vehicle');
