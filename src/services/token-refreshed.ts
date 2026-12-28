import { createAction } from '@reduxjs/toolkit';

/** In its own file, because base-api sends it and the auth slice, which uses base-api, reads it. */
export const tokenRefreshed = createAction<string>('auth/tokenRefreshed');
