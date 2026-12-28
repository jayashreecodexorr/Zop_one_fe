import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '@/services/base-api';
import { rootReducer } from './root-reducer';

/** A new store per browser session; on the server a shared store would mix users. */
export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });
