"use server";

/**
 * SERVER ACTION — cancelBooking
 * Thin controller: use case → revalidate.
 */

import { revalidatePath } from "next/cache";
import { cancelBookingUseCase } from "@/lib/infrastructure/container";

export const cancelBooking = async (propertyId: string, userId: string) => {
  try {
    const result = await cancelBookingUseCase.execute(propertyId, userId);

    if (!result.success) {
      return { success: false, message: result.error ?? "Failed to cancel booking." };
    }

    revalidatePath("/manage-listings");
    revalidatePath("/admin/dashboard");
    return { success: true, message: result.message ?? "Booking cancelled." };

  } catch (error) {
    console.error("cancelBooking action error:", error);
    return { success: false, message: "Failed to cancel the booking." };
  }
};
