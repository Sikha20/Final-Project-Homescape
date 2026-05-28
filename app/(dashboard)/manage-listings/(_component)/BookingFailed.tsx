"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";

export default function BookingFailed() {
    useEffect(() => {
        // Try to update the parent window and close this popup if it's one
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.location.href = "/manage-listings";
            // Do NOT close on failure, let user read why or retry
          }
        } catch (e) {
          console.error("Failed to sync with parent window:", e);
        }
      }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full text-center relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-red-500"></div>
        
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-8 relative">
           <X className="text-red-500 w-12 h-12" strokeWidth={3} />
        </div>

        <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight">
          Payment Failed
        </h2>
        
        <div className="space-y-4 mb-10">
          <p className="text-gray-600 font-medium leading-relaxed">
            Your payment could not be processed successfully. Please try again or contact support.
          </p>
        </div>

        <Link href="/manage-listings" prefetch={false} className="block w-full">
          <button 
            type="button"
            className="w-full bg-red-500 text-white py-4 rounded-2xl text-lg font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/30 active:scale-[0.98] cursor-pointer relative z-50 hover:translate-y-[-2px]"
          >
            Retry Payment
          </button>
        </Link>
        
        <p className="mt-6 text-xs text-gray-400 font-medium">
          If you have been charged, please contact us immediately.
        </p>
      </div>
    </div>
  );
}
