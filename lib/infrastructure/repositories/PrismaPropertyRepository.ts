/**
 * INFRASTRUCTURE — PrismaPropertyRepository
 *
 * Concrete implementation of IPropertyRepository using Prisma.
 * This is the ONLY place the application touches the ORM for properties.
 * Swap this file to switch databases without touching domain or use-case code.
 */

import { db } from "@/lib/db";
import type { IPropertyRepository, CreatePropertyInput, UpdatePropertyInput, ListPropertiesFilter } from "@/lib/domain/repositories/IPropertyRepository";
import type { PropertyEntity } from "@/lib/domain/entities/Property";

export class PrismaPropertyRepository implements IPropertyRepository {

  async findById(id: string): Promise<PropertyEntity | null> {
    const row = await db.property.findUnique({
      where: { id },
      include: { images: true, landlord: { include: { emails: true } } },
    });
    return row as PropertyEntity | null;
  }

  async findMany(filter: ListPropertiesFilter): Promise<PropertyEntity[]> {
    const where: Record<string, unknown> = {};
    if (filter.location   !== undefined) where.location       = filter.location;
    if (filter.category   !== undefined) where.category       = filter.category;
    if (filter.noOfRooms  !== undefined) where.noOfRooms      = filter.noOfRooms;
    if (filter.noOfBathrooms !== undefined) where.noOfBathrooms = filter.noOfBathrooms;
    if (filter.isListed   !== undefined) where.isListed       = filter.isListed;
    if (filter.isBooked   !== undefined) where.isBooked       = filter.isBooked;
    if (filter.userId     !== undefined) where.userId         = filter.userId;

    const rows = await db.property.findMany({
      where,
      include: { images: true, landlord: { include: { emails: true } } },
      ...(filter.take ? { take: filter.take } : {}),
      ...(filter.sort ? { orderBy: { price: filter.sort } } : {}),
    });
    return rows as PropertyEntity[];
  }

  async create(input: CreatePropertyInput): Promise<PropertyEntity> {
    const property = await db.property.create({
      data: {
        userId:        input.userId,
        location:      input.location,
        latitude:      input.latitude,
        longitude:     input.longitude,
        price:         input.price,
        category:      input.category,
        noOfRooms:     input.noOfRooms,
        noOfBathrooms: input.noOfBathrooms,
        description:   input.description,
      },
    });

    if (input.imageUrls.length > 0) {
      await db.propertyImages.createMany({
        data: input.imageUrls.map((url) => ({ propertyId: property.id, image: url })),
      });
    }

    return this.findById(property.id) as Promise<PropertyEntity>;
  }

  async update(id: string, input: UpdatePropertyInput): Promise<PropertyEntity> {
    await db.property.update({
      where: { id },
      data: {
        ...(input.location      !== undefined && { location:      input.location }),
        ...(input.latitude      !== undefined && { latitude:      input.latitude }),
        ...(input.longitude     !== undefined && { longitude:     input.longitude }),
        ...(input.price         !== undefined && { price:         input.price }),
        ...(input.category      !== undefined && { category:      input.category }),
        ...(input.noOfRooms     !== undefined && { noOfRooms:     input.noOfRooms }),
        ...(input.noOfBathrooms !== undefined && { noOfBathrooms: input.noOfBathrooms }),
        ...(input.description   !== undefined && { description:   input.description }),
      },
    });

    if (input.imageUrls !== undefined) {
      await db.propertyImages.deleteMany({ where: { propertyId: id } });
      if (input.imageUrls.length > 0) {
        await db.propertyImages.createMany({
          data: input.imageUrls.map((url) => ({ propertyId: id, image: url })),
        });
      }
    }

    return this.findById(id) as Promise<PropertyEntity>;
  }

  async delete(id: string): Promise<void> {
    await db.property.delete({ where: { id } });
  }

  async markBooked(id: string, isBooked: boolean): Promise<void> {
    await db.property.update({ where: { id }, data: { isBooked } });
  }

  async markListed(id: string, isListed: boolean): Promise<void> {
    await db.property.update({ where: { id }, data: { isListed } });
  }
}
