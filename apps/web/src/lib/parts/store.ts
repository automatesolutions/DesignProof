"use client";

import { createSessionStore } from "@/lib/session-store";
import type { ImportResult } from "./types";

/**
 * The imported parts list for this browser tab. There is no database in this milestone, so the
 * list lives in sessionStorage and is gone when the tab closes.
 */
const store = createSessionStore<ImportResult>("designproof-parts", "revuu-parts");

export function saveImport(result: ImportResult | null) {
  store.save(result);
}

/** `undefined` while the server renders, `null` when nothing is imported yet. */
export const useImport = store.useValue;
