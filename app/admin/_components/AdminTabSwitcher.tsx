"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

interface AdminTabSwitcherProps {
  currentTab: "properties" | "users";
  q: string;
}

export default function AdminTabSwitcher({ currentTab, q }: AdminTabSwitcherProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (tab: string) => {
    startTransition(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tab);
        params.set("page", "1"); // Reset to page 1 on tab change
        router.push(`/admin/dashboard?${params.toString()}`);
    });
  };

  return (
    <div className="flex bg-gray-100/80 p-1.5 rounded-2xl w-fit relative">
      <button
        onClick={() => handleTabChange("properties")}
        disabled={isPending}
        className={`relative px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 z-10 ${
          currentTab === "properties"
            ? "bg-white text-[#789274] shadow-md"
            : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
        }`}
      >
        <div className="flex items-center gap-2">
          Properties
        </div>
      </button>
      
      <button
        onClick={() => handleTabChange("users")}
        disabled={isPending}
        className={`relative px-10 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 z-10 ${
          currentTab === "users"
            ? "bg-white text-[#789274] shadow-md"
            : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
        }`}
      >
         <div className="flex items-center gap-2">
          Users
        </div>
      </button>


    </div>
  );
}
