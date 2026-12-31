import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  LeadFilters,
  LeadLinkFilters,
  LeadSortKey,
  LeadsPreset,
  LeadsState,
  LeadsView,
  LeadsViewChoice,
  LeadTab,
} from './leads.types';
import { DEFAULT_SORT, hasFilters, nextSortOf } from './lead-filters.utils';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';

const initialState: LeadsState = {
  tab: 'all',
  filters: {},
  linkFilters: {},
  sort: DEFAULT_SORT,
  view: 'list',
  page: 1,
  limit: DEFAULT_PAGE_SIZE,
  savedFilterId: null,
  isReady: false,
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
      // Without any filter left it is "All leads" again, not the saved filter
      if (!hasFilters(state.filters)) state.savedFilterId = null;
      state.page = 1;
    },
    linkFilterCleared: (state, { payload }: PayloadAction<keyof LeadLinkFilters>) => {
      delete state.linkFilters[payload];
      state.page = 1;
    },
    presetApplied: (state, { payload }: PayloadAction<LeadsPreset>) => ({
      ...state,
      ...payload,
      savedFilterId: null,
      isReady: true,
      page: 1,
    }),
    /** Opens a saved filter, or "All leads"; what came with a link goes away. */
    viewOpened: (state, { payload }: PayloadAction<LeadsViewChoice>) => ({
      ...state,
      ...payload,
      linkFilters: {},
      isReady: true,
      page: 1,
    }),
    /** The filter in the bar was saved; the list stays as it is. */
    viewSaved: (state, { payload }: PayloadAction<string>) => {
      state.savedFilterId = payload;
    },
    sortToggled: (state, { payload }: PayloadAction<LeadSortKey>) => {
      state.sort = nextSortOf(state.sort, payload);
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
  linkFilterCleared,
  presetApplied,
  viewOpened,
  viewSaved,
  sortToggled,
  viewChanged,
  pageOpened,
  limitChanged,
} = leadsSlice.actions;
export const leadsReducer = leadsSlice.reducer;
