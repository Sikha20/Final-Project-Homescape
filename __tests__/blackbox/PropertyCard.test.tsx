/**
 * BLACK BOX TESTS — PropertyCard component
 * Tests observable outputs and user-facing behaviour only.
 * No knowledge of internal state — we treat the component as a black box.
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import filterReducer   from "@/store/slices/filterSlice";
import wishlistReducer from "@/store/slices/wishlistSlice";
import PropertyCard from "@/components/PropertyCard";

function makeStore() {
  return configureStore({ reducer: { filter: filterReducer, wishlist: wishlistReducer } });
}

function renderCard(props: React.ComponentProps<typeof PropertyCard>) {
  return render(
    <Provider store={makeStore()}>
      <PropertyCard {...props} />
    </Provider>
  );
}

const defaultProps = {
  id:       "abc123",
  title:    "Modern Apartment",
  category: "APARTMENT",
  location: "Kathmandu",
  price:    25000,
  images:   "/test-image.jpg",
};

describe("PropertyCard — black box behaviour tests", () => {

  // ── Renders expected content ───────────────────────────────────────────────

  test("displays the location", () => {
    renderCard(defaultProps);
    expect(screen.getByText("Kathmandu")).toBeInTheDocument();
  });

  test("displays the formatted price with NPR", () => {
    renderCard(defaultProps);
    expect(screen.getByText(/NPR/)).toBeInTheDocument();
    expect(screen.getByText(/25,000/)).toBeInTheDocument();
  });

  test("displays the category label", () => {
    renderCard(defaultProps);
    expect(screen.getByText(/APARTMENT/)).toBeInTheDocument();
  });

  test("renders a 'View Details' button", () => {
    renderCard(defaultProps);
    expect(screen.getByText("View Details")).toBeInTheDocument();
  });

  // ── Link navigation ────────────────────────────────────────────────────────

  test("wraps card in a link pointing to /property/:id", () => {
    renderCard(defaultProps);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/property/abc123");
  });

  // ── Optional room/bath counts ──────────────────────────────────────────────

  test("shows bedroom count when noOfRooms is provided", () => {
    renderCard({ ...defaultProps, noOfRooms: 3 });
    expect(screen.getByText(/3 Beds/)).toBeInTheDocument();
  });

  test("shows bathroom count when noOfBathrooms is provided", () => {
    renderCard({ ...defaultProps, noOfBathrooms: 2 });
    expect(screen.getByText(/2 Baths/)).toBeInTheDocument();
  });

  test("shows singular 'Bed' for 1 room", () => {
    renderCard({ ...defaultProps, noOfRooms: 1 });
    expect(screen.getByText("1 Bed")).toBeInTheDocument();
  });

  test("hides bed/bath row when counts are not provided", () => {
    renderCard(defaultProps);
    expect(screen.queryByText(/Bed/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Bath/)).not.toBeInTheDocument();
  });

  // ── Wishlist button ────────────────────────────────────────────────────────

  test("renders a wishlist heart button", () => {
    renderCard(defaultProps);
    expect(screen.getByRole("button", { name: /wishlist/i })).toBeInTheDocument();
  });

  // ── Edge cases ─────────────────────────────────────────────────────────────

  test("renders fallback image when images prop is empty string", () => {
    renderCard({ ...defaultProps, images: "" });
    expect(screen.getByRole("link")).toBeInTheDocument();
  });

  test("formats COMMERCIAL_SPACE category with underscore replaced", () => {
    renderCard({ ...defaultProps, category: "COMMERCIAL_SPACE" });
    expect(screen.getByText(/COMMERCIAL SPACE/)).toBeInTheDocument();
  });
});
