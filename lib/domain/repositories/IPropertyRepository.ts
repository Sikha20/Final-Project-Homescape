/**
 * REPOSITORY INTERFACE — IPropertyRepository
 *
 * Defines the data-access contract for properties.
 * The domain has zero knowledge of Prisma, SQL, or any ORM.
 * Infrastructure implements this; application uses it via dependency injection.
 */

import type { PropertyCategory, PropertyEntity, PropertyLocation } from "../entities/Property";

export interface CreatePropertyInput {
  userId: string;
  location: PropertyLocation;
  latitude?: number;
  longitude?: number;
  price: number;
  category: PropertyCategory;
  noOfRooms: number;
  noOfBathrooms: number;
  description: string;
  imageUrls: string[];
}

export interface UpdatePropertyInput {
  location?: PropertyLocation;
  latitude?: number;
  longitude?: number;
  price?: number;
  category?: PropertyCategory;
  noOfRooms?: number;
  noOfBathrooms?: number;
  description?: string;
  imageUrls?: string[];
}

export interface ListPropertiesFilter {
  location?: PropertyLocation;
  category?: PropertyCategory;
  noOfRooms?: number;
  noOfBathrooms?: number;
  isListed?: boolean;
  isBooked?: boolean;
  userId?: string;
  sort?: "asc" | "desc";
  take?: number;
}

export interface IPropertyRepository {
  findById(id: string): Promise<PropertyEntity | null>;
  findMany(filter: ListPropertiesFilter): Promise<PropertyEntity[]>;
  create(input: CreatePropertyInput): Promise<PropertyEntity>;
  update(id: string, input: UpdatePropertyInput): Promise<PropertyEntity>;
  delete(id: string): Promise<void>;
  markBooked(id: string, isBooked: boolean): Promise<void>;
  markListed(id: string, isListed: boolean): Promise<void>;
}
