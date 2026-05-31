/**
 * REDUX STORE — root configuration
 *
 * Combines all slices. Import `useAppDispatch` and `useAppSelector`
 * everywhere in the app instead of the raw hooks — they are typed.
 */

import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import filterReducer   from "./slices/filterSlice";
import wishlistReducer from "./slices/wishlistSlice";

export const store = configureStore({
  reducer: {
    filter:   filterReducer,
    wishlist: wishlistReducer,
  },
});

export type RootState    = ReturnType<typeof store.getState>;
export type AppDispatch  = typeof store.dispatch;

/** Typed dispatch hook — use this instead of plain useDispatch. */
export const useAppDispatch = () => useDispatch<AppDispatch>();

/** Typed selector hook — use this instead of plain useSelector. */
export const useAppSelector = <T>(selector: (state: RootState) => T): T =>
  useSelector(selector);
