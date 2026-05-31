/**
 * UNIT TESTS — Zod schema validation (createPropertyPayload)
 * Tests the validation rules that guard the Create Property server action.
 */

import { createPropertyPayload } from "@/lib/zodSchema/zod";

describe("createPropertyPayload schema", () => {
  const validData = {
    location: "Kathmandu",
    price: 15000,
    category: "APARTMENT" as const,
    noOfRooms: 2,
    noOfBathrooms: 1,
    description: "A nice apartment near the city center.",
  };

  // ── Valid cases ────────────────────────────────────────────────────────────

  test("accepts a fully valid property payload", () => {
    const result = createPropertyPayload.safeParse(validData);
    expect(result.success).toBe(true);
  });

  test("accepts optional latitude and longitude", () => {
    const withCoords = { ...validData, latitude: 27.7172, longitude: 85.3240 };
    const result = createPropertyPayload.safeParse(withCoords);
    expect(result.success).toBe(true);
  });

  test("accepts all valid property categories", () => {
    const categories = ["HOUSE", "APARTMENT", "VILLA", "COMMERCIAL_SPACE", "ROOM"] as const;
    categories.forEach((category) => {
      const result = createPropertyPayload.safeParse({ ...validData, category });
      expect(result.success).toBe(true);
    });
  });

  // ── Location validation ────────────────────────────────────────────────────

  test("rejects empty location", () => {
    const result = createPropertyPayload.safeParse({ ...validData, location: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Location is required");
    }
  });

  // ── Price validation ───────────────────────────────────────────────────────

  test("rejects price of 0", () => {
    const result = createPropertyPayload.safeParse({ ...validData, price: 0 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Price must be greater than 0");
    }
  });

  test("rejects negative price", () => {
    const result = createPropertyPayload.safeParse({ ...validData, price: -500 });
    expect(result.success).toBe(false);
  });

  // ── Category validation ────────────────────────────────────────────────────

  test("rejects an invalid category", () => {
    const result = createPropertyPayload.safeParse({ ...validData, category: "STUDIO" });
    expect(result.success).toBe(false);
  });

  // ── Rooms / bathrooms validation ───────────────────────────────────────────

  test("rejects 0 rooms", () => {
    const result = createPropertyPayload.safeParse({ ...validData, noOfRooms: 0 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Number of rooms must be at least 1");
    }
  });

  test("rejects 0 bathrooms", () => {
    const result = createPropertyPayload.safeParse({ ...validData, noOfBathrooms: 0 });
    expect(result.success).toBe(false);
  });

  // ── Description validation ─────────────────────────────────────────────────

  test("rejects empty description", () => {
    const result = createPropertyPayload.safeParse({ ...validData, description: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Description is required");
    }
  });

  // ── Missing fields ─────────────────────────────────────────────────────────

  test("rejects payload missing required fields", () => {
    const result = createPropertyPayload.safeParse({});
    expect(result.success).toBe(false);
  });
});
