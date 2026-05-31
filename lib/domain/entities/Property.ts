/**
 * DOMAIN ENTITY — Property
 *
 * Pure TypeScript class representing the core business object.
 * No framework dependencies, no database imports.
 * Contains business rules that are always true regardless of
 * how the property is stored or displayed.
 */

export type PropertyCategory =
  | "HOUSE"
  | "APARTMENT"
  | "VILLA"
  | "COMMERCIAL_SPACE"
  | "ROOM";

export type PropertyLocation =
  | "Kathmandu" | "Pokhara" | "Lalitpur" | "Bhaktapur" | "Biratnagar"
  | "Birgunj"   | "Dharan"  | "Nepalgunj" | "Butwal"   | "Dhangadhi"
  | "Itahari"   | "Hetauda" | "Janakpur"  | "Bharatpur" | "Chitwan"
  | "Lumbini"   | "Gorkha"  | "Ilam"      | "Tansen"   | "Dhulikhel";

export interface PropertyImage {
  id: string;
  image: string;
  propertyId: string;
}

export interface PropertyEntity {
  id: string;
  userId: string;
  location: PropertyLocation;
  latitude?: number | null;
  longitude?: number | null;
  price: number;
  category: PropertyCategory;
  noOfRooms: number;
  noOfBathrooms: number;
  description: string;
  isListed: boolean;
  isBooked: boolean;
  createdAt: Date;
  updatedAt: Date;
  images?: PropertyImage[];
}

/** Business rule: a property is available when listed and not already booked. */
export function isPropertyAvailable(property: PropertyEntity): boolean {
  return property.isListed && !property.isBooked;
}

/** Business rule: format category as display label. */
export function formatPropertyCategory(category: PropertyCategory): string {
  return category.replace(/_/g, " ");
}

/** Business rule: minimum price a property can be listed for (NPR). */
export const MIN_PROPERTY_PRICE = 1;

/** Business rule: minimum rooms allowed on any listing. */
export const MIN_ROOMS = 1;

/** Business rule: minimum bathrooms allowed on any listing. */
export const MIN_BATHROOMS = 1;

/** Business rule: validate all core fields before persisting. */
export function validateProperty(data: Partial<PropertyEntity>): string[] {
  const errors: string[] = [];
  if (!data.location) errors.push("Location is required.");
  if (!data.price || data.price < MIN_PROPERTY_PRICE)
    errors.push("Price must be greater than 0.");
  if (!data.category) errors.push("Category is required.");
  if (!data.noOfRooms || data.noOfRooms < MIN_ROOMS)
    errors.push("At least 1 room is required.");
  if (!data.noOfBathrooms || data.noOfBathrooms < MIN_BATHROOMS)
    errors.push("At least 1 bathroom is required.");
  if (!data.description) errors.push("Description is required.");
  return errors;
}
