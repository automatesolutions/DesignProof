"use client";

import Link from "next/link";
import { Icon, type IconName } from "@designproof/ui/components/icon";
import { cn } from "@designproof/ui/lib/cn";
import { LinkButton } from "@/components/link-button";
import { findCategory, marketLabel } from "@/lib/projects/catalog";
import { useLastRun } from "@/lib/design/store";
import type { Applicability, ApprovalState, Severity } from "@/lib/projects/types";
import {
  ApplicabilityChip,
  ApprovalChip,
  panel,
  ProjectLoading,
  ProjectMissing,
  ProjectPage,
  SeverityChip,
  StandardsNotice,
  SuggestionChip,
  useProject,
} from "./project-ui";

const count = <T,>(items: T[], test: (item: T) => boolean) => items.filter(test).length;

/** /app/projects/[id]: where the project stands in each section, and the next step in each. */
export function ProjectOverview({ projectId }: { projectId: string }) {
  const data = useProject(projectId);
  const lastRun = useLastRun();
  if (data === undefined) return <ProjectLoading />;
  if (data === null) return <ProjectMissing />;
  const { project, standardsMap, findings, approvals, evaluations, artifacts } = data;
  const base = `/app/projects/${encodeURIComponent(project.id)}`;
  const category = findCategory(project.productCategoryId);
  const open = findings.filter((f) => f.status === "open");
  const undecidedStandards = count(standardsMap, (r) => r.applicability === "maybe");
  const undecidedEvaluations = count(evaluations, (e) => e.decided === "pending");
  const pending = count(approvals, (a) => a.state === "pending");

  const rows: {
    id: string;
    label: string;
    icon: IconName;
    href: string;
    summary: React.ReactNode;
    next: string;
  }[] = [
    {
      id: "standards",
      label: "Standards",
      icon: "scale",
      href: `${base}/standards`,
      summary: (
        <ChipCounts<Applicability>
          values={["applicable", "maybe", "not_applicable"]}
          count={(v) => count(standardsMap, (r) => r.applicability === v)}
          chip={(v) => <ApplicabilityChip value={v} size="sm" />}
        />
      ),
      next: undecidedStandards
        ? `Decide ${undecidedStandards} standards marked Maybe.`
        : "Every standard has a decision. Check the clause prompts.",
    },
    {
      id: "review",
      label: "Design review",
      icon: "scan-search",
      href: `${base}/review`,
      summary: (
        <ChipCounts<Severity>
          values={["error", "warning", "note"]}
          count={(v) => count(open, (f) => f.severity === v)}
          chip={(v) => <SeverityChip value={v} />}
          suffix="open"
        />
      ),
      next: open.length
        ? `${open.length} open findings across ${artifacts.length} artifacts.`
        : "No open findings.",
    },
    {
      id: "parts",
      label: "Parts approval",
      icon: "stamp",
      href: `${base}/parts`,
      summary: (
        <ChipCounts<ApprovalState>
          values={["proposed", "pending", "approved", "rejected", "restricted"]}
          count={(v) =>
            count(
              approvals.filter((a) => a.subject.kind === "part"),
              (a) => a.state === v,
            )
          }
          chip={(v) => <ApprovalChip state={v} />}
        />
      ),
      next: pending ? `${pending} approvals wait for a decision.` : "No approval is waiting.",
    },
    {
      id: "evaluations",
      label: "Evaluations",
      icon: "flask-conical",
      href: `${base}/evaluations`,
      summary: (
        <ChipCounts
          values={["needed", "deferred", "not_needed"] as const}
          count={(v) =>
            count(evaluations, (e) => (e.decided === "pending" ? e.suggested : e.decided) === v)
          }
          chip={(v) => <SuggestionChip value={v} />}
        />
      ),
      next: undecidedEvaluations
        ? `Decide ${undecidedEvaluations} suggested evaluations.`
        : "Every evaluation has a decision.",
    },
    {
      id: "design",
      label: "Design",
      icon: "circuit-board",
      href: "/app/design",
      summary: (
        <span className="text-ui text-ink-muted">
          {lastRun ? `Last run: ${lastRun.title}` : "No design run in this tab."}
        </span>
      ),
      next: "Start a design from this project's category and standards.",
    },
  ];

  return (
    <ProjectPage
      project={project}
      title={`${project.name}`}
      description={project.description || undefined}
      actions={
        <LinkButton href={`${base}/standards`} variant="primary" icon="scale" size="md">
          Review standards
        </LinkButton>
      }
    >
      <StandardsNotice />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="sections-title" className={cn(panel, "min-w-0")}>
          <h2 id="sections-title" className="px-4 pt-3 pb-2 text-title">
            Where the project stands
          </h2>
          <ul className="border-t border-hairline">
            {rows.map((row) => (
              <li
                key={row.id}
                className="grid gap-2 border-b border-hairline px-4 py-3 last:border-0 md:grid-cols-[11rem_minmax(0,1fr)_minmax(0,16rem)] md:items-center md:gap-4"
              >
                <Link
                  href={row.href}
                  className="flex items-center gap-2 text-ui font-semibold text-ink hover:underline max-lg:min-h-11"
                >
                  <Icon name={row.icon} className="text-ink-subtle" />
                  {row.label}
                  <Icon name="arrow-right" className="size-3.5 text-ink-subtle" />
                </Link>
                <div className="min-w-0">{row.summary}</div>
                <p className="text-ui text-ink-muted">{row.next}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="details-title" className={cn(panel, "self-start p-4")}>
          <h2 id="details-title" className="text-title">
            Project details
          </h2>
          <dl className="mt-3 grid gap-3 text-ui">
            <Detail term="Revision">{project.revision}</Detail>
            <Detail term="Product category">
              {category.name}
              {category.higherRisk ? (
                <span className="mt-1 block text-caption font-medium text-status-warning">
                  Higher risk. Suggestions are limited; involve your regulatory lead.
                </span>
              ) : null}
            </Detail>
            <Detail term="Target markets">
              {project.targetMarkets.map(marketLabel).join(", ") || "Not decided"}
            </Detail>
            <Detail term="Artifacts">
              {artifacts.length
                ? artifacts.map((a) => `${a.name} ${a.revision}`).join(", ")
                : "None yet"}
            </Detail>
            <Detail term="Created">{project.createdAt}</Detail>
          </dl>
        </section>
      </div>
    </ProjectPage>
  );
}

function ChipCounts<T extends string>({
  values,
  count: countOf,
  chip,
  suffix,
}: {
  values: readonly T[];
  count: (value: T) => number;
  chip: (value: T) => React.ReactNode;
  suffix?: string;
}) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1.5">
      {values.map((v) => (
        <span key={v} className="inline-flex items-center gap-1">
          {chip(v)}
          <span className="text-ui text-ink-muted tabular-nums">
            × {countOf(v)}
            {suffix ? ` ${suffix}` : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

function Detail({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-caption text-ink-muted">{term}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}
