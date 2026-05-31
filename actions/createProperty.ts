"use server";

/**
 * SERVER ACTION — createProperty
 *
 * Presentation-layer controller. Responsible only for:
 *  1. Parsing FormData (framework concern)
 *  2. Uploading images to Cloudinary (infrastructure concern)
 *  3. Delegating to the CreatePropertyUseCase (business concern)
 *  4. Revalidating the Next.js cache (framework concern)
 *
 * No business rules live here.
 */

import { v2 as cloudinary } from "cloudinary";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createPropertyUseCase } from "@/lib/infrastructure/container";
import type { Location, PropertyType } from "@/lib/types";

export const createProperty = async (formData: FormData) => {
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Not authenticated." };

    // 1. Parse form data
    const location       = formData.get("location") as Location;
    const latitude       = formData.get("latitude")  ? Number(formData.get("latitude"))  : undefined;
    const longitude      = formData.get("longitude") ? Number(formData.get("longitude")) : undefined;
    const price          = Number(formData.get("price"));
    const category       = formData.get("category") as PropertyType;
    const noOfRooms      = Number(formData.get("noOfRooms"));
    const noOfBathrooms  = Number(formData.get("noOfBathrooms"));
    const description    = formData.get("description")?.toString() ?? "";
    const imageFiles     = formData.getAll("images") as File[];

    // 2. Upload images (infrastructure concern — stays in the action)
    const imageUrls: string[] = [];
    for (const file of imageFiles) {
      const buffer     = Buffer.from(await file.arrayBuffer());
      const base64     = `data:${file.type};base64,${buffer.toString("base64")}`;
      const result     = await cloudinary.uploader.upload(base64, { resource_type: "auto" });
      imageUrls.push(result.secure_url);
    }

    // 3. Delegate to use case
    const result = await createPropertyUseCase.execute({
      userId, location, latitude, longitude,
      price, category, noOfRooms, noOfBathrooms,
      description, imageUrls,
    });

    if (!result.success) {
      return { success: false, message: result.error ?? "Validation failed." };
    }

    // 4. Revalidate cache
    revalidatePath("/dashboard");
    return { success: true, message: "Property created successfully.", property: result.data };

  } catch (error) {
    console.error("createProperty action error:", error);
    return { success: false, message: "Failed to create property." };
  }
};
