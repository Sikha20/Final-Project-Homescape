"use client";

/**
 * REDUX PROVIDER
 *
 * Wraps the app in the Redux store. Must be a Client Component
 * because Redux context uses React context under the hood.
 * Placed at the root layout so the store is available everywhere.
 */

import { Provider } from "react-redux";
import { store }    from "./index";

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}
