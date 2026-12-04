"use client";

import { useId, useState } from "react";
import { Button } from "@designproof/ui/components/button";
import { Field, Textarea } from "@designproof/ui/components/field";
import { Icon } from "@designproof/ui/components/icon";
import { EmptyState } from "@designproof/ui/components/states";
import { LifecycleBadge } from "@designproof/ui/components/status-chip";
import { cn } from "@designproof/ui/lib/cn";
import { LinkButton } from "@/components/link-button";
import { currentUser } from "@/fixtures/dashboard";
import type { ComparedAlternate, Comparison } from "@/lib/parts/compare";
import { formatCost } from "@/lib/parts/sheet";
import { updateWorkspace } from "@/lib/projects/store";
import type { Approval, ApprovalState, Decision, Workspace } from "@/lib/projects/types";
import { decideApproval, decisionNeedsNote, requestApproval } from "@/lib/projects/workspace";
import { FitTag } from "../parts/parts-ui";
import {
  ApprovalChip,
  approvalLabel,
  panel,
  ProjectLoading,
  ProjectMissing,
  ProjectPage,
  useProject,
} from "./project-ui";

const states: ApprovalState[] = ["proposed", "pending", "approved", "rejected", "restricted"];
const decisions: Decision[] = ["approved", "rejected", "restricted"];
type Filter = ApprovalState | "all";

/** The comparison behind a part approval, from the server-computed demo comparisons. */
export function candidateFor(
  approval: Approval,
  comparisons: Record<string, Comparison>,
): { comparison: Comparison; candidate: ComparedAlternate } | null {
  if (approval.subject.kind !== "part") return null;
  const { originalMpn, candidateMpn } = approval.subject;
  const comparison = comparisons[originalMpn];
  const candidate = comparison?.alternates.find((a) => a.mpn === candidateMpn);
  return comparison && candidate ? { comparison, candidate } : null;
}

