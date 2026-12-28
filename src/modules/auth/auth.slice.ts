import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { tokenRefreshed } from '@/services/token-refreshed';
import { authApi } from './auth.api';
import type { AuthState } from './auth.types';

const initialState: AuthState = { accessToken: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const { login, acceptInvite, startViewSession, endViewSession } = authApi.endpoints;
    builder
      .addCase(tokenRefreshed, (state, { payload }) => {
        state.accessToken = payload;
      })
      .addMatcher(
        isAnyOf(
          login.matchFulfilled,
          acceptInvite.matchFulfilled,
          startViewSession.matchFulfilled,
          endViewSession.matchFulfilled,
        ),
        (state, { payload }) => {
          state.accessToken = payload.access_token;
        },
      );
  },
});

export const authReducer = authSlice.reducer;
