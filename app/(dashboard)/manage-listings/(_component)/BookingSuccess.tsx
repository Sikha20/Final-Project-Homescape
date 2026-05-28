"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

interface BookingSuccessProps {
  transactionId?: string | null;
  amount?: string | null;
}

export default function BookingSuccess({ transactionId, amount }: BookingSuccessProps) {
  useEffect(() => {
    // Try to update the parent window and close this popup if it's one
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.location.href = "/manage-listings";
        // Brief delay before closing to ensure the opener starts loading
        setTimeout(() => {
          window.close();
        }, 1000);
      }
    } catch (e) {
      console.error("Failed to sync with parent window:", e);
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full text-center relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-[#789274]"></div>
        
        <div className="w-24 h-24 bg-[#789274]/10 rounded-full flex items-center justify-center mx-auto mb-8 relative">
          <div className="absolute inset-0 rounded-full bg-[#789274]/20 animate-ping opacity-25"></div>
          <Check className="text-[#789274] w-12 h-12" strokeWidth={3} />
        </div>

        <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight">
          Booking Successful!
        </h2>
        
        <div className="space-y-4 mb-10">
          <p className="text-gray-600 font-medium leading-relaxed">
            Your property has been booked successfully! The landlord will be in touch shortly.
          </p>
          {amount && (
            <div className="inline-block bg-gray-50 px-4 py-2 rounded-xl text-sm font-bold text-gray-700 border border-gray-100">
              Paid: NPR {(parseInt(amount) / 100).toLocaleString()}
            </div>
          )}
          {transactionId && (
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
              TXID: {transactionId}
            </p>
          )}
        </div>

        <Link href="/manage-listings" prefetch={false} className="block w-full">
          <button 
            type="button"
            className="w-full bg-[#789274] text-white py-4 rounded-2xl text-lg font-bold hover:bg-[#5a6d56] transition-all shadow-lg shadow-[#789274]/30 active:scale-[0.98] cursor-pointer relative z-50 hover:translate-y-[-2px]"
          >
            View My Listings
          </button>
        </Link>
        
        <p className="mt-6 text-xs text-gray-400 font-medium">
          You can now close this window if it doesn&apos;t close automatically.
        </p>
      </div>
    </div>
  );
}
