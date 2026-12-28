import { combineReducers } from '@reduxjs/toolkit';
import { authReducer } from '@/modules/auth/auth.slice';
import { leadsReducer } from '@/modules/leads/leads.slice';
import { workspaceReducer } from '@/modules/workspace/workspace.slice';
import { baseApi } from '@/services/base-api';

export const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  auth: authReducer,
  leads: leadsReducer,
  workspace: workspaceReducer,
});
