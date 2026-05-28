import React from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import MessageInbox from "@/app/(dashboard)/messages/_components/MessageInbox";

export const metadata = {
  title: "Admin Messages | Homescape",
  description: "Securely communicate with landlords, tenants, and support inquirers.",
};

export default async function AdminMessagesPage() {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // Double check admin privileges to be secure
  const userRole = sessionClaims?.metadata?.role;
  if (userRole !== "admin") {
    redirect("/");
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mt-12 bg-gray-50/50 min-h-screen">
      <div className="mb-6 text-center sm:text-left">
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Admin Support Center</h1>
        <p className="mt-2 text-md text-gray-600">Moderate conversations, respond to support requests, and message users directly.</p>
      </div>
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
        <MessageInbox currentUserId={userId} />
      </div>
    </div>
  );
}
