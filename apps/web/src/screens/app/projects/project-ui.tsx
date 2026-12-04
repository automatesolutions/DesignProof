"use client";

import { useEffect } from "react";
import { EmptyState, LoadingRegion, Skeleton } from "@designproof/ui/components/states";
import { cn } from "@designproof/ui/lib/cn";
import { EmptyBoardIllustration } from "@/components/illustrations";
import { LinkButton } from "@/components/link-button";
import { findCategory, marketLabel } from "@/lib/projects/catalog";
import { updateWorkspace, useWorkspace } from "@/lib/projects/store";
import type { Workspace } from "@/lib/projects/types";
import { projectData, setCurrentProject } from "@/lib/projects/workspace";
import { DemoTag } from "../parts/parts-ui";

export { panel } from "../parts/parts-ui";
export * from "./project-chips";

/** Page frame for project screens: back link, title, project meta and the demo tag. */
export function ProjectPage({
  title,
  description,
  project,
  actions,
  children,
  wide = true,
}: {
  title: string;
  description?: React.ReactNode;
  project: ReturnType<typeof projectData>["project"];
  actions?: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const category = project ? findCategory(project.productCategoryId) : null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className={cn("grid gap-1", !wide && "max-w-[64ch]")}>
          <h1 className="text-page-title">{title}</h1>
          {project ? (
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption font-medium text-ink-subtle">
              <span className="text-ink-muted">{project.name}</span>
              <span aria-hidden>·</span>
              <span>{category?.name}</span>
              <span aria-hidden>·</span>
              <span>
                {project.targetMarkets.length
                  ? project.targetMarkets.map(marketLabel).join(", ")
                  : "No target market yet"}
              </span>
            </p>
          ) : null}
          {description ? (
            <p className="max-w-[72ch] text-body-sm text-ink-muted">{description}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoTag />
          {actions}
        </div>
      </div>
      {children}
    </div>
  );
}

export function ProjectLoading() {
  return (
    <LoadingRegion
      label="Loading the project."
      className="grid gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-12" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-9" />
      ))}
    </LoadingRegion>
  );
}

export function ProjectMissing() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <h1 className="text-page-title">Project not found</h1>
      <EmptyState
        headingLevel="h2"
        illustration={<EmptyBoardIllustration className="h-20 w-auto" />}
        title="This project is not in this browser tab."
        description="Demo projects live in this tab only. Open the project list to pick one or start a new one."
        action={
          <LinkButton href="/app/projects" variant="primary" icon="folder-kanban">
            Open projects
          </LinkButton>
        }
      />
    </div>
  );
}

/**
 * Loads one project from the workspace and remembers it as the current project, so the other
 * sections open on it. `undefined` while the server renders, `null` when it does not exist.
 */
export function useProject(projectId: string) {
  const ws = useWorkspace();
  const exists = ws?.projects.some((p) => p.id === projectId) ?? false;
  const isCurrent = ws?.currentProjectId === projectId;
  useEffect(() => {
    if (exists && !isCurrent) updateWorkspace((w) => setCurrentProject(w, projectId));
  }, [exists, isCurrent, projectId]);
  if (!ws) return undefined;
  if (!exists) return null;
  return { ws, ...projectData(ws, projectId) } as { ws: Workspace } & ReturnType<
    typeof projectData
  > & { project: NonNullable<ReturnType<typeof projectData>["project"]> };
}

export function standardName(ws: Workspace, id: string) {
  return ws.standards.find((s) => s.id === id)?.designation ?? id;
}
