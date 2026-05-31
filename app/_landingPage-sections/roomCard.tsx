import Link from "next/link";
import Image from "next/image";
import { MapPin, Bed, Bath } from "lucide-react";

interface Property {
  id: string;
  title?: string;
  location?: string;
  beds?: number;
  baths?: number;
  price?: number | string;
  image?: string;
  category?: string;
}

export default function RoomCard({ property }: { property: Property }) {
  const { id, location, beds, baths, price, image = "/placeholder.svg", category } = property;

  return (
    <Link href={`/property/${id}`} className="block group">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        {/* Image */}
        <div className="relative h-56 overflow-hidden">
          <Image
            src={image}
            alt={category || "Property"}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-4 py-3">
            <span className="text-white font-bold text-lg">
              NPR {typeof price === "number" ? price.toLocaleString() : price}
              <span className="text-white/70 text-sm font-normal">/month</span>
            </span>
          </div>
          {category && (
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
              {category.replace("_", " ")}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-gray-600 text-sm">
            <MapPin size={14} className="text-[#789274] shrink-0" />
            <span className="truncate font-medium">{location}</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500">
            {beds !== undefined && (
              <span className="flex items-center gap-1.5">
                <Bed size={13} className="text-[#789274]" />
                {beds} Bed{beds !== 1 ? "s" : ""}
              </span>
            )}
            {baths !== undefined && (
              <span className="flex items-center gap-1.5">
                <Bath size={13} className="text-[#789274]" />
                {baths} Bath{baths !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="pt-1">
            <span className="inline-flex items-center justify-center w-full py-2.5 bg-[#789274] hover:bg-[#5a6d56] text-white text-sm font-semibold rounded-xl transition-colors">
              View Property
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
