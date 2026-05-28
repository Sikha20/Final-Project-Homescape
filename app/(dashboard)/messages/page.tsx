import React from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import MessageInbox from "./_components/MessageInbox";

export const metadata = {
  title: "Messages | Homescape",
  description: "Manage property inquires and communicate securely with landlords and tenants.",
};

export default async function MessagesPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="container py-8">
      <MessageInbox currentUserId={userId} />
    </div>
  );
}
