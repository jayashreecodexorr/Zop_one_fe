import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { baseApi } from '@/services/base-api';
import type { WorkspaceState } from './workspace.types';

const initialState: WorkspaceState = { location_id: null };

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    locationChanged: (state, { payload }: PayloadAction<string | null>) => {
      state.location_id = payload;
    },
  },
  // A new login clears all data, so the next user starts on their own default location
  extraReducers: (builder) => {
    builder.addMatcher(baseApi.util.resetApiState.match, () => initialState);
  },
});

export const { locationChanged } = workspaceSlice.actions;
export const workspaceReducer = workspaceSlice.reducer;
