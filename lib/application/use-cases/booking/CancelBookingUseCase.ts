/**
 * USE CASE — CancelBooking
 *
 * Business rules for cancelling a tenancy:
 *  1. Rental record must exist for this user + property.
 *  2. Remove rental, mark property available, refund payment if found.
 */

import type { IPropertyRepository } from "@/lib/domain/repositories/IPropertyRepository";
import type { IRendalRepository } from "@/lib/domain/repositories/IRentalRepository";
import { db } from "@/lib/db";

export interface UseCaseResult {
  success: boolean;
  error?: string;
  message?: string;
}

export class CancelBookingUseCase {
  constructor(
    private readonly propertyRepo: IPropertyRepository,
    private readonly rentalRepo: IRendalRepository,
  ) {}

  async execute(propertyId: string, userId: string): Promise<UseCaseResult> {
    const rental = await this.rentalRepo.findByPropertyAndUser(propertyId, userId);

    if (!rental) {
      return { success: false, error: "No active rental found for this property." };
    }

    // Delegate transactional work to infrastructure
    await db.$transaction(async (tx) => {
      await tx.rental.delete({ where: { id: rental.id } });
      await tx.property.update({ where: { id: propertyId }, data: { isBooked: false } });

      const payment = await tx.payment.findFirst({
        where: { propertyId, userUserId: userId, status: "Completed" },
      });
      if (payment) {
        await tx.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED" } });
      }
    });

    return { success: true, message: "Booking cancelled and refund processed." };
  }
}
