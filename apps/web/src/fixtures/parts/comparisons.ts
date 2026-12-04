/** Demo data. Every demo comparison, keyed by the original MPN. Server-only, like records.ts. */
import { compareAlternates, type Comparison } from "@/lib/parts/compare";
import { alternateRecords, findRecord, vendorRecords } from "./records";

export function demoComparisons(): Record<string, Comparison> {
  return Object.fromEntries(
    Object.entries(alternateRecords).flatMap(([mpn, alternates]) => {
      const original = findRecord(mpn);
      return original ? [[mpn, compareAlternates(original, alternates, [], vendorRecords)]] : [];
    }),
  );
}
