/**
 * INTEGRATION TESTS — FilterSection (Redux-connected)
 *
 * FilterSection now reads/writes the Redux filterSlice.
 * Tests wrap the component in a real Redux store so dispatch and
 * selector behaviour is verified end-to-end without mocking the store.
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import filterReducer from "@/store/slices/filterSlice";
import wishlistReducer from "@/store/slices/wishlistSlice";

// Navigation mocks
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter:       jest.fn(),
  useSearchParams: jest.fn(),
  usePathname:     jest.fn(),
}));

import FilterSection from "@/app/(dashboard)/dashboard/_components/FilterProperties";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

/** Build a fresh store per test so state never leaks between tests. */
function makeStore() {
  return configureStore({ reducer: { filter: filterReducer, wishlist: wishlistReducer } });
}

/** Render FilterSection inside a real Redux store. */
function renderFilter(params = "") {
  (useRouter       as jest.Mock).mockReturnValue({ push: mockPush });
  (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams(params));
  (usePathname     as jest.Mock).mockReturnValue("/dashboard");

  const store = makeStore();
  return { ...render(<Provider store={store}><FilterSection /></Provider>), store };
}

beforeEach(() => mockPush.mockClear());

describe("FilterSection — Redux integration tests", () => {

  // ── Renders ────────────────────────────────────────────────────────────────

  test("renders Filters heading", () => {
    renderFilter();
    expect(screen.getAllByText("Filters").length).toBeGreaterThan(0);
  });

  test("renders all five filter controls with accessible labels", () => {
    renderFilter();
    expect(screen.getByLabelText(/Sort By Price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Location/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Property Type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Bedrooms/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Bathrooms/i)).toBeInTheDocument();
  });

  test("renders Apply Filters and Contact Support buttons", () => {
    renderFilter();
    expect(screen.getByText("Apply Filters")).toBeInTheDocument();
    expect(screen.getByText("Contact Support")).toBeInTheDocument();
  });

  test("mobile Filters toggle button is present", () => {
    renderFilter();
    expect(screen.getAllByRole("button", { name: /filters/i }).length).toBeGreaterThan(0);
  });

  // ── Hydration from URL params ──────────────────────────────────────────────

  test("location select hydrates from URL params via Redux", () => {
    renderFilter("location=Kathmandu");
    const select = screen.getByLabelText(/Location/i) as HTMLSelectElement;
    expect(select.value).toBe("Kathmandu");
  });

  test("property type select hydrates from URL params via Redux", () => {
    renderFilter("category=APARTMENT");
    const select = screen.getByLabelText(/Property Type/i) as HTMLSelectElement;
    expect(select.value).toBe("APARTMENT");
  });

  test("sort select hydrates from URL params via Redux", () => {
    renderFilter("sort=desc");
    const select = screen.getByLabelText(/Sort By Price/i) as HTMLSelectElement;
    expect(select.value).toBe("desc");
  });

  test("bedrooms select hydrates from URL params via Redux", () => {
    renderFilter("noOfRooms=3");
    const select = screen.getByLabelText(/Bedrooms/i) as HTMLSelectElement;
    expect(select.value).toBe("3");
  });

  // ── Apply Filters → router.push ────────────────────────────────────────────

  test("Apply Filters serialises location into router.push URL", async () => {
    const user = userEvent.setup();
    renderFilter("location=Pokhara");
    await user.click(screen.getByText("Apply Filters"));
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush.mock.calls[0][0]).toContain("location=Pokhara");
  });

  test("Apply Filters serialises sort into router.push URL", async () => {
    const user = userEvent.setup();
    renderFilter("sort=asc");
    await user.click(screen.getByText("Apply Filters"));
    expect(mockPush.mock.calls[0][0]).toContain("sort=asc");
  });

  test("Apply Filters combines multiple params correctly", async () => {
    const user = userEvent.setup();
    renderFilter("location=Lalitpur&category=HOUSE&noOfRooms=3");
    await user.click(screen.getByText("Apply Filters"));
    const url = mockPush.mock.calls[0][0] as string;
    expect(url).toContain("location=Lalitpur");
    expect(url).toContain("category=HOUSE");
    expect(url).toContain("noOfRooms=3");
  });

  // ── Clear All ──────────────────────────────────────────────────────────────

  test("Clear All calls router.push with just the pathname", async () => {
    const user = userEvent.setup();
    renderFilter();
    await user.click(screen.getAllByText("Clear All")[0]);
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
  });

  test("Clear All resets Redux store filter state", async () => {
    const user = userEvent.setup();
    const { store } = renderFilter("location=Lalitpur&sort=asc");
    // After hydration, store should have the values
    await user.click(screen.getAllByText("Clear All")[0]);
    const state = store.getState().filter;
    expect(state.location).toBe("");
    expect(state.sort).toBe("");
  });
});
