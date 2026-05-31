/**
 * REDUX SLICE — wishlistSlice
 *
 * Manages the user's client-side property wishlist (saved/favourited properties).
 * Persisted to localStorage so it survives page refreshes.
 *
 * This is a genuinely client-side concern — no server roundtrip needed —
 * making it an ideal Redux use case.
 */

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store";

export interface WishlistItem {
  id:       string;
  location: string;
  category: string;
  price:    number;
  image:    string;
}

export interface WishlistState {
  items: WishlistItem[];
}

const STORAGE_KEY = "homescape_wishlist";

function loadFromStorage(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WishlistItem[]) : [];
  } catch {
    return [];
  }
}

function saveToStorage(items: WishlistItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: (): WishlistState => ({ items: loadFromStorage() }),
  reducers: {
    addToWishlist(state, action: PayloadAction<WishlistItem>) {
      const exists = state.items.some((i) => i.id === action.payload.id);
      if (!exists) {
        state.items.push(action.payload);
        saveToStorage(state.items);
      }
    },
    removeFromWishlist(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
      saveToStorage(state.items);
    },
    toggleWishlist(state, action: PayloadAction<WishlistItem>) {
      const idx = state.items.findIndex((i) => i.id === action.payload.id);
      if (idx >= 0) {
        state.items.splice(idx, 1);
      } else {
        state.items.push(action.payload);
      }
      saveToStorage(state.items);
    },
    clearWishlist(state) {
      state.items = [];
      saveToStorage([]);
    },
  },
});

export const { addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist } =
  wishlistSlice.actions;

// Selectors
export const selectWishlist      = (state: RootState) => state.wishlist.items;
export const selectWishlistCount = (state: RootState) => state.wishlist.items.length;
export const selectIsWishlisted  = (id: string) => (state: RootState) =>
  state.wishlist.items.some((i) => i.id === id);

export default wishlistSlice.reducer;
