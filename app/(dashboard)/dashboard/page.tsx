import PropertyCard from "@/components/PropertyCard";
import React, { Suspense } from "react";
import FilterSection from "./_components/FilterProperties";
import { db } from "@/lib/db";
import { Location, PropertyType, TSearchParams } from "@/lib/types";

type WhereConditions = {
  location?: Location;
  category?: PropertyType;
  noOfRooms?: number;
  noOfBathrooms?: number;
  isListed?: boolean;
  isBooked?: boolean;
};

async function Page({ searchParams }: TSearchParams) {
  const location = (await searchParams)?.location as Location;
  const category = (await searchParams)?.category as PropertyType;
  const noOfRooms = Number((await searchParams)?.noOfRooms) || undefined;
  const noOfBathrooms = Number((await searchParams)?.noOfBathrooms) || undefined;
  const sort = ((await searchParams)?.sort as string) || "";

  const whereConditions: WhereConditions = { isListed: true, isBooked: false };

  if (location) whereConditions.location = location;
  if (category) whereConditions.category = category;
  if (noOfRooms !== undefined) whereConditions.noOfRooms = noOfRooms;
  if (noOfBathrooms !== undefined) whereConditions.noOfBathrooms = noOfBathrooms;

  const properties = await db.property.findMany({
    where: whereConditions,
    include: { images: true, landlord: true },
    ...(sort && { orderBy: { price: sort as "asc" | "desc" } }),
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* Sidebar filter */}
        <Suspense fallback={null}>
          <FilterSection />
        </Suspense>

        {/* Property grid */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500 font-medium">
              {properties.length} {properties.length === 1 ? "property" : "properties"} found
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                id={property.id}
                title={property.location}
                category={property.category}
                location={property.location}
                price={property.price}
                images={property.images[0]?.image}
                noOfRooms={property.noOfRooms ?? undefined}
                noOfBathrooms={property.noOfBathrooms ?? undefined}
              />
            ))}
            {properties.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <span className="text-3xl">🏠</span>
                </div>
                <p className="text-gray-700 font-semibold text-lg mb-1">No properties found</p>
                <p className="text-gray-400 text-sm">Try adjusting your filters to see more results.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Page;
