import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { InventoryState } from './inventory-filters.types';

const initialState: InventoryState = { query: '', isOpened: false };

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    /** Remembers the list, so the way back from a vehicle shows it as it was. */
    listKept: (_state, { payload }: PayloadAction<string>) => ({ query: payload, isOpened: true }),
  },
});

export const { listKept } = inventorySlice.actions;
export const inventoryReducer = inventorySlice.reducer;
