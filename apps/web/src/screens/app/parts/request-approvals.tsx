"use client";

import Link from "next/link";
import { Button } from "@designproof/ui/components/button";
import { StatusChip } from "@designproof/ui/components/status-chip";
import { cn } from "@designproof/ui/lib/cn";
import { currentUser } from "@/fixtures/dashboard";
import type { Comparison } from "@/lib/parts/compare";
import { updateWorkspace, useCurrentProjectId, useWorkspace } from "@/lib/projects/store";
import { requestApproval } from "@/lib/projects/workspace";
import type { Part } from "@/lib/parts/types";
import { FitTag, panel } from "./parts-ui";

/** Sends a candidate to the current project's approval board. */
export function RequestApprovals({ part, comparison }: { part: Part; comparison: Comparison }) {
  const ws = useWorkspace();
  const projectId = useCurrentProjectId();
  const project = ws?.projects.find((p) => p.id === projectId);
  if (!ws || !project) return null;
  const board = `/app/projects/${encodeURIComponent(project.id)}/parts`;

  return (
    <section
      aria-labelledby="approval-title"
      className={cn(panel, "grid gap-3 p-4 sm:p-5 print:hidden")}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="approval-title" className="text-title">
          Approval for {project.name}
        </h2>
        <Link
          href={board}
          className="text-ui font-semibold text-accent hover:underline max-lg:min-h-11"
        >
          Open approval board
        </Link>
      </div>
      <ul className="grid gap-2">
        {comparison.alternates.map((alt) => {
          const approval = ws.approvals.find(
            (a) =>
              a.projectId === project.id &&
              a.subject.kind === "part" &&
              a.subject.originalMpn === comparison.baseline.mpn &&
              a.subject.candidateMpn === alt.mpn,
          );
          return (
            <li
              key={alt.mpn}
              className="flex flex-wrap items-center gap-3 border-b border-hairline pb-2 last:border-0 last:pb-0"
            >
              <span className="min-w-[10rem] mpn font-semibold">{alt.mpn}</span>
              <FitTag fit={alt.fit} />
              {approval ? <StatusChip status={approval.state} size="sm" /> : null}
              <Button
                size="sm"
                icon="stamp"
                disabled={approval?.state === "pending"}
                className="ml-auto max-lg:h-11"
                onClick={() =>
                  updateWorkspace(
                    (w) =>
                      requestApproval(
                        w,
                        project.id,
                        {
                          kind: "part",
                          designator: part.designator ?? part.mpn,
                          originalMpn: comparison.baseline.mpn,
                          candidateMpn: alt.mpn,
                        },
                        alt.fit,
                        currentUser.name,
                        "",
                        [`Comparison: ${comparison.baseline.mpn} and ${alt.mpn}, demo records`],
                      ).workspace,
                  )
                }
              >
                {approval?.state === "pending" ? "Approval requested" : "Request approval"}
                <span className="sr-only"> for {alt.mpn}</span>
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
