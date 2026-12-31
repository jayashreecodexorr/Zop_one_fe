import { combineReducers } from '@reduxjs/toolkit';
import { authReducer } from '@/modules/auth/auth.slice';
import { inventoryReducer } from '@/modules/inventory/inventory.slice';
import { leadsReducer } from '@/modules/leads/leads.slice';
import { workspaceReducer } from '@/modules/workspace/workspace.slice';
import { baseApi } from '@/services/base-api';

export const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  auth: authReducer,
  inventory: inventoryReducer,
  leads: leadsReducer,
  workspace: workspaceReducer,
});
