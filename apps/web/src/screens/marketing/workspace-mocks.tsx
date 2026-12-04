import { Icon } from "@designproof/ui/components/icon";
import { cn } from "@designproof/ui/lib/cn";
import { ArtifactSheet } from "@/components/artifact-sheets";
import {
  demoEvaluations,
  demoFindings,
  demoProject,
  demoStandardsMap,
} from "@/fixtures/projects/power-board";
import { linkedClauseChecks } from "@/lib/projects/workspace";
import { standards } from "@/lib/projects/catalog";
import {
  ApplicabilityChip,
  FindingStatusChip,
  SeverityChip,
  SuggestionChip,
} from "@/screens/app/projects/project-chips";

/**
 * Product shots for the marketing pages, drawn from the demo project fixtures: the same findings,
 * standards rows and evaluations the demo workspace opens with.
 */

const frame =
  "overflow-hidden rounded-lg bg-raised text-ink shadow-[0_0_0_1px_var(--color-hairline),0_24px_48px_-24px_rgb(15_17_21/0.25)]";

const designation = (id: string) => standards.find((s) => s.id === id)?.designation ?? id;

function WindowBar({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-hairline bg-surface px-4 py-2.5">
      <Icon name="folder-open" className="text-ink-muted" />
      <span className="text-ui font-semibold">{demoProject.name}</span>
      <span className="text-ui text-ink-subtle">{title}</span>
      <span className="ml-auto inline-flex items-center gap-1 rounded-xs bg-sunken px-2 text-caption text-ink-muted">
        <Icon name="info" className="size-3" />
        Demo data
      </span>
    </div>
  );
}

/** The design review workspace: a schematic sheet with finding pins, and the findings list. */
export function WorkspaceMock() {
  const findings = demoFindings.filter((f) => f.pageId === "sch-1");
  const pinned = findings[0]!;
  const others = demoFindings.filter((f) => f.artifactId !== "sch-rev-c").slice(0, 2);
  return (
    <figure
      className={frame}
      aria-label="DesignProof design review: schematic sheet 1 of Power board Rev C with two findings pinned, beside the findings list"
    >
      <WindowBar title="Design review · Schematic Rev C" />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="relative border-hairline lg:border-r">
          <ArtifactSheet pageId="sch-1" label="Sheet 1, power input" />
          <span
            aria-hidden
            className="absolute rounded-xs border-2 border-dashed border-accent"
            style={{
              left: `${(pinned.location.region.x / 800) * 100}%`,
              top: `${(pinned.location.region.y / 500) * 100}%`,
              width: `${(pinned.location.region.w / 800) * 100}%`,
              height: `${(pinned.location.region.h / 500) * 100}%`,
            }}
          />
          {findings.map((f, i) => (
            <span
              key={f.id}
              aria-hidden
              className={cn(
                "absolute flex h-6 min-w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill px-1.5 text-[0.6875rem] font-bold tabular-nums",
                i === 0 ? "bg-accent text-on-accent" : "bg-primary text-on-primary",
              )}
              style={{
                left: `${(f.location.region.x / 800) * 100}%`,
                top: `${(f.location.region.y / 500) * 100}%`,
              }}
            >
              {f.id.replace("F-", "")}
            </span>
          ))}
        </div>
        <ul className="divide-y divide-hairline border-t border-hairline lg:border-t-0">
          {[...findings, ...others].map((f, i) => (
            <li
              key={f.id}
              className={cn(
                "grid gap-1 px-4 py-3",
                i === 0 && "bg-surface shadow-[inset_2px_0_0_var(--color-accent)]",
              )}
            >
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-data text-ink-subtle">{f.id}</span>
                <SeverityChip value={f.severity} />
                <FindingStatusChip value={f.status} />
              </span>
              <span className="text-ui font-semibold">{f.title}</span>
              <span className="text-[0.75rem] text-ink-subtle">
                {f.clauseRef ? `Check ${f.clauseRef}` : "No clause mapped yet"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

/** Four rows of the standards map, one expanded to its clause checks. */
export function StandardsMock() {
  const map = demoStandardsMap();
  const ws = {
    version: 1 as const,
    currentProjectId: demoProject.id,
    projects: [demoProject],
    standards,
    standardsMap: map,
    artifacts: [],
    findings: demoFindings,
    approvals: [],
    evaluations: demoEvaluations(map),
  };
  const ids = ["iec-61010-1", "ce-lvd", "ul-94", "iec-60601-1"];
  const rows = ids.map((id) => map.find((r) => r.standardId === id)!);
  const checks = linkedClauseChecks(ws, rows[0]!)
    .filter((c) => c.clause)
    .slice(0, 3);
  return (
    <figure
      className={frame}
      aria-label="DesignProof standards map for Power board Rev C: each standard marked Applicable, Maybe or Not applicable with a reason and clause checks"
    >
      <WindowBar title="Standards" />
      <p className="flex items-start gap-2 border-b border-hairline bg-sunken px-4 py-2 text-caption font-medium text-ink-muted">
        <Icon name="scale" className="mt-px size-3.5" />
        Suggestions only. Verify every clause against the official standard text.
      </p>
      <ul className="divide-y divide-hairline">
        {rows.map((row, i) => (
          <li key={row.standardId} className="grid gap-1.5 px-4 py-3">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-data font-semibold">
                {designation(row.standardId)}
              </span>
              <ApplicabilityChip value={row.applicability} size="sm" />
            </span>
            <span className="text-ui text-ink-muted">{row.reason}</span>
            {i === 0 ? (
              <ul className="mt-1 grid gap-1.5 rounded-md bg-surface px-3 py-2">
                {checks.map((c) => (
                  <li
                    key={c.clause}
                    className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 text-ui"
                  >
                    <span className="font-mono text-data">{c.clause}</span>
                    <span>
                      <span className="font-semibold">{c.title}. </span>
                      <span className="text-ink-muted">{c.checkPrompt}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Evaluation plan rows, including a Not needed row and an override with its reason. */
export function EvaluationMock() {
  const items = demoEvaluations(demoStandardsMap());
  const shown = ["ev-temperature", "ev-dielectric", "ev-esd", "ev-leakage"].map((id) =>
    items.find((e) => e.id.endsWith(`:${id}`))!,
  );
  return (
    <figure
      className={frame}
      aria-label="DesignProof evaluation plan: suggestions with reasons, decisions, and an override with the engineer's reason"
    >
      <WindowBar title="Evaluation plan" />
      <ul className="divide-y divide-hairline">
        {shown.map((item) => (
          <li key={item.id} className="grid gap-1.5 px-4 py-3">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-ui font-semibold">{item.name}</span>
              <span className="flex items-center gap-1.5">
                <span className="text-caption text-ink-subtle">Suggested</span>
                <SuggestionChip value={item.suggested} />
                <Icon name="arrow-right" className="size-3 text-ink-subtle" />
                <SuggestionChip value={item.decided} />
              </span>
            </span>
            <span className="text-[0.75rem] text-ink-muted">
              {item.overrideReason ? (
                <>
                  <span className="font-semibold text-ink">Override: </span>
                  {item.overrideReason}
                </>
              ) : (
                item.reason
              )}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
