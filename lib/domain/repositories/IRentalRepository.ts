/**
 * REPOSITORY INTERFACE — IRentalRepository
 *
 * Data-access contract for rentals/bookings.
 */

import type { RentalEntity } from "../entities/Rental";

export interface IRendalRepository {
  findByPropertyAndUser(propertyId: string, userId: string): Promise<RentalEntity | null>;
  findAllByUser(userId: string): Promise<RentalEntity[]>;
  create(propertyId: string, userId: string): Promise<RentalEntity>;
  delete(id: string): Promise<void>;
}
