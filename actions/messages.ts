"use server";

import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function isUserAdmin(checkUserId: string) {
  try {
    const user = await db.user.findUnique({
      where: { userId: checkUserId },
      include: { emails: true },
    });
    if (!user) return false;

    if (user.name?.toLowerCase().includes("admin")) return true;

    const hasAdminEmail = user.emails.some((e) =>
      e.email.toLowerCase().includes("admin")
    );
    return hasAdminEmail;
  } catch (error) {
    console.error("Error in isUserAdmin:", error);
    return false;
  }
}

export async function getAdminUser() {
  try {
    // 1. Try to find user with "admin" in their name
    let admin = await db.user.findFirst({
      where: {
        name: {
          contains: "admin",
          mode: "insensitive",
        },
      },
      include: {
        emails: true,
      },
    });

    // 2. If not found, try to find user with "admin" in their email
    if (!admin) {
      admin = await db.user.findFirst({
        where: {
          emails: {
            some: {
              email: {
                contains: "admin",
                mode: "insensitive",
              },
            },
          },
        },
        include: {
          emails: true,
        },
      });
    }

    // 3. Fallback: get the first user in the system
    if (!admin) {
      admin = await db.user.findFirst({
        include: {
          emails: true,
        },
      });
    }

    return admin;
  } catch (error) {
    console.error("Error getting admin user:", error);
    return null;
  }
}

function determineUserRole(user: any) {
  if (!user) return "User";
  const nameLower = user.name?.toLowerCase() || "";
  const emailLower = user.emails?.[0]?.email?.toLowerCase() || "";
  if (nameLower.includes("admin") || emailLower.includes("admin")) {
    return "Admin";
  }
  if (user.properties && user.properties.length > 0) {
    return "Landlord";
  }
  if (user.rental && user.rental.length > 0) {
    return "Tenant";
  }
  return "User";
}

export async function getInboxMessages() {
  const { userId } = await auth();
  if (!userId) return [];

  try {
    const messages = await db.message.findMany({
      where: {
        OR: [
          // Messages received by this user
          { toUserId: userId },
          // Messages sent by this user that are accepted/connected
          { fromUserId: userId, status: "ACCEPTED" },
        ],
      },
      include: {
        fromUser: {
          include: {
            properties: true,
            rental: true,
            emails: true,
          },
        },
        toUser: {
          include: {
            properties: true,
            rental: true,
            emails: true,
          },
        },
        property: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Filter to keep only the latest message per distinct user conversation
    // to keep the inbox neat and avoid duplicate conversation threads
    const seenUsers = new Set<string>();
    const uniqueMessages: typeof messages = [];

    for (const msg of messages) {
      const isReceived = msg.toUserId === userId;
      const otherUserId = isReceived ? msg.fromUserId : msg.toUserId;

      if (!seenUsers.has(otherUserId)) {
        seenUsers.add(otherUserId);
        uniqueMessages.push(msg);
      }
    }

    return uniqueMessages.map((msg) => {
      const isReceived = msg.toUserId === userId;
      const otherUser = isReceived ? msg.fromUser : msg.toUser;
      const otherUserId = isReceived ? msg.fromUserId : msg.toUserId;
      const otherUserRole = determineUserRole(otherUser);

      let inquiryDetails = "General Inquiry";
      if (msg.property) {
        inquiryDetails = `${msg.property.category.replace("_", " ")} in ${msg.property.location}`;
      } else if (otherUserRole === "Admin") {
        inquiryDetails = "Support Channel";
      }

      return {
        id: msg.id,
        from: otherUser?.name || "Anonymous User",
        fromUserId: otherUserId,
        fromUserRole: otherUserRole,
        subject: msg.subject || "No Subject",
        body: msg.body,
        status: msg.status,
        createdAt: msg.createdAt.toISOString(),
        studentInfo: inquiryDetails,
      };
    });
  } catch (error) {
    console.error("Error fetching inbox messages:", error);
    return [];
  }
}

export async function handleMessageAction(messageId: string, action: "ACCEPT" | "REJECT" | "DELETE") {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Not authenticated" };

  try {
    const message = await db.message.findUnique({
      where: { id: messageId },
    });

    if (!message) return { success: false, error: "Message not found" };

    // Only the recipient can accept/reject/delete
    if (message.toUserId !== userId) {
      return { success: false, error: "Unauthorized" };
    }

    if (action === "ACCEPT") {
      await db.message.update({
        where: { id: messageId },
        data: { status: "ACCEPTED" },
      });
    } else if (action === "REJECT") {
      await db.message.update({
        where: { id: messageId },
        data: { status: "REJECTED" },
      });
    } else if (action === "DELETE") {
      await db.message.delete({
        where: { id: messageId },
      });
    }

    revalidatePath("/messages");
    revalidatePath("/admin/messages");
    return { success: true };
  } catch (error) {
    console.error(`Error performing action ${action} on message:`, error);
    return { success: false, error: "Failed to perform action" };
  }
}

export async function sendMessage(toUserId: string, body: string, subject?: string, propertyId?: string) {
  const { userId, sessionClaims } = await auth();
  if (!userId) return { success: false, error: "Not authenticated" };
  if (userId === toUserId) return { success: false, error: "You cannot message yourself" };

  try {
    const isAdminSender = sessionClaims?.metadata?.role === "admin";
    const isAdminRecipient = await isUserAdmin(toUserId);
    const isDirectChat = isAdminSender || isAdminRecipient;

    // Check if there is an existing PENDING message from this user to the recipient
    // (Only check if this is NOT a direct admin chat)
    if (!isDirectChat) {
      const lastPendingMessage = await db.message.findFirst({
        where: {
          fromUserId: userId,
          toUserId: toUserId,
          status: "PENDING",
        },
      });

      if (lastPendingMessage) {
        return { 
          success: false, 
          error: "Please wait for your previous message to be approved by the host." 
        };
      }
    }

    // Check if there is already an ACCEPTED conversation between these users
    const hasAcceptedConversation = await db.message.findFirst({
      where: {
        OR: [
          { fromUserId: userId, toUserId: toUserId, status: "ACCEPTED" },
          { fromUserId: toUserId, toUserId: userId, status: "ACCEPTED" },
        ],
      },
    });

    // If already accepted, or if it involves an admin, new messages bypass PENDING
    const status = (hasAcceptedConversation || isDirectChat) ? "ACCEPTED" : "PENDING";

    const newMessage = await db.message.create({
      data: {
        fromUserId: userId,
        toUserId,
        subject: subject || (isDirectChat ? "Direct Support Message" : "Inquiry"),
        body,
        status,
        propertyId: propertyId || null,
      },
    });

    revalidatePath("/messages");
    revalidatePath("/admin/messages");
    return { success: true, data: newMessage };
  } catch (error) {
    console.error("Error sending message:", error);
    return { success: false, error: "Failed to send message" };
  }
}

export async function getChatMessages(otherUserId: string) {
  const { userId } = await auth();
  if (!userId) return [];

  try {
    const messages = await db.message.findMany({
      where: {
        OR: [
          { fromUserId: userId, toUserId: otherUserId },
          { fromUserId: otherUserId, toUserId: userId },
        ],
      },
      include: {
        fromUser: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return messages.map((msg) => ({
      id: msg.id,
      fromUserId: msg.fromUserId,
      fromName: msg.fromUser?.name || "User",
      body: msg.body,
      status: msg.status,
      createdAt: msg.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching chat messages:", error);
    return [];
  }
}
