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

// Renders the inbox as a list of conversation threads
export async function getInboxMessages() {
  const { userId } = await auth();
  if (!userId) return [];

  try {
    // Find all conversations where the user is tenant or landlord
    const conversations = await db.conversation.findMany({
      where: {
        OR: [
          { tenantId: userId },
          { landlordId: userId },
        ],
      },
      include: {
        tenant: {
          include: {
            properties: true,
            rental: true,
            emails: true,
          },
        },
        landlord: {
          include: {
            properties: true,
            rental: true,
            emails: true,
          },
        },
        property: true,
      },
      orderBy: {
        lastMessageAt: "desc",
      },
    });

    return conversations.map((conv) => {
      const isTenantMe = conv.tenantId === userId;
      const otherUser = isTenantMe ? conv.landlord : conv.tenant;
      const otherUserId = isTenantMe ? conv.landlordId : conv.tenantId;
      const otherUserRole = determineUserRole(otherUser);

      let inquiryDetails = "Support Channel";
      if (conv.property) {
        inquiryDetails = `${conv.property.category.replace("_", " ")} in ${conv.property.location}`;
      }

      const subject = conv.property
        ? `Inquiry: ${conv.property.noOfRooms || 0} Room ${conv.property.category.replace("_", " ")}`
        : "Direct support inquiry";

      return {
        id: conv.id,
        from: otherUser?.name || "Anonymous User",
        fromUserId: otherUserId,
        fromUserRole: otherUserRole,
        subject: subject,
        body: conv.lastMessageText || "No messages yet.",
        status: conv.status,
        createdAt: conv.lastMessageAt.toISOString(),
        studentInfo: inquiryDetails, // Backwards compatible with legacy key
        isTenantMe: isTenantMe,
      };
    });
  } catch (error) {
    console.error("Error fetching inbox messages:", error);
    return [];
  }
}

// Accept, reject, or delete conversation
export async function handleMessageAction(conversationId: string, action: "ACCEPT" | "REJECT" | "DELETE") {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Not authenticated" };

  try {
    const conversation = await db.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) return { success: false, error: "Conversation not found" };

    // Security check: Only the participants can perform actions.
    if (conversation.tenantId !== userId && conversation.landlordId !== userId) {
      return { success: false, error: "Unauthorized" };
    }

    if (action === "ACCEPT") {
      await db.conversation.update({
        where: { id: conversationId },
        data: { status: "ACCEPTED" },
      });
    } else if (action === "REJECT") {
      await db.conversation.update({
        where: { id: conversationId },
        data: { status: "REJECTED" },
      });
    } else if (action === "DELETE") {
      await db.conversation.delete({
        where: { id: conversationId },
      });
    }

    revalidatePath("/messages");
    revalidatePath("/admin/messages");
    return { success: true };
  } catch (error) {
    console.error(`Error performing action ${action} on conversation:`, error);
    return { success: false, error: "Failed to perform action" };
  }
}

// Send a message securely and link it to a conversation thread
export async function sendMessage(
  toUserId: string,
  body: string,
  subject?: string,
  propertyId?: string,
  conversationId?: string
) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Not authenticated" };
  if (userId === toUserId) return { success: false, error: "You cannot message yourself" };

  try {
    let targetConversationId = conversationId;

    // 1. If conversationId is not provided, locate or create a conversation thread
    if (!targetConversationId) {
      if (propertyId) {
        // Enforce thread uniqueness per (Property, Tenant, Landlord)
        const conversation = await db.conversation.upsert({
          where: {
            propertyId_tenantId_landlordId: {
              propertyId,
              tenantId: userId,
              landlordId: toUserId,
            },
          },
          create: {
            propertyId,
            tenantId: userId,
            landlordId: toUserId,
            status: "PENDING", // Initial inquiry begins as pending approval
          },
          update: {}, // Do nothing if it already exists
        });
        targetConversationId = conversation.id;
      } else {
        // Direct support/admin chat without a property listing
        const existingSupportConv = await db.conversation.findFirst({
          where: {
            propertyId: null,
            OR: [
              { tenantId: userId, landlordId: toUserId },
              { tenantId: toUserId, landlordId: userId },
            ],
          },
        });

        if (existingSupportConv) {
          targetConversationId = existingSupportConv.id;
        } else {
          // Support chats are pre-accepted by default
          const newSupportConv = await db.conversation.create({
            data: {
              tenantId: userId,
              landlordId: toUserId,
              status: "ACCEPTED",
            },
          });
          targetConversationId = newSupportConv.id;
        }
      }
    }

    // 2. Load the target conversation thread and verify access
    const conversation = await db.conversation.findUnique({
      where: { id: targetConversationId },
    });

    if (!conversation) return { success: false, error: "Conversation not found" };

    if (conversation.tenantId !== userId && conversation.landlordId !== userId) {
      return { success: false, error: "Unauthorized access to thread" };
    }

    // Shielding check: Landlord cannot reply to a PENDING inquiry without accepting it
    if (conversation.status === "PENDING" && userId === conversation.landlordId) {
      return { success: false, error: "You must accept the inquiry before replying." };
    }

    // 3. Write message and update conversation cache details in a transaction
    const [newMessage] = await db.$transaction([
      db.message.create({
        data: {
          conversationId: targetConversationId,
          senderId: userId,
          body,
        },
      }),
      db.conversation.update({
        where: { id: targetConversationId },
        data: {
          lastMessageText: body,
          lastMessageAt: new Date(),
        },
      }),
    ]);

    revalidatePath("/messages");
    revalidatePath("/admin/messages");
    return { success: true, data: newMessage };
  } catch (error) {
    console.error("Error sending message:", error);
    return { success: false, error: "Failed to send message" };
  }
}

// Fetch all messages belonging to a conversation thread
export async function getChatMessages(conversationIdOrUserId: string) {
  const { userId } = await auth();
  if (!userId) return [];

  try {
    let targetConversation = await db.conversation.findUnique({
      where: { id: conversationIdOrUserId },
      include: {
        tenant: true,
        landlord: true,
      },
    });

    // Backwards-compatibility check: If it's a User ID instead of a Conversation ID
    if (!targetConversation) {
      targetConversation = await db.conversation.findFirst({
        where: {
          OR: [
            { tenantId: userId, landlordId: conversationIdOrUserId },
            { tenantId: conversationIdOrUserId, landlordId: userId },
          ],
        },
        include: {
          tenant: true,
          landlord: true,
        },
      });
    }

    if (!targetConversation) return [];

    // Security check: Verify user is participant
    if (targetConversation.tenantId !== userId && targetConversation.landlordId !== userId) {
      return [];
    }

    // Fetch messages in chronological order
    const messages = await db.message.findMany({
      where: {
        conversationId: targetConversation.id,
      },
      include: {
        sender: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return messages.map((msg) => ({
      id: msg.id,
      fromUserId: msg.senderId,
      fromName: msg.sender?.name || "User",
      body: msg.body,
      status: targetConversation.status, // Return conversation status for shielding checks
      createdAt: msg.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching chat messages:", error);
    return [];
  }
}

// Mark messages in conversation as read for offline tracking
export async function markMessagesAsRead(conversationId: string) {
  const { userId } = await auth();
  if (!userId) return { success: false };

  try {
    await db.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    revalidatePath("/messages");
    return { success: true };
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return { success: false };
  }
}
