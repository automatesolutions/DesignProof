"use client";

import { usePathname } from "next/navigation";
import { demoWorkspace } from "@/fixtures/projects/power-board";
import { createSessionStore } from "@/lib/session-store";
import type { Workspace } from "./types";

/**
 * The demo workspace for this browser tab: projects, standards maps, findings, approvals and
 * evaluations. Until the first change, reads return the seeded demo workspace without writing it.
 */
const store = createSessionStore<Workspace>("designproof-workspace");

let seed: Workspace | null = null;
const seeded = () => (seed ??= demoWorkspace());

function current(): Workspace {
  const stored = store.read();
  return stored?.version === 1 ? stored : seeded();
}

/** `undefined` while the server renders. */
export function useWorkspace(): Workspace | undefined {
  const stored = store.useValue();
  if (stored === undefined) return undefined;
  return stored?.version === 1 ? stored : seeded();
}

/** Applies a pure operation from workspace.ts and saves the result. */
export function updateWorkspace(change: (ws: Workspace) => Workspace) {
  store.save(change(current()));
}

/** Clears every change and goes back to the seeded demo project. */
export function resetWorkspace() {
  seed = demoWorkspace();
  store.save(null);
}

/** The project in the URL, else the last one opened in this tab. */
export function useCurrentProjectId(): string | null | undefined {
  const pathname = usePathname();
  const ws = useWorkspace();
  const fromPath = /^\/app\/projects\/([^/]+)/.exec(pathname)?.[1];
  if (fromPath) return decodeURIComponent(fromPath);
  if (!ws) return undefined;
  return ws.currentProjectId ?? ws.projects[0]?.id ?? null;
}
