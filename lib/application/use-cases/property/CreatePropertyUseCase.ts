/**
 * USE CASE — CreateProperty
 *
 * Orchestrates validating, uploading images, and persisting a new property.
 * Depends on the repository interface, not on Prisma directly.
 */

import { validateProperty } from "@/lib/domain/entities/Property";
import type { IPropertyRepository, CreatePropertyInput } from "@/lib/domain/repositories/IPropertyRepository";
import type { PropertyEntity } from "@/lib/domain/entities/Property";

export interface CreatePropertyDTO {
  userId: string;
  location: string;
  latitude?: number;
  longitude?: number;
  price: number;
  category: string;
  noOfRooms: number;
  noOfBathrooms: number;
  description: string;
  imageUrls: string[];
}

export interface UseCaseResult<T = PropertyEntity> {
  success: boolean;
  data?: T;
  error?: string;
}

export class CreatePropertyUseCase {
  constructor(private readonly propertyRepo: IPropertyRepository) {}

  async execute(dto: CreatePropertyDTO): Promise<UseCaseResult> {
    // 1. Domain validation
    const errors = validateProperty({
      location: dto.location as CreatePropertyInput["location"],
      price: dto.price,
      category: dto.category as CreatePropertyInput["category"],
      noOfRooms: dto.noOfRooms,
      noOfBathrooms: dto.noOfBathrooms,
      description: dto.description,
    });

    if (errors.length > 0) {
      return { success: false, error: errors[0] };
    }

    if (dto.imageUrls.length === 0) {
      return { success: false, error: "At least one property image is required." };
    }

    // 2. Persist via repository
    const property = await this.propertyRepo.create({
      userId: dto.userId,
      location: dto.location as CreatePropertyInput["location"],
      latitude: dto.latitude,
      longitude: dto.longitude,
      price: dto.price,
      category: dto.category as CreatePropertyInput["category"],
      noOfRooms: dto.noOfRooms,
      noOfBathrooms: dto.noOfBathrooms,
      description: dto.description,
      imageUrls: dto.imageUrls,
    });

    return { success: true, data: property };
  }
}
