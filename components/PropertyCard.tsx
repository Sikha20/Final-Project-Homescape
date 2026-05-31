"use client";

/**
 * PRESENTATION — PropertyCard
 *
 * Displays a single property. Wishlist state is read from and written
 * to the Redux wishlistSlice — no prop drilling, no server roundtrip.
 */

import React from "react";
import { MapPin, Bed, Bath, Tag, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store";
import { toggleWishlist, selectIsWishlisted } from "@/store/slices/wishlistSlice";

interface PropertyCardProps {
  id:             string;
  title:          string;
  category:       string;
  location:       string;
  price:          number;
  images:         string;
  className?:     string;
  noOfRooms?:     number;
  noOfBathrooms?: number;
}

const PropertyCard = ({
  id,
  category,
  location,
  price,
  images,
  className = "",
  noOfRooms,
  noOfBathrooms,
}: PropertyCardProps) => {
  const dispatch    = useAppDispatch();
  const isWishlisted = useAppSelector(selectIsWishlisted(id));

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent Link navigation
    dispatch(toggleWishlist({ id, location, category, price, image: images || "/placeholder-image.jpg" }));
  };

  return (
    <Link href={`/property/${id}`} className={`block group ${className}`}>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">

        {/* Image */}
        <div className="relative h-52 overflow-hidden">
          <Image
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            src={images || "/placeholder-image.jpg"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            alt={`${category} in ${location}`}
          />

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-200 active:scale-90
              ${isWishlisted
                ? "bg-red-500 text-white"
                : "bg-white/90 backdrop-blur-sm text-gray-400 hover:text-red-500"
              }`}
          >
            <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
          </button>

          {/* Price badge */}
          <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-sm text-white text-sm font-semibold px-3 py-1.5 rounded-xl">
            NPR {price?.toLocaleString()}<span className="text-white/70 text-xs font-normal">/mo</span>
          </div>

          {/* Category badge */}
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5">
            <Tag size={11} />
            {category?.replace("_", " ")}
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          <div className="flex items-start gap-1.5 text-gray-500 text-sm">
            <MapPin size={14} className="mt-0.5 shrink-0 text-[#789274]" />
            <span className="truncate font-medium">{location}</span>
          </div>

          {(noOfRooms !== undefined || noOfBathrooms !== undefined) && (
            <div className="flex items-center gap-4 text-xs text-gray-500">
              {noOfRooms !== undefined && (
                <span className="flex items-center gap-1">
                  <Bed size={13} /> {noOfRooms} Bed{noOfRooms !== 1 ? "s" : ""}
                </span>
              )}
              {noOfBathrooms !== undefined && (
                <span className="flex items-center gap-1">
                  <Bath size={13} /> {noOfBathrooms} Bath{noOfBathrooms !== 1 ? "s" : ""}
                </span>
              )}
            </div>
          )}

          <button className="w-full py-2.5 bg-[#789274] hover:bg-[#5a6d56] text-white text-sm font-semibold rounded-xl transition-colors duration-200">
            View Details
          </button>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
