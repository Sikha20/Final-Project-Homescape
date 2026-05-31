"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";

function FilterSection() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [location, setLocation] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [sort, setSort] = useState("");

  useEffect(() => {
    if (!searchParams) return;
    setLocation(searchParams.get("location") || "");
    setPropertyType(searchParams.get("category") || "");
    setBedrooms(searchParams.get("noOfRooms") || "");
    setBathrooms(searchParams.get("noOfBathrooms") || "");
    setSort(searchParams.get("sort") || "");
  }, [searchParams]);

  const activeFilterCount = [location, propertyType, bedrooms, bathrooms, sort].filter(Boolean).length;

  const Locations = [
    "Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur", "Biratnagar",
    "Birgunj", "Dharan", "Nepalgunj", "Butwal", "Dhangadhi",
    "Itahari", "Hetauda", "Janakpur", "Bharatpur", "Chitwan",
    "Lumbini", "Gorkha", "Ilam", "Tansen", "Dhulikhel",
  ];

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (location) params.set("location", location); else params.delete("location");
    if (propertyType) params.set("category", propertyType); else params.delete("category");
    if (bedrooms) params.set("noOfRooms", bedrooms); else params.delete("noOfRooms");
    if (bathrooms) params.set("noOfBathrooms", bathrooms); else params.delete("noOfBathrooms");
    if (sort) params.set("sort", sort); else params.delete("sort");
    router.push(`${window.location.pathname}?${params.toString()}`);
    setIsFilterVisible(false);
  };

  const clearFilters = () => {
    setLocation(""); setPropertyType(""); setBedrooms(""); setBathrooms(""); setSort("");
    router.push(window.location.pathname);
  };

  const selectClass = "w-full p-2.5 rounded-lg border border-gray-200 bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#789274]/40 focus:border-[#789274]";

  return (
    <>
      {/* Mobile toggle — inline in the document flow, sits above the grid */}
      <div className="lg:hidden mb-4 flex items-center gap-2">
        <button
          onClick={() => setIsFilterVisible(true)}
          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm hover:bg-gray-50 transition-colors"
        >
          <SlidersHorizontal size={16} className="text-[#789274]" />
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-[#789274] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
        {activeFilterCount > 0 && (
          <button onClick={clearFilters} className="text-xs text-red-500 font-medium hover:underline">
            Clear all
          </button>
        )}
      </div>

      {/* Mobile backdrop */}
      {isFilterVisible && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
          onClick={() => setIsFilterVisible(false)}
        />
      )}

      {/* Filter panel */}
      <div
        className={`
          fixed lg:relative top-0 left-0 h-full lg:h-auto
          bg-white shadow-xl lg:shadow-none
          w-[300px] lg:w-64 xl:w-72 shrink-0
          transition-transform duration-300 ease-in-out z-50 lg:z-auto
          ${isFilterVisible ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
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
                <button onClick={clearFilters} className="text-xs text-[#789274] font-semibold hover:underline">
                  Clear All
                </button>
                <button
                  onClick={() => setIsFilterVisible(false)}
                  className="lg:hidden p-1.5 hover:bg-gray-100 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Sort By Price</label>
              <select className={selectClass} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="">Default</option>
                <option value="asc">Low → High</option>
                <option value="desc">High → Low</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Location</label>
              <select className={selectClass} value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="">All Locations</option>
                {Locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Property Type</label>
              <select className={selectClass} value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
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
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Bedrooms</label>
              <select className={selectClass} value={bedrooms} onChange={(e) => setBedrooms(e.target.value)}>
                <option value="">Any</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "Bedroom" : "Bedrooms"}</option>
                ))}
              </select>
            </div>

            {/* Bathrooms */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Bathrooms</label>
              <select className={selectClass} value={bathrooms} onChange={(e) => setBathrooms(e.target.value)}>
                <option value="">Any</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "Bathroom" : "Bathrooms"}</option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleSearch}
                className="w-full bg-gray-900 text-white text-sm font-semibold py-3 rounded-xl hover:bg-gray-800 transition-colors"
              >
                Apply Filters
              </button>
              <button
                onClick={() => router.push("/messages")}
                className="w-full bg-[#789274] text-white text-sm font-semibold py-3 rounded-xl hover:bg-[#5a6d56] transition-colors flex items-center justify-center gap-2"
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
