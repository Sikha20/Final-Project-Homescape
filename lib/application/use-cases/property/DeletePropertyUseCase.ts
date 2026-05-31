/**
 * USE CASE — DeleteProperty
 *
 * Enforces the rule that only the property owner can delete their listing.
 */

import type { IPropertyRepository } from "@/lib/domain/repositories/IPropertyRepository";

export interface UseCaseResult {
  success: boolean;
  error?: string;
}

export class DeletePropertyUseCase {
  constructor(private readonly propertyRepo: IPropertyRepository) {}

  async execute(propertyId: string, requestingUserId: string): Promise<UseCaseResult> {
    const property = await this.propertyRepo.findById(propertyId);

    if (!property) {
      return { success: false, error: "Property not found." };
    }

    // Business rule: only the owner may delete
    if (property.userId !== requestingUserId) {
      return { success: false, error: "You are not authorised to delete this property." };
    }

    // Business rule: cannot delete a currently booked property
    if (property.isBooked) {
      return { success: false, error: "Cannot delete a property that is currently booked." };
    }

    await this.propertyRepo.delete(propertyId);
    return { success: true };
  }
}