/** /app/projects/[id]/parts: every part approval, grouped by state, with the approver action. */
export function ApprovalBoard({
  projectId,
  comparisons,
}: {
  projectId: string;
  comparisons: Record<string, Comparison>;
}) {
  const data = useProject(projectId);
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filterName = useId();
  if (data === undefined) return <ProjectLoading />;
  if (data === null) return <ProjectMissing />;
  const { ws, project, approvals } = data;
  const parts = approvals.filter((a) => a.subject.kind === "part");
  const revisions = approvals.filter((a) => a.subject.kind === "design-revision");
  const selected = approvals.find((a) => a.id === selectedId) ?? null;
  const groups = states
    .filter((s) => filter === "all" || filter === s)
    .map((state) => ({ state, items: parts.filter((a) => a.state === state) }));

  return (
    <ProjectPage
      project={project}
      title="Parts approval"
      description="Each row is one candidate judged against the original. Request approval, then the approver records Approved, Rejected or Restricted with a note. DesignProof shows the evidence; a person decides."
      actions={
        <>
          <LinkButton href="/app/parts" icon="file-spreadsheet">
            Open parts list
          </LinkButton>
          <LinkButton href="/app/parts/new" variant="primary" icon="replace">
            Compare parts
          </LinkButton>
        </>
      }
    >
      <fieldset className="-mt-2 flex flex-wrap items-center gap-1.5">
        <legend className="sr-only">Show approvals</legend>
        {(["all", ...states] as Filter[]).map((f) => {
          const n = f === "all" ? parts.length : parts.filter((a) => a.state === f).length;
          return (
            <label
              key={f}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pill px-3 text-ui font-semibold shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] hover:bg-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus max-lg:h-11",
                filter === f && "bg-primary text-on-primary shadow-none hover:bg-primary-hover",
              )}
            >
              <input
                type="radio"
                name={filterName}
                checked={filter === f}
                onChange={() => setFilter(f)}
                className="sr-only"
              />
              {f === "all" ? "All" : approvalLabel[f]}
              <span className="tabular-nums opacity-80">{n}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="grid min-w-0 content-start gap-6">
          {groups.map(({ state, items }) => (
            <ApprovalGroup
              key={state}
              state={state}
              items={items}
              selectedId={selectedId}
              onOpen={setSelectedId}
            />
          ))}
          {filter === "all" ? (
            <RevisionGroup
              ws={ws}
              items={revisions}
              selectedId={selectedId}
              onOpen={setSelectedId}
            />
          ) : null}
        </div>
        <div className="min-w-0 xl:sticky xl:top-20 xl:self-start">
          {selected ? (
            <ApprovalDetail
              key={selected.id}
              ws={ws}
              approval={selected}
              comparisons={comparisons}
              onClose={() => setSelectedId(null)}
            />
          ) : (
            <EmptyState
              headingLevel="h2"
              title="Open an approval."
              description="Pick a row to read the judgement, the checks to run and the values that differ, then record a decision."
            />
          )}
        </div>
      </div>
    </ProjectPage>
  );
}

function ApprovalGroup({
  state,
  items,
  selectedId,
  onOpen,
}: {
  state: ApprovalState;
  items: Approval[];
  selectedId: string | null;
  onOpen: (id: string) => void;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cn(panel, "min-w-0")}>
      <h2 id={titleId} className="flex items-center gap-2 px-4 py-3 text-subtitle">
        <ApprovalChip state={state} size="md" />
        <span className="tabular-nums">{items.length}</span>
        <span className="sr-only">{items.length === 1 ? "approval" : "approvals"}</span>
      </h2>
      {items.length ? (
        <div
          role="region"
          aria-labelledby={titleId}
          tabIndex={0}
          className="relative overflow-x-auto"
        >
          <table className="w-full min-w-[46rem] table-fixed text-ui">
            <colgroup>
              <col className="w-[24%]" />
              <col className="w-[30%]" />
              <col className="w-[16%]" />
              <col className="w-[15%]" />
              <col className="w-[15%]" />
            </colgroup>
            <thead>
              <tr className="border-y border-hairline bg-surface text-left text-caption text-ink-muted">
                <th scope="col" className="h-8 px-4 font-semibold">
                  Candidate
                </th>
                <th scope="col" className="h-8 px-3 font-semibold">
                  Original
                </th>
                <th scope="col" className="h-8 px-3 font-semibold">
                  Judgement
                </th>
                <th scope="col" className="h-8 px-3 font-semibold">
                  Requested by
                </th>
                <th scope="col" className="h-8 px-4 font-semibold">
                  Decided by
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) =>
                a.subject.kind === "part" ? (
                  <tr
                    key={a.id}
                    className={cn(
                      "border-b border-hairline last:border-0 hover:bg-surface",
                      selectedId === a.id && "bg-surface",
                    )}
                  >
                    <th
                      scope="row"
                      className={cn(
                        "h-11 px-4 text-left font-normal",
                        selectedId === a.id && "shadow-[inset_2px_0_0_var(--color-accent)]",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onOpen(a.id)}
                        aria-pressed={selectedId === a.id}
                        className="grid text-left hover:underline max-lg:min-h-11"
                      >
                        <span className="mpn font-semibold text-ink">{a.subject.candidateMpn}</span>
                        <span className="sr-only">, open approval {a.id}</span>
                      </button>
                    </th>
                    <td className="px-3">
                      <span className="mpn text-ink-muted">
                        {a.subject.designator} · {a.subject.originalMpn}
                      </span>
                    </td>
                    <td className="px-3">{a.judgement ? <FitTag fit={a.judgement} /> : "None"}</td>
                    <td className="px-3 text-ink-muted">{a.requester ?? "Not requested"}</td>
                    <td className="px-4 text-ink-muted">{a.approver ?? "Not decided"}</td>
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="border-t border-hairline px-4 py-3 text-ui text-ink-muted">
          No {approvalLabel[state]} approvals.
        </p>
      )}
    </section>
  );
}

function RevisionGroup({
  ws,
  items,
  selectedId,
  onOpen,
}: {
  ws: Workspace;
  items: Approval[];
  selectedId: string | null;
  onOpen: (id: string) => void;
}) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="revisions-title" className={cn(panel, "min-w-0")}>
      <h2 id="revisions-title" className="px-4 py-3 text-subtitle">
        Design revisions
      </h2>
      <ul className="border-t border-hairline">
        {items.map((a) => {
          if (a.subject.kind !== "design-revision") return null;
          const { artifactId, revision } = a.subject;
          const artifact = ws.artifacts.find((x) => x.id === artifactId);
          return (
            <li
              key={a.id}
              className={cn(
                "flex flex-wrap items-center gap-3 border-b border-hairline px-4 py-2.5 last:border-0",
                selectedId === a.id && "bg-surface",
              )}
            >
              <button
                type="button"
                onClick={() => onOpen(a.id)}
                aria-pressed={selectedId === a.id}
                className="text-ui font-semibold text-ink hover:underline max-lg:min-h-11"
              >
                {artifact?.name ?? artifactId} {revision}
              </button>
              <ApprovalChip state={a.state} />
              <span className="text-ui text-ink-muted">{a.requester ?? "Not requested"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ApprovalDetail({
  ws,
  approval,
  comparisons,
  onClose,
}: {
  ws: Workspace;
  approval: Approval;
  comparisons: Record<string, Comparison>;
  onClose: () => void;
}) {
  const titleId = useId();
  const found = candidateFor(approval, comparisons);
  const subject = approval.subject;
  const artifact =
    subject.kind === "design-revision"
      ? ws.artifacts.find((a) => a.id === subject.artifactId)
      : null;
  const title =
    subject.kind === "part"
      ? `${subject.candidateMpn} for ${subject.designator}`
      : `${artifact?.name ?? subject.artifactId} ${subject.revision}`;

  return (
    <section aria-labelledby={titleId} className={cn(panel, "grid gap-4 p-4 sm:p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1.5">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-data text-ink-subtle">{approval.id}</span>
            <ApprovalChip state={approval.state} size="md" />
            {approval.judgement ? <FitTag fit={approval.judgement} /> : null}
          </span>
          <h2 id={titleId} className="text-title">
            {title}
          </h2>
          {subject.kind === "part" ? (
            <p className="text-ui text-ink-muted">
              Alternate to <span className="mpn">{subject.originalMpn}</span>
            </p>
          ) : null}
        </div>
        <Button size="sm" variant="ghost" icon="x" onClick={onClose} className="max-lg:h-11">
          Close
        </Button>
      </div>

      {found ? <Evidence {...found} /> : null}
      {subject.kind === "part" && !found ? (
        <p className="text-ui text-ink-muted">
          No comparison on record for this pair. Open the parts list and compare them first.
        </p>
      ) : null}

      {approval.evidenceRefs.length ? (
        <div className="grid gap-1">
          <h3 className="text-caption text-ink-muted">Evidence</h3>
          <ul className="grid gap-1 text-ui">
            {approval.evidenceRefs.map((ref) => (
              <li key={ref} className="flex items-start gap-1.5">
                <Icon name="file-check" className="mt-0.5 text-ink-subtle" />
                {ref}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {approval.note || approval.approver ? (
        <dl className="grid gap-2 rounded-md bg-surface px-3 py-2.5 text-ui">
          {approval.approver ? (
            <div className="grid gap-0.5">
              <dt className="text-caption text-ink-muted">Decided by</dt>
              <dd>
                {approval.approver} on {approval.updatedAt}
              </dd>
            </div>
          ) : null}
          {approval.note ? (
            <div className="grid gap-0.5">
              <dt className="text-caption text-ink-muted">Note</dt>
              <dd>{approval.note}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <ApprovalActions approval={approval} />
    </section>
  );
}

function Evidence({
  comparison,
  candidate,
}: {
  comparison: Comparison;
  candidate: ComparedAlternate;
}) {
  const index = comparison.alternates.indexOf(candidate);
  const differing = comparison.rows.filter((r) => r.alternates[index]?.differs);
  return (
    <div className="grid gap-3">
      <p className="text-ui text-ink">{candidate.remark}</p>
      <dl className="grid grid-cols-2 gap-3 text-ui">
        <div className="grid gap-0.5">
          <dt className="text-caption text-ink-muted">Lifecycle</dt>
          <dd>
            <LifecycleBadge lifecycle={candidate.lifecycle} size="sm" />
          </dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-caption text-ink-muted">Cost difference</dt>
          <dd className="tabular-nums">
            {candidate.cost ? formatCost(candidate.cost) : "No price on record"}
          </dd>
        </div>
      </dl>
      <div className="grid gap-1">
        <h3 className="text-caption text-ink-muted">Values that differ</h3>
        {differing.length ? (
          <ul className="grid gap-1 text-ui">
            {differing.map((row) => {
              const value = row.alternates[index]!.value;
              return (
                <li
                  key={row.key}
                  className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-2 border-b border-hairline pb-1 last:border-0"
                >
                  <span className="text-ink-muted">{row.label}</span>
                  <span>
                    {value === null ? (
                      <span className="text-ink-subtle">Not in record</span>
                    ) : (
                      String(value)
                    )}{" "}
                    <span className="text-ink-subtle">
                      against {row.baseline === null ? "missing" : String(row.baseline)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-ui text-ink-muted">Every recorded value matches the original.</p>
        )}
      </div>
      <div className="grid gap-1">
        <h3 className="text-caption text-ink-muted">Checks to run</h3>
        <ol className="grid list-decimal gap-1 pl-5 text-ui">
          {candidate.checksToRun.map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ol>
      </div>
      <p className="text-caption font-medium text-ink-subtle">
        Demo part records. No datasheet was read and no model was called.
      </p>
    </div>
  );
}

function ApprovalActions({ approval }: { approval: Approval }) {
  const [decision, setDecision] = useState<Decision>("approved");
  const [note, setNote] = useState("");
  const name = useId();
  const needsNote = decisionNeedsNote(decision);

  if (approval.state === "pending") {
    return (
      <form
        className="grid gap-3 border-t border-hairline pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (needsNote && !note.trim()) return;
          updateWorkspace((ws) =>
            decideApproval(ws, approval.id, decision, currentUser.name, note),
          );
        }}
      >
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-label">Decision</legend>
          <div className="flex flex-wrap gap-2">
            {decisions.map((d) => (
              <label
                key={d}
                className={cn(
                  "flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-ui font-semibold shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus max-lg:h-11",
                  decision === d && "bg-surface shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
                )}
              >
                <input
                  type="radio"
                  name={name}
                  checked={decision === d}
                  onChange={() => setDecision(d)}
                  className="size-4 accent-[var(--color-accent)]"
                />
                {approvalLabel[d]}
              </label>
            ))}
          </div>
        </fieldset>
        <Field
          label={needsNote ? "Note (required)" : "Note"}
          hint={
            needsNote
              ? "Say why, and what would change the decision."
              : "Optional. What you checked."
          }
        >
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              aria-describedby={describedBy}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-16"
            />
          )}
        </Field>
        <Button
          type="submit"
          variant="primary"
          icon="stamp"
          disabled={needsNote && !note.trim()}
          className="w-fit max-lg:h-11"
        >
          Record decision
        </Button>
        <p className="text-caption font-medium text-ink-subtle">
          Demo workspace: you act as the approver ({currentUser.name}). Multi-user approval arrives
          with sign-in.
        </p>
      </form>
    );
  }

  const label = approval.state === "proposed" ? "Request approval" : "Request approval again";
  return (
    <div className="grid gap-2 border-t border-hairline pt-4">
      <Button
        variant={approval.state === "proposed" ? "primary" : "secondary"}
        icon="stamp"
        className="w-fit max-lg:h-11"
        onClick={() =>
          updateWorkspace(
            (ws) =>
              requestApproval(
                ws,
                approval.projectId,
                approval.subject,
                approval.judgement,
                currentUser.name,
              ).workspace,
          )
        }
      >
        {label}
      </Button>
      <p className="text-caption font-medium text-ink-subtle">
        The approval moves to Pending for the approver.
      </p>
    </div>
  );
}
