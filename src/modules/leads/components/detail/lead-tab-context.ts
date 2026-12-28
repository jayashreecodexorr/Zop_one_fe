import { createContext, useContext } from 'react';
import type { OpenLeadTab } from './lead-detail.types';

/** Opens another tab of the lead page; undefined outside of it. */
export const LeadTabContext = createContext<OpenLeadTab | undefined>(undefined);

export const useOpenLeadTab = (): OpenLeadTab | undefined => useContext(LeadTabContext);
