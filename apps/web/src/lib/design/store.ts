"use client";

import { createSessionStore } from "@/lib/session-store";
import type { DesignRun } from "./brief";

/**
 * The last design run for this browser tab. There is no database in this milestone, so the run
 * lives in sessionStorage and is gone when the tab closes. The brief itself is not stored.
 */
const store = createSessionStore<DesignRun>("designproof-design-run", "revuu-design-run");

export function saveRun(run: DesignRun | null) {
  store.save(run);
}

/** `undefined` while the server renders, `null` when there is no run yet. */
export const useLastRun = store.useValue;
