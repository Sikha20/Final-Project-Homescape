/**
 * DEPENDENCY INJECTION CONTAINER
 *
 * Single entry point that wires repositories → use cases.
 * Server actions import use case instances from here — they never
 * construct dependencies themselves.
 *
 * Swap any implementation (e.g. mock repositories for tests) by
 * changing only this file.
 */

import { PrismaPropertyRepository } from "./repositories/PrismaPropertyRepository";
import { PrismaRentalRepository }   from "./repositories/PrismaRentalRepository";

import { CreatePropertyUseCase }  from "@/lib/application/use-cases/property/CreatePropertyUseCase";
import { DeletePropertyUseCase }  from "@/lib/application/use-cases/property/DeletePropertyUseCase";
import { GetPropertiesUseCase }   from "@/lib/application/use-cases/property/GetPropertiesUseCase";
import { CancelBookingUseCase }   from "@/lib/application/use-cases/booking/CancelBookingUseCase";
import { ApproveListingUseCase }  from "@/lib/application/use-cases/listing/ApproveListingUseCase";
import { RejectListingUseCase }   from "@/lib/application/use-cases/listing/RejectListingUseCase";
import { sendEmail }              from "@/actions/sendEmail";
import { sendWhatsappMessage }    from "@/actions/sendWhatsapp";

// ── Repositories ─────────────────────────────────────────────────────────────
const propertyRepository = new PrismaPropertyRepository();
const rentalRepository   = new PrismaRentalRepository();

// ── Notification adapter (infrastructure detail, not domain concern) ──────────
const notificationService = {
  sendEmail: async (to: string, subject: string, html: string) => {
    await sendEmail({ to, subject, message: html });
  },
  sendWhatsApp: async (to: string, message: string) => {
    await sendWhatsappMessage(to, message);
  },
};

// ── Use case instances (singletons per request in server context) ─────────────
export const createPropertyUseCase  = new CreatePropertyUseCase(propertyRepository);
export const deletePropertyUseCase  = new DeletePropertyUseCase(propertyRepository);
export const getPropertiesUseCase   = new GetPropertiesUseCase(propertyRepository);
export const cancelBookingUseCase   = new CancelBookingUseCase(propertyRepository, rentalRepository);
export const approveListingUseCase  = new ApproveListingUseCase(propertyRepository, notificationService);
export const rejectListingUseCase   = new RejectListingUseCase(propertyRepository, notificationService);
