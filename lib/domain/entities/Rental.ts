/**
 * DOMAIN ENTITY — Rental
 *
 * Represents an active tenancy agreement between a user and a property.
 */

export interface RentalEntity {
  id: string;
  propertyId: string;
  userId: string;
  createdAt: Date;
}

/** Business rule: a rental belongs to a specific user. */
export function rentalBelongsToUser(rental: RentalEntity, userId: string): boolean {
  return rental.userId === userId;
}
