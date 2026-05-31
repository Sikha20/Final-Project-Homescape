/**
 * INFRASTRUCTURE — PrismaRentalRepository
 *
 * Concrete implementation of IRentalRepository using Prisma.
 */

import { db } from "@/lib/db";
import type { IRendalRepository } from "@/lib/domain/repositories/IRentalRepository";
import type { RentalEntity } from "@/lib/domain/entities/Rental";

export class PrismaRentalRepository implements IRendalRepository {

  async findByPropertyAndUser(propertyId: string, userId: string): Promise<RentalEntity | null> {
    const row = await db.rental.findFirst({ where: { propertyId, userId } });
    return row as RentalEntity | null;
  }

  async findAllByUser(userId: string): Promise<RentalEntity[]> {
    const rows = await db.rental.findMany({ where: { userId } });
    return rows as RentalEntity[];
  }

  async create(propertyId: string, userId: string): Promise<RentalEntity> {
    const row = await db.rental.create({ data: { propertyId, userId } });
    return row as RentalEntity;
  }

  async delete(id: string): Promise<void> {
    await db.rental.delete({ where: { id } });
  }
}
