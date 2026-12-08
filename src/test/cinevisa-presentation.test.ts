import { describe, expect, it } from "vitest";
import { CATALOG } from "@/lib/catalog";
import { countdownNumber, countPassports } from "@/lib/cinevisa-presentation";

describe("CineVisa presentation rules", () => {
  it("counts down from 3 to 2 to 1, then finishes", () => {
    expect([0, 1, 2, 3, 4].map(countdownNumber)).toEqual([3, 2, 1, 0, 0]);
  });

  it("counts passports by countries, not by titles", () => {
    expect(CATALOG).toHaveLength(10);
    expect(countPassports(CATALOG)).toBe(5);
    expect(countPassports([
      { country: "South Korea" },
      { country: "South Korea" },
      { country: "Taiwan" },
    ])).toBe(2);
  });
});