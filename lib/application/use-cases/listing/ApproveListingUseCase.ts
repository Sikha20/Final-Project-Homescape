/**
 * USE CASE — ApproveListing
 *
 * Business rules for admin approval of a property listing:
 *  1. Property must exist.
 *  2. Mark as listed.
 *  3. Notify landlord (email + WhatsApp) — failures do NOT block approval.
 */

import type { IPropertyRepository } from "@/lib/domain/repositories/IPropertyRepository";

export interface NotificationService {
  sendEmail(to: string, subject: string, html: string): Promise<void>;
  sendWhatsApp(to: string, message: string): Promise<void>;
}

export interface UseCaseResult {
  success: boolean;
  error?: string;
  message?: string;
}

export class ApproveListingUseCase {
  constructor(
    private readonly propertyRepo: IPropertyRepository,
    private readonly notifications: NotificationService,
  ) {}

  async execute(propertyId: string, landlordEmail: string): Promise<UseCaseResult> {
    const property = await this.propertyRepo.findById(propertyId);

    if (!property) {
      return { success: false, error: "Property not found." };
    }

    await this.propertyRepo.markListed(propertyId, true);

    // Notifications are best-effort — they do not affect the core outcome
    await this.notifications.sendEmail(
      landlordEmail,
      "Your listing has been approved",
      `<p>Congratulations! Your property in <strong>${property.location}</strong> is now live on Homescape.</p>`,
    ).catch((e) => console.error("Approval email failed:", e));

    await this.notifications.sendWhatsApp(
      "+9779800000000",
      `Your property listing in ${property.location} has been approved and is now live.`,
    ).catch((e) => console.error("Approval WhatsApp failed:", e));

    return { success: true, message: "Property approved and landlord notified." };
  }
}
