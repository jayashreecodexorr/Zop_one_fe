import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

const worker = setupWorker(...handlers);
let started: ReturnType<typeof worker.start> | undefined;

/** Starts once. In development React runs effects twice, and a second start is an error. */
export const startMockApi = () =>
  (started ??= worker.start({ onUnhandledFrame: 'bypass', quiet: true }));
