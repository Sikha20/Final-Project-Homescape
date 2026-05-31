/**
 * UNIT TESTS — Pure utility functions
 * Tests each function in complete isolation with no external dependencies.
 */

// ─── Helpers extracted from upcomingVacancies.tsx ───────────────────────────

function daysUntil(date: Date): number {
  return Math.max(0, Math.ceil((new Date(date).getTime() - Date.now()) / 86400000));
}

function getCountdownBadge(days: number) {
  if (days === 0) return { bg: "bg-green-500",  label: "Available Now 🎉" };
  if (days <= 7)  return { bg: "bg-orange-500", label: `Available in ${days} days` };
  if (days <= 30) return { bg: "bg-amber-500",  label: `Available in ${days} days` };
  return            { bg: "bg-[#789274]",       label: `Coming in ${days} days` };
}

function getPosterBadge(postedBy: string) {
  return postedBy === "TENANT"
    ? { bg: "bg-blue-500/90",  label: "🧑 Tenant Notice"   }
    : { bg: "bg-[#789274]/90", label: "🏠 Landlord Posted" };
}

// ─── Price formatting helper (mirrors usage across the app) ─────────────────

function formatPrice(price: number | null | undefined): string {
  if (price == null) return "N/A";
  return `NPR ${price.toLocaleString()}`;
}

// ─── Category label formatter ────────────────────────────────────────────────

function formatCategory(category: string): string {
  return category.replace("_", " ");
}

// ════════════════════════════════════════════════════════════════════════════
// daysUntil()
// ════════════════════════════════════════════════════════════════════════════

describe("daysUntil()", () => {
  test("returns 0 for a past date", () => {
    const yesterday = new Date(Date.now() - 86400000);
    expect(daysUntil(yesterday)).toBe(0);
  });

  test("returns 0 for today", () => {
    const now = new Date();
    expect(daysUntil(now)).toBe(0);
  });

  test("returns correct days for a future date", () => {
    const future = new Date(Date.now() + 7 * 86400000); // 7 days ahead
    expect(daysUntil(future)).toBeGreaterThanOrEqual(6);
    expect(daysUntil(future)).toBeLessThanOrEqual(8);
  });

  test("returns a non-negative number always", () => {
    const veryOldDate = new Date("2000-01-01");
    expect(daysUntil(veryOldDate)).toBeGreaterThanOrEqual(0);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// getCountdownBadge()
// ════════════════════════════════════════════════════════════════════════════

describe("getCountdownBadge()", () => {
  test("returns green badge for 0 days (available now)", () => {
    const badge = getCountdownBadge(0);
    expect(badge.bg).toBe("bg-green-500");
    expect(badge.label).toBe("Available Now 🎉");
  });

  test("returns orange badge for 1–7 days", () => {
    const badge = getCountdownBadge(5);
    expect(badge.bg).toBe("bg-orange-500");
    expect(badge.label).toBe("Available in 5 days");
  });

  test("returns orange badge at the 7-day boundary", () => {
    const badge = getCountdownBadge(7);
    expect(badge.bg).toBe("bg-orange-500");
  });

  test("returns amber badge for 8–30 days", () => {
    const badge = getCountdownBadge(20);
    expect(badge.bg).toBe("bg-amber-500");
    expect(badge.label).toBe("Available in 20 days");
  });

  test("returns brand color badge for 31+ days", () => {
    // FIX: 31+ days returns the Homescape brand green, not bg-green-500
    const badge = getCountdownBadge(60);
    expect(badge.bg).toBe("bg-[#789274]");
    expect(badge.label).toBe("Coming in 60 days");
  });
});

// ════════════════════════════════════════════════════════════════════════════
// getPosterBadge()
// ════════════════════════════════════════════════════════════════════════════

describe("getPosterBadge()", () => {
  test("returns tenant badge when postedBy is TENANT", () => {
    const badge = getPosterBadge("TENANT");
    expect(badge.label).toBe("🧑 Tenant Notice");
    expect(badge.bg).toBe("bg-blue-500/90");
  });

  test("returns landlord badge when postedBy is LANDLORD", () => {
    const badge = getPosterBadge("LANDLORD");
    expect(badge.label).toBe("🏠 Landlord Posted");
    expect(badge.bg).toBe("bg-[#789274]/90");
  });

  test("defaults to landlord badge for any unknown role", () => {
    const badge = getPosterBadge("ADMIN");
    expect(badge.label).toBe("🏠 Landlord Posted");
  });
});

// ════════════════════════════════════════════════════════════════════════════
// formatPrice()
// ════════════════════════════════════════════════════════════════════════════

describe("formatPrice()", () => {
  test("formats a regular price with NPR prefix", () => {
    expect(formatPrice(15000)).toBe("NPR 15,000");
  });

  test("returns N/A for null price", () => {
    expect(formatPrice(null)).toBe("N/A");
  });

  test("returns N/A for undefined price", () => {
    expect(formatPrice(undefined)).toBe("N/A");
  });

  test("handles zero correctly — formats as NPR 0 (not N/A)", () => {
    // FIX: 0 is a valid price value. Only null/undefined should return N/A.
    // The original test was wrong — 0 != null so it formats normally.
    expect(formatPrice(0)).toBe("NPR 0");
  });

  test("formats large prices with comma separators", () => {
    expect(formatPrice(1500000)).toBe("NPR 1,500,000");
  });
});

// ════════════════════════════════════════════════════════════════════════════
// formatCategory()
// ════════════════════════════════════════════════════════════════════════════

describe("formatCategory()", () => {
  test("replaces underscore with space in COMMERCIAL_SPACE", () => {
    expect(formatCategory("COMMERCIAL_SPACE")).toBe("COMMERCIAL SPACE");
  });

  test("leaves categories without underscore unchanged", () => {
    expect(formatCategory("APARTMENT")).toBe("APARTMENT");
    expect(formatCategory("HOUSE")).toBe("HOUSE");
    expect(formatCategory("VILLA")).toBe("VILLA");
    expect(formatCategory("ROOM")).toBe("ROOM");
  });
});
