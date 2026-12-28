import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  LeadFilters,
  LeadSortKey,
  LeadsPreset,
  LeadsState,
  LeadsView,
  LeadTab,
} from './leads.types';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';

const initialState: LeadsState = {
  tab: 'all',
  filters: {},
  view: 'list',
  page: 1,
  limit: DEFAULT_PAGE_SIZE,
};

const leadsSlice = createSlice({
  name: 'leads',
  initialState,
  reducers: {
    tabChanged: (state, { payload }: PayloadAction<LeadTab>) => {
      state.tab = payload;
      state.page = 1;
    },
    filterChanged: (state, { payload }: PayloadAction<LeadFilters>) => {
      state.filters = { ...state.filters, ...payload };
      state.page = 1;
    },
    presetApplied: (state, { payload }: PayloadAction<LeadsPreset>) => ({
      ...state,
      ...payload,
      page: 1,
    }),
    /** Ascending, then descending, then the normal order again. */
    sortToggled: (state, { payload }: PayloadAction<LeadSortKey>) => {
      if (state.sort === payload) state.sort = `-${payload}`;
      else state.sort = state.sort === `-${payload}` ? undefined : payload;
      state.page = 1;
    },
    viewChanged: (state, { payload }: PayloadAction<LeadsView>) => {
      state.view = payload;
    },
    pageOpened: (state, { payload }: PayloadAction<number>) => {
      state.page = payload;
    },
    limitChanged: (state, { payload }: PayloadAction<number>) => {
      state.limit = payload;
      state.page = 1;
    },
  },
});

export const {
  tabChanged,
  filterChanged,
  presetApplied,
  sortToggled,
  viewChanged,
  pageOpened,
  limitChanged,
} = leadsSlice.actions;
export const leadsReducer = leadsSlice.reducer;
