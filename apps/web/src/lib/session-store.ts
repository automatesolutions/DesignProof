"use client";

import { useSyncExternalStore } from "react";

/**
 * One JSON value in sessionStorage, shared by every component in the tab. There is no database in
 * this milestone, so demo state lives here and is gone when the tab closes.
 *
 * Keys use the `designproof-` prefix. On first read, an empty key falls back to the matching
 * `revuu-` key from before the rename, so a tab opened mid-session keeps its data. The value is
 * then written to the new key only, and the old key is removed so it cannot come back.
 */
export function createSessionStore<T>(key: string, legacyKey?: string) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedValue: T | null = null;

  function rawValue(): string | null {
    const raw = sessionStorage.getItem(key);
    if (raw !== null || !legacyKey) return raw;
    const legacy = sessionStorage.getItem(legacyKey);
    if (legacy === null) return null;
    sessionStorage.setItem(key, legacy);
    sessionStorage.removeItem(legacyKey);
    return legacy;
  }

  function read(): T | null {
    let raw: string | null;
    try {
      raw = rawValue();
    } catch {
      return cachedValue;
    }
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cachedValue = raw ? (JSON.parse(raw) as T) : null;
      } catch {
        cachedValue = null;
      }
    }
    return cachedValue;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function save(value: T | null) {
    const raw = value === null ? null : JSON.stringify(value);
    try {
      if (raw === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, raw);
    } catch {
      // Storage can be blocked; the value then lasts until the page reloads.
    }
    cachedRaw = raw;
    cachedValue = value;
    listeners.forEach((l) => l());
  }

  /** `undefined` while the server renders, `null` when nothing is stored yet. */
  function useValue(): T | null | undefined {
    return useSyncExternalStore(subscribe, read, () => undefined);
  }

  return { read, save, subscribe, useValue };
}
