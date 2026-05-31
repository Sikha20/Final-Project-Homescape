"use server";

/**
 * SERVER ACTION — rejectListings
 * Thin controller: use case → revalidate.
 */

import { revalidatePath } from "next/cache";
import { rejectListingUseCase } from "@/lib/infrastructure/container";

export const rejectListings = async (id: string, email: string, reason?: string) => {
  try {
    const result = await rejectListingUseCase.execute(id, email, reason);

    if (!result.success) {
      return { success: false, message: result.error ?? "Rejection failed." };
    }

    revalidatePath(`admin/property/${id}`);
    return { success: true, message: result.message ?? "Property rejected." };

  } catch (error) {
    console.error("rejectListings action error:", error);
    return { success: false, message: "Property rejection failed." };
  }
};
