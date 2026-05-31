"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { initializePayment } from "@/actions/Payment";
import toast from "react-hot-toast";
import { TProperty } from "@/lib/types";

export default function MyRentalsClient({ rentals }: { rentals: Array<{ id: string; property: TProperty & { landlord?: Record<string, unknown>; images?: Array<Record<string, unknown>>; Payment?: Array<Record<string, unknown>> } }> }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handlePayRent = async (property: TProperty | null) => {
    if (!property) return;
    setLoadingId(property.id);
    try {
      const result = await initializePayment({
        property,
        totalAmount: property.price,
      });

      if (result.success && result.response?.payment_url) {
        window.location.href = result.response.payment_url;
      } else {
        toast.error(result.message || "Failed to initialize rent payment.");
        setLoadingId(null);
      }
    } catch (error: Error | unknown) {
      const errorMsg = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast.error(errorMsg);
      setLoadingId(null);
    }
  };

  if (!rentals || rentals.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-24 h-24 bg-[#789274]/10 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-[#789274]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">No Active Rentals</h2>
        <p className="text-gray-500 mb-8 max-w-md text-center">You haven&apos;t booked any properties yet. Once you rent a property, it will appear here for you to manage.</p>
        <Link href="/dashboard">
          <button className="bg-[#789274] hover:bg-[#5a6d56] px-8 py-3 rounded-xl text-white font-semibold transition-colors shadow-sm">
            Browse Properties
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Rentals</h1>
        <p className="text-gray-500 mt-2">Manage your current bookings and keep track of your active rent cycles.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {rentals.filter(Boolean).map((rental) => {
          if (!rental || !rental.property) return null;
          const property = rental.property;
          const latestPayment = property.Payment?.[0];
          
          let daysSincePayment = 0;
          let rentDue = false;
          let daysUntilDue = 28;
          let lastPaidStr = "N/A";

          if (latestPayment) {
            const lastPaidDate = new Date(latestPayment.createdAt as unknown as string | number | Date);
            lastPaidStr = lastPaidDate.toLocaleDateString();
            const now = new Date();
            const diffTime = Math.abs(now.getTime() - lastPaidDate.getTime());
            daysSincePayment = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            if (daysSincePayment >= 28) {
              rentDue = true;
              daysUntilDue = 0;
            } else {
              daysUntilDue = 28 - daysSincePayment;
            }
          } else {
            // Unlikely to have no payments if they booked it, but fallback
            rentDue = true;
          }

          return (
            <div key={rental.id} className="bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
              <div className="relative h-56 w-full">
                <Image
                  src={property.images?.[0]?.image || "/placeholder.jpg"}
                  alt={property.category}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-[#789274]">
                  Booked
                </div>
              </div>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{property.category} in {property.location}</h3>
                </div>
                
                <p className="font-bold text-[#789274] text-xl mb-4">NPR {property.price.toLocaleString()} <span className="text-xs text-gray-500 font-medium">/ month</span></p>
                
                <div className="bg-gray-50 rounded-2xl p-4 mb-6 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium">Last Paid</span>
                    <span className="font-semibold text-gray-800">{lastPaidStr}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium">Remaining Days</span>
                    <span className="font-semibold text-gray-800">{rentDue ? "0 Days" : `${daysUntilDue} Days`}</span>
                  </div>
                  <div className="h-px w-full bg-gray-200"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 font-medium text-sm">Status</span>
                    {rentDue ? (
                      <span className="text-xs font-bold bg-red-100 text-red-600 px-2 py-1 rounded-lg">Rent Due Now</span>
                    ) : (
                      <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-lg">Active</span>
                    )}
                  </div>
                </div>

                <div className="mt-auto space-y-3">
                  {rentDue ? (
                    <button
                      onClick={() => handlePayRent(property)}
                      disabled={loadingId === property.id}
                      className="w-full bg-[#789274] hover:bg-[#5a6d56] text-white py-3 rounded-xl font-bold transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loadingId === property.id ? "Processing..." : "Pay Rent via Khalti"}
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full bg-gray-100 text-gray-400 py-3 rounded-xl font-bold cursor-not-allowed"
                    >
                      Rent Paid for Cycle
                    </button>
                  )}
                  <Link href={`/property/${property.id}`} className="block">
                    <button className="w-full bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 py-3 rounded-xl font-bold transition-colors">
                      View Property Details
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
