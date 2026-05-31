/**
 * USE CASE — GetProperties
 *
 * Retrieves the available property list applying business-level filters.
 * The "available" rule (isListed + not isBooked) lives here, not in the page.
 */

import type { IPropertyRepository, ListPropertiesFilter } from "@/lib/domain/repositories/IPropertyRepository";
import type { PropertyEntity } from "@/lib/domain/entities/Property";

export class GetPropertiesUseCase {
  constructor(private readonly propertyRepo: IPropertyRepository) {}

  /** Returns only publicly available properties. */
  async getAvailable(filter: Omit<ListPropertiesFilter, "isListed" | "isBooked">): Promise<PropertyEntity[]> {
    return this.propertyRepo.findMany({ ...filter, isListed: true, isBooked: false });
  }

  /** Returns all properties owned by a given user. */
  async getByOwner(userId: string): Promise<PropertyEntity[]> {
    return this.propertyRepo.findMany({ userId });
  }

  /** Returns a single property by ID. */
  async getById(id: string): Promise<PropertyEntity | null> {
    return this.propertyRepo.findById(id);
  }
}
