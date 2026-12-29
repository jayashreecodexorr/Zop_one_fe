import type { DemoAccount } from './auth.types';

/** The logins of the static demo. They work only in the browser's mock, never on the backend. */
export const DEMO_ACCOUNTS = [
  { key: 'owner', name: 'Harpreet Gill', role: 'Owner', email: 'harpreet@cardora.example' },
  { key: 'manager', name: 'Priya Nair', role: 'Sales Manager', email: 'priya@cardora.example' },
  { key: 'sales', name: 'Devin Singh', role: 'Sales', email: 'devin@cardora.example' },
  { key: 'bdc', name: 'Sam Ortiz', role: 'BDC', email: 'sam@cardora.example' },
  { key: 'reception', name: 'Mia Lopez', role: 'Receptionist', email: 'mia@cardora.example' },
  { key: 'admin', name: 'Arjun', role: 'Super Admin', email: 'arjun@zop1.example' },
] as const satisfies readonly DemoAccount[];

export const DEMO_PASSWORD = 'demo1234';
