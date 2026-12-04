"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Button } from "@designproof/ui/components/button";
import { Field, Select, Textarea } from "@designproof/ui/components/field";
import { Icon } from "@designproof/ui/components/icon";
import { EmptyState } from "@designproof/ui/components/states";
import { cn } from "@designproof/ui/lib/cn";
import { ArtifactKindMark, ArtifactSheet } from "@/components/artifact-sheets";
import { currentUser } from "@/fixtures/dashboard";
import { updateWorkspace } from "@/lib/projects/store";
import type { DesignArtifact, Finding, FindingStatus, Severity } from "@/lib/projects/types";
import { requestApproval, setFindingStatus } from "@/lib/projects/workspace";
import {
  ApprovalChip,
  FindingStatusChip,
  panel,
  ProjectLoading,
  ProjectMissing,
  ProjectPage,
  SeverityChip,
  severityLabel,
  StandardsNotice,
  useProject,
} from "./project-ui";

const severities: Severity[] = ["error", "warning", "note"];
type StatusFilter = FindingStatus | "all";

const kindLabel: Record<DesignArtifact["kind"], string> = {
  schematic: "Schematic",
  pcb: "PCB",
  mechanical: "Mechanical",
  document: "Document",
  datasheet: "Datasheet",
};

/** /app/projects/[id]/review(/[artifactId]): artifact sheets on one side, findings on the other. */
export function ReviewScreen({
  projectId,
  artifactId,
}: {
  projectId: string;
  artifactId?: string;
}) {
  const data = useProject(projectId);
  if (data === undefined) return <ProjectLoading />;
  if (data === null) return <ProjectMissing />;
  const artifact = artifactId ? data.artifacts.find((a) => a.id === artifactId) : data.artifacts[0];
  if (!artifact) {
    return (
      <ProjectPage project={data.project} title="Design review">
        <EmptyState
          headingLevel="h2"
          title={artifactId ? "This artifact is not in the project." : "No artifacts yet."}
          description="Artifacts are schematic, PCB and mechanical files for this revision. Uploads arrive in a later release; the demo project has three."
        />
      </ProjectPage>
    );
  }
  return <Workspace key={artifact.id} data={data} artifact={artifact} />;
}

