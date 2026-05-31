"use client";

/**
 * PRESENTATION — FilterSection
 *
 * Reads/writes filter state via the Redux filterSlice.
 * URL params remain the source of truth for server-side filtering;
 * Redux is the runtime mirror that drives this UI.
 */

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  setLocation,
  setCategory,
  setNoOfRooms,
  setNoOfBathrooms,
  setSort,
  hydrateFromParams,
  clearFilters,
  selectFilter,
  selectActiveFilterCount,
  type SortOrder,
} from "@/store/slices/filterSlice";

const LOCATIONS = [
  "Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur", "Biratnagar",
  "Birgunj", "Dharan", "Nepalgunj", "Butwal", "Dhangadhi",
  "Itahari", "Hetauda", "Janakpur", "Bharatpur", "Chitwan",
  "Lumbini", "Gorkha", "Ilam", "Tansen", "Dhulikhel",
];

const SELECT_CLS =
  "w-full p-2.5 rounded-lg border border-gray-200 bg-white text-gray-700 text-sm " +
  "focus:outline-none focus:ring-2 focus:ring-[#789274]/40 focus:border-[#789274]";

function FilterSection() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const dispatch     = useAppDispatch();
  const filter       = useAppSelector(selectFilter);
  const activeCount  = useAppSelector(selectActiveFilterCount);

  const [isOpen, setIsOpen] = useState(false);

  // Hydrate Redux state from URL on mount
  useEffect(() => {
    if (!searchParams) return;
    dispatch(hydrateFromParams({
      location:      searchParams.get("location")      ?? "",
      category:      searchParams.get("category")      ?? "",
      noOfRooms:     searchParams.get("noOfRooms")     ?? "",
      noOfBathrooms: searchParams.get("noOfBathrooms") ?? "",
      sort:          (searchParams.get("sort") as SortOrder) ?? "",
    }));
  }, [searchParams, dispatch]);

  const handleApply = () => {
    const params = new URLSearchParams(searchParams.toString());
    const set = (key: string, val: string) =>
      val ? params.set(key, val) : params.delete(key);

    set("location",      filter.location);
    set("category",      filter.category);
    set("noOfRooms",     filter.noOfRooms);
    set("noOfBathrooms", filter.noOfBathrooms);
    set("sort",          filter.sort);

    router.push(`${pathname}?${params.toString()}`);
    setIsOpen(false);
  };

  const handleClear = () => {
    dispatch(clearFilters());
    router.push(pathname);
  };

  return (
    <>
      {/* Mobile inline toggle */}
      <div className="lg:hidden mb-4 flex items-center gap-2">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm hover:bg-gray-50 transition-colors"
        >
          <SlidersHorizontal size={16} className="text-[#789274]" />
          Filters
          {activeCount > 0 && (
            <span className="bg-[#789274] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </button>
        {activeCount > 0 && (
          <button onClick={handleClear} className="text-xs text-red-500 font-medium hover:underline">
            Clear all
          </button>
        )}
      </div>

      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Filter panel */}
      <div
        className={`
          fixed lg:relative top-0 left-0 h-full lg:h-auto
          bg-white shadow-xl lg:shadow-none
          w-[300px] lg:w-64 xl:w-72 shrink-0
          transition-transform duration-300 ease-in-out z-50 lg:z-auto
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="h-full lg:h-auto overflow-y-auto">
          <div className="p-6 space-y-5">

            {/* Header */}
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-[#789274]" />
                Filters
              </h3>
              <div className="flex items-center gap-3">
                <button onClick={handleClear} className="text-xs text-[#789274] font-semibold hover:underline">
                  Clear All
                </button>
                <button onClick={() => setIsOpen(false)} className="lg:hidden p-1.5 hover:bg-gray-100 rounded-lg">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Sort */}
            <div>
              <label htmlFor="filter-sort" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Sort By Price
              </label>
              <select
                id="filter-sort"
                className={SELECT_CLS}
                value={filter.sort}
                onChange={(e) => dispatch(setSort(e.target.value as SortOrder))}
              >
                <option value="">Default</option>
                <option value="asc">Low → High</option>
                <option value="desc">High → Low</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label htmlFor="filter-location" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Location
              </label>
              <select
                id="filter-location"
                className={SELECT_CLS}
                value={filter.location}
                onChange={(e) => dispatch(setLocation(e.target.value))}
              >
                <option value="">All Locations</option>
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            {/* Property Type */}
            <div>
              <label htmlFor="filter-type" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Property Type
              </label>
              <select
                id="filter-type"
                className={SELECT_CLS}
                value={filter.category}
                onChange={(e) => dispatch(setCategory(e.target.value))}
              >
                <option value="">All Types</option>
                <option value="HOUSE">House</option>
                <option value="APARTMENT">Apartment</option>
                <option value="VILLA">Villa</option>
                <option value="COMMERCIAL_SPACE">Commercial Space</option>
                <option value="ROOM">Room</option>
              </select>
            </div>

            {/* Bedrooms */}
            <div>
              <label htmlFor="filter-bedrooms" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Bedrooms
              </label>
              <select
                id="filter-bedrooms"
                className={SELECT_CLS}
                value={filter.noOfRooms}
                onChange={(e) => dispatch(setNoOfRooms(e.target.value))}
              >
                <option value="">Any</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "Bedroom" : "Bedrooms"}</option>
                ))}
              </select>
            </div>

            {/* Bathrooms */}
            <div>
              <label htmlFor="filter-bathrooms" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Bathrooms
              </label>
              <select
                id="filter-bathrooms"
                className={SELECT_CLS}
                value={filter.noOfBathrooms}
                onChange={(e) => dispatch(setNoOfBathrooms(e.target.value))}
              >
                <option value="">Any</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "Bathroom" : "Bathrooms"}</option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleApply}
                className="w-full bg-gray-900 text-white text-sm font-semibold py-3 rounded-xl hover:bg-gray-800 transition-colors"
              >
                Apply Filters
              </button>
              <button
                onClick={() => router.push("/messages")}
                className="w-full bg-[#789274] text-white text-sm font-semibold py-3 rounded-xl hover:bg-[#5a6d56] transition-colors"
              >
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default FilterSection;
