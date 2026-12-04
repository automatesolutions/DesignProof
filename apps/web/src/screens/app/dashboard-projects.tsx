"use client";

import Link from "next/link";
import { Skeleton } from "@designproof/ui/components/states";
import { findCategory } from "@/lib/projects/catalog";
import { useWorkspace } from "@/lib/projects/store";
import { projectData } from "@/lib/projects/workspace";
import { panel } from "./parts/parts-ui";

/** The projects in this tab, each with what still needs a decision. */
export function DashboardProjects() {
  const ws = useWorkspace();
  return (
    <section aria-labelledby="projects-title" className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h2 id="projects-title" className="text-title">
          Projects
        </h2>
        <Link
          href="/app/projects#new-project"
          className="text-ui font-semibold text-accent hover:underline"
        >
          New project
        </Link>
      </div>
      <ul className="border-t border-hairline">
        {!ws ? (
          <li className="px-4 py-3">
            <Skeleton className="h-9" />
          </li>
        ) : (
          ws.projects.map((p) => {
            const data = projectData(ws, p.id);
            const open = data.findings.filter((f) => f.status === "open").length;
            const pending = data.approvals.filter((a) => a.state === "pending").length;
            const maybe = data.standardsMap.filter((r) => r.applicability === "maybe").length;
            return (
              <li
                key={p.id}
                className="grid gap-1 border-b border-hairline px-4 py-2.5 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4"
              >
                <Link
                  href={`/app/projects/${encodeURIComponent(p.id)}`}
                  className="grid hover:underline"
                >
                  <span className="text-ui font-semibold text-ink">
                    {p.name} <span className="font-normal text-ink-subtle">{p.revision}</span>
                  </span>
                  <span className="text-[0.75rem] text-ink-subtle">
                    {findCategory(p.productCategoryId).name}
                  </span>
                </Link>
                <span className="text-ui text-ink-muted tabular-nums">
                  {maybe} standards marked Maybe · {open} open findings · {pending} pending
                  approvals
                </span>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
