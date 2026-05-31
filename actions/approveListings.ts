"use server";

/**
 * SERVER ACTION — approveListings
 * Thin controller: use case → revalidate.
 */

import { revalidatePath } from "next/cache";
import { approveListingUseCase } from "@/lib/infrastructure/container";

export const approveListings = async (id: string, email: string) => {
  try {
    const result = await approveListingUseCase.execute(id, email);

    if (!result.success) {
      return { success: false, message: result.error ?? "Approval failed." };
    }

    revalidatePath(`admin/property/${id}`);
    return { success: true, message: result.message ?? "Property approved." };

  } catch (error) {
    console.error("approveListings action error:", error);
    return { success: false, message: "Property approval failed." };
  }
};
