/**
 * USE CASE — RejectListing
 *
 * Business rules for admin rejection of a property listing:
 *  1. Mark property as not listed.
 *  2. Notify landlord with optional reason.
 */

import type { IPropertyRepository } from "@/lib/domain/repositories/IPropertyRepository";
import type { NotificationService } from "./ApproveListingUseCase";

export interface UseCaseResult {
  success: boolean;
  error?: string;
  message?: string;
}

export class RejectListingUseCase {
  constructor(
    private readonly propertyRepo: IPropertyRepository,
    private readonly notifications: NotificationService,
  ) {}

  async execute(propertyId: string, landlordEmail: string, reason?: string): Promise<UseCaseResult> {
    const property = await this.propertyRepo.findById(propertyId);

    if (!property) {
      return { success: false, error: "Property not found." };
    }

    await this.propertyRepo.markListed(propertyId, false);

    const reasonText = reason
      ? `Reason: ${reason}`
      : "No specific reason was provided.";

    await this.notifications.sendEmail(
      landlordEmail,
      "Your listing was not approved",
      `<p>Your property listing in <strong>${property.location}</strong> was not approved.</p><p>${reasonText}</p><p>Please contact support if you have questions.</p>`,
    ).catch((e) => console.error("Rejection email failed:", e));

    return { success: true, message: "Property rejected and landlord notified." };
  }
}
