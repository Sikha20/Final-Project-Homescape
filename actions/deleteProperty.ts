"use server";

/**
 * SERVER ACTION — deleteProperty
 * Thin controller: auth → use case → revalidate.
 */

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { deletePropertyUseCase } from "@/lib/infrastructure/container";

export const deleteProperty = async (id: string) => {
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Not authenticated." };

    const result = await deletePropertyUseCase.execute(id, userId);

    if (!result.success) {
      return { success: false, message: result.error ?? "Could not delete property." };
    }

    revalidatePath("/manage-listings");
    return { success: true, message: "Property deleted successfully." };

  } catch (error) {
    console.error("deleteProperty action error:", error);
    return { success: false, message: "Failed to delete property." };
  }
};