function Workspace({
  data,
  artifact,
}: {
  data: NonNullable<ReturnType<typeof useProject>>;
  artifact: DesignArtifact;
}) {
  const { project, artifacts, findings, approvals } = data;
  const params = useSearchParams();
  const requested = findings.find(
    (f) => f.id === params.get("finding") && f.artifactId === artifact.id,
  );
  const artifactFindings = findings.filter((f) => f.artifactId === artifact.id);
  const [pageId, setPageId] = useState(requested?.pageId ?? artifact.preview.pages[0]?.id ?? "");
  const [selectedId, setSelectedId] = useState<string | null>(
    requested?.id ?? artifactFindings.find((f) => f.pageId === pageId)?.id ?? null,
  );
  const [shown, setShown] = useState<Severity[]>(severities);
  const [status, setStatus] = useState<StatusFilter>("all");
  const pinRefs = useRef(new Map<string, HTMLButtonElement>());
  const base = `/app/projects/${encodeURIComponent(project.id)}`;

  const visible = artifactFindings.filter(
    (f) => shown.includes(f.severity) && (status === "all" || f.status === status),
  );
  const selected = artifactFindings.find((f) => f.id === selectedId) ?? null;
  const page = artifact.preview.pages.find((p) => p.id === pageId) ?? artifact.preview.pages[0]!;
  const onPage = visible.filter((f) => f.pageId === page.id);
  const approval = approvals.find(
    (a) => a.subject.kind === "design-revision" && a.subject.artifactId === artifact.id,
  );

  function showOnSheet(finding: Finding) {
    setPageId(finding.pageId);
    setSelectedId(finding.id);
    requestAnimationFrame(() => pinRefs.current.get(finding.id)?.focus());
  }

  return (
    <ProjectPage
      project={project}
      title="Design review"
      description="Walk each sheet, open a finding, and record whether it is resolved or waived. Findings cite the clause to check."
      actions={
        <span className="flex flex-wrap items-center gap-2">
          {approval ? <ApprovalChip state={approval.state} size="md" /> : null}
          <Button
            size="md"
            icon="stamp"
            disabled={approval?.state === "pending"}
            onClick={() =>
              updateWorkspace(
                (ws) =>
                  requestApproval(
                    ws,
                    project.id,
                    {
                      kind: "design-revision",
                      artifactId: artifact.id,
                      revision: artifact.revision,
                    },
                    null,
                    currentUser.name,
                    "",
                    [`${artifactFindings.filter((f) => f.status === "open").length} open findings`],
                  ).workspace,
              )
            }
          >
            {approval?.state === "pending"
              ? "Approval requested"
              : `Request approval of ${artifact.revision}`}
          </Button>
        </span>
      }
    >
      <nav aria-label="Artifacts" className="-mt-2 flex flex-wrap gap-2">
        {artifacts.map((a) => {
          const current = a.id === artifact.id;
          const open = findings.filter((f) => f.artifactId === a.id && f.status === "open").length;
          return (
            <Link
              key={a.id}
              href={`${base}/review/${encodeURIComponent(a.id)}`}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-md px-3 py-1.5 text-ui shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] hover:bg-surface lg:min-h-10",
                current && "bg-raised shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
              )}
            >
              <ArtifactKindMark kind={a.kind} />
              <span className="grid text-left">
                <span className="font-semibold text-ink">
                  {a.name} {a.revision}
                </span>
                <span className="text-[0.75rem] text-ink-subtle">
                  {kindLabel[a.kind]} · {open} open
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-labelledby="viewer-title" className={cn(panel, "min-w-0 self-start")}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <h2 id="viewer-title" className="text-title">
              {artifact.name} {artifact.revision}
            </h2>
            <div role="group" aria-label="Sheets" className="flex flex-wrap gap-1">
              {artifact.preview.pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === page.id}
                  onClick={() => setPageId(p.id)}
                  className={cn(
                    "h-8 rounded-sm px-2.5 text-ui font-semibold shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] hover:bg-surface max-lg:h-11",
                    p.id === page.id &&
                      "bg-primary text-on-primary shadow-none hover:bg-primary-hover",
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="relative border-t border-hairline">
            <ArtifactSheet pageId={page.id} label={page.label} />
            {selected && selected.pageId === page.id ? (
              <span
                aria-hidden
                className="pointer-events-none absolute rounded-xs border-2 border-dashed border-accent bg-accent/5"
                style={{
                  left: `${(selected.location.region.x / 800) * 100}%`,
                  top: `${(selected.location.region.y / 500) * 100}%`,
                  width: `${(selected.location.region.w / 800) * 100}%`,
                  height: `${(selected.location.region.h / 500) * 100}%`,
                }}
              />
            ) : null}
            {onPage.map((f) => (
              <button
                key={f.id}
                type="button"
                ref={(el) => {
                  if (el) pinRefs.current.set(f.id, el);
                  else pinRefs.current.delete(f.id);
                }}
                aria-label={`Finding ${f.id}, ${severityLabel(f.severity)}: ${f.title}`}
                aria-pressed={f.id === selectedId}
                onClick={() => setSelectedId(f.id)}
                className="group absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center max-lg:size-11"
                style={{
                  left: `${(f.location.region.x / 800) * 100}%`,
                  top: `${(f.location.region.y / 500) * 100}%`,
                }}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex h-6 min-w-6 items-center justify-center rounded-pill px-1.5 text-[0.6875rem] font-bold tabular-nums shadow-popover",
                    f.id === selectedId ? "bg-accent text-on-accent" : "bg-primary text-on-primary",
                  )}
                >
                  {f.id.replace("F-", "")}
                </span>
              </button>
            ))}
          </div>
          <p className="border-t border-hairline px-4 py-2.5 text-caption font-medium text-ink-subtle">
            {artifact.notes} Pins mark finding locations on this sheet.
          </p>
        </section>

        <FindingsPanel
          findings={artifactFindings}
          visible={visible}
          selected={selected}
          shown={shown}
          setShown={setShown}
          status={status}
          setStatus={setStatus}
          onSelect={(f) => setSelectedId(f.id)}
          onShow={showOnSheet}
          pageLabel={(id) => artifact.preview.pages.find((p) => p.id === id)?.label ?? id}
        />
      </div>
    </ProjectPage>
  );
}

function FindingsPanel({
  findings,
  visible,
  selected,
  shown,
  setShown,
  status,
  setStatus,
  onSelect,
  onShow,
  pageLabel,
}: {
  findings: Finding[];
  visible: Finding[];
  selected: Finding | null;
  shown: Severity[];
  setShown: (next: Severity[]) => void;
  status: StatusFilter;
  setStatus: (next: StatusFilter) => void;
  onSelect: (f: Finding) => void;
  onShow: (f: Finding) => void;
  pageLabel: (pageId: string) => string;
}) {
  return (
    <section aria-labelledby="findings-title" className={cn(panel, "grid min-w-0 content-start")}>
      <div className="grid gap-3 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="findings-title" className="text-title">
            Findings
          </h2>
          <span className="text-caption text-ink-subtle tabular-nums">
            {visible.length} of {findings.length}
          </span>
        </div>
        <StandardsNotice className="text-[0.75rem]" />
        <fieldset className="flex flex-wrap items-center gap-1.5">
          <legend className="sr-only">Severity</legend>
          {severities.map((s) => {
            const on = shown.includes(s);
            return (
              <label
                key={s}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-[0.75rem] font-semibold shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus max-lg:h-11",
                  on ? "bg-surface text-ink" : "text-ink-subtle",
                )}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) =>
                    setShown(e.target.checked ? [...shown, s] : shown.filter((x) => x !== s))
                  }
                  className="size-3.5 accent-[var(--color-accent)]"
                />
                {severityLabel(s)}
              </label>
            );
          })}
        </fieldset>
        <Field label="Status">
          {({ id }) => (
            <Select
              id={id}
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="max-lg:h-11"
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="waived">Waived</option>
              <option value="resolved">Resolved</option>
            </Select>
          )}
        </Field>
      </div>

      {visible.length ? (
        <ul aria-label="Findings for this artifact" className="border-t border-hairline">
          {visible.map((f) => (
            <li key={f.id} className="border-b border-hairline last:border-0">
              <button
                type="button"
                aria-current={selected?.id === f.id ? "true" : undefined}
                onClick={() => onSelect(f)}
                className={cn(
                  "grid w-full gap-1 px-4 py-2.5 text-left hover:bg-surface",
                  selected?.id === f.id && "bg-surface shadow-[inset_2px_0_0_var(--color-accent)]",
                )}
              >
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-data text-ink-subtle">{f.id}</span>
                  <SeverityChip value={f.severity} />
                  <FindingStatusChip value={f.status} />
                </span>
                <span className="text-ui font-semibold text-ink">{f.title}</span>
                <span className="text-[0.75rem] text-ink-subtle">{f.location.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-hairline px-4 py-6 text-ui text-ink-muted">
          No finding matches these filters.
        </p>
      )}

      {selected ? (
        <FindingDetail
          key={selected.id}
          finding={selected}
          onShow={() => onShow(selected)}
          pageLabel={pageLabel(selected.pageId)}
        />
      ) : null}
    </section>
  );
}

function FindingDetail({
  finding,
  onShow,
  pageLabel,
}: {
  finding: Finding;
  onShow: () => void;
  pageLabel: string;
}) {
  const [waiving, setWaiving] = useState(false);
  const [reason, setReason] = useState("");
  const titleId = useId();
  const set = (status: FindingStatus, why: string | null = null) =>
    updateWorkspace((ws) => setFindingStatus(ws, finding.id, status, why));

  return (
    <article
      aria-labelledby={titleId}
      className="grid gap-3 border-t-2 border-hairline-strong px-4 py-4"
    >
      <div className="grid gap-1.5">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-data text-ink-subtle">{finding.id}</span>
          <SeverityChip value={finding.severity} size="md" />
          <FindingStatusChip value={finding.status} size="md" />
        </span>
        <h3 id={titleId} className="text-subtitle">
          {finding.title}
        </h3>
      </div>
      <dl className="grid gap-2 text-ui">
        <div className="grid gap-0.5">
          <dt className="text-caption text-ink-muted">Location</dt>
          <dd className="flex flex-wrap items-center gap-2">
            {finding.location.label}
            <Button
              size="sm"
              variant="ghost"
              icon="crosshair"
              onClick={onShow}
              className="max-lg:h-11"
            >
              Show on {pageLabel.toLowerCase()}
            </Button>
          </dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-caption text-ink-muted">Clause to check</dt>
          <dd className={finding.clauseRef ? "font-mono text-data text-ink" : "text-ink-subtle"}>
            {finding.clauseRef ?? "No clause mapped yet"}
          </dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-caption text-ink-muted">Detail</dt>
          <dd className="text-ink">{finding.detail}</dd>
        </div>
        {finding.status === "waived" && finding.waivedReason ? (
          <div className="grid gap-0.5">
            <dt className="text-caption text-ink-muted">Waiver reason</dt>
            <dd className="text-ink">{finding.waivedReason}</dd>
          </div>
        ) : null}
      </dl>

      {finding.status === "open" ? (
        waiving ? (
          <form
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!reason.trim()) return;
              set("waived", reason);
              setWaiving(false);
            }}
          >
            <Field label="Reason for the waiver (required)">
              {({ id }) => (
                <Textarea
                  id={id}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="min-h-16"
                />
              )}
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                size="sm"
                variant="primary"
                disabled={!reason.trim()}
                className="max-lg:h-11"
              >
                Save waiver
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setWaiving(false)}
                className="max-lg:h-11"
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="primary"
              icon="check-circle"
              onClick={() => set("resolved")}
              className="max-lg:h-11"
            >
              Resolve finding
            </Button>
            <Button
              size="sm"
              icon="circle-slash"
              onClick={() => setWaiving(true)}
              className="max-lg:h-11"
            >
              Waive finding
            </Button>
          </div>
        )
      ) : (
        <Button size="sm" icon="undo" onClick={() => set("open")} className="w-fit max-lg:h-11">
          Reopen finding
        </Button>
      )}
      <p className="flex items-center gap-1.5 text-caption font-medium text-ink-subtle">
        <Icon name="info" className="size-3.5" />
        Demo finding. Status lives in this browser tab only.
      </p>
    </article>
  );
}
