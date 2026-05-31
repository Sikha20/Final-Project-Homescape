/**
 * REDUX SLICE — filterSlice
 *
 * Manages the property search/filter state globally so any component
 * (filter panel, header search, mobile bar) can read or update filters
 * without prop-drilling or duplicating state.
 *
 * URL params remain the source of truth for shareable links;
 * this slice is the runtime state mirror used to drive the UI.
 */

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store";

export type SortOrder = "asc" | "desc" | "";

export interface FilterState {
  location:     string;
  category:     string;
  noOfRooms:    string;
  noOfBathrooms: string;
  sort:          SortOrder;
}

const initialState: FilterState = {
  location:      "",
  category:      "",
  noOfRooms:     "",
  noOfBathrooms: "",
  sort:          "",
};

const filterSlice = createSlice({
  name: "filter",
  initialState,
  reducers: {
    setLocation(state, action: PayloadAction<string>) {
      state.location = action.payload;
    },
    setCategory(state, action: PayloadAction<string>) {
      state.category = action.payload;
    },
    setNoOfRooms(state, action: PayloadAction<string>) {
      state.noOfRooms = action.payload;
    },
    setNoOfBathrooms(state, action: PayloadAction<string>) {
      state.noOfBathrooms = action.payload;
    },
    setSort(state, action: PayloadAction<SortOrder>) {
      state.sort = action.payload;
    },
    /** Apply all filters from URL search params on page load. */
    hydrateFromParams(state, action: PayloadAction<Partial<FilterState>>) {
      Object.assign(state, action.payload);
    },
    /** Reset every filter to its default value. */
    clearFilters() {
      return initialState;
    },
  },
});

export const {
  setLocation,
  setCategory,
  setNoOfRooms,
  setNoOfBathrooms,
  setSort,
  hydrateFromParams,
  clearFilters,
} = filterSlice.actions;

// Selectors
export const selectFilter         = (state: RootState) => state.filter;
export const selectActiveFilterCount = (state: RootState) =>
  [state.filter.location, state.filter.category, state.filter.noOfRooms,
   state.filter.noOfBathrooms, state.filter.sort].filter(Boolean).length;

export default filterSlice.reducer;
