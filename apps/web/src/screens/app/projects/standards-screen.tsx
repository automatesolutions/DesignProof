"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Button } from "@designproof/ui/components/button";
import { Field, Input, Select, Textarea } from "@designproof/ui/components/field";
import { Icon } from "@designproof/ui/components/icon";
import { cn } from "@designproof/ui/lib/cn";
import {
  applicabilityLabel,
  domainLabel,
  findCategory,
  productCategories,
} from "@/lib/projects/catalog";
import { updateWorkspace } from "@/lib/projects/store";
import type {
  Applicability,
  Market,
  Project,
  ProductCategoryId,
  StandardRef,
  StandardsMapRow,
  Workspace,
} from "@/lib/projects/types";
import {
  addStandard,
  linkedClauseChecks,
  setApplicability,
  updateProjectScope,
} from "@/lib/projects/workspace";
import { MarketPicker } from "./projects-screen";
import {
  ApplicabilityChip,
  panel,
  ProjectLoading,
  ProjectMissing,
  ProjectPage,
  StandardsNotice,
  useProject,
} from "./project-ui";

const order: Applicability[] = ["applicable", "maybe", "not_applicable"];

/** /app/projects/[id]/standards: one row per standard, each marked and reasoned. */
export function StandardsScreen({ projectId }: { projectId: string }) {
  const data = useProject(projectId);
  if (data === undefined) return <ProjectLoading />;
  if (data === null) return <ProjectMissing />;
  const { ws, project, standardsMap } = data;
  const rows = [...standardsMap].sort(
    (a, b) => order.indexOf(a.applicability) - order.indexOf(b.applicability),
  );
  const counts = order.map((a) => standardsMap.filter((r) => r.applicability === a).length);

  return (
    <ProjectPage
      project={project}
      title="Standards"
      description="Mark each standard Applicable, Maybe or Not applicable, with a reason. Reviews, parts approvals and the evaluation plan follow this map."
    >
      <StandardsNotice className="-mt-2" />
      <ScopeBar project={project} />

      <section aria-labelledby="map-title" className={cn(panel, "min-w-0")}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h2 id="map-title" className="text-title">
            Standards map
          </h2>
          <p className="text-ui text-ink-muted tabular-nums">
            {counts[0]} Applicable · {counts[1]} Maybe · {counts[2]} Not applicable
          </p>
        </div>
        <div
          aria-hidden
          className="hidden border-y border-hairline bg-surface px-4 text-caption text-ink-muted lg:grid lg:h-8 lg:grid-cols-[minmax(0,15rem)_6.5rem_minmax(0,17rem)_minmax(0,1fr)_8.5rem] lg:items-center lg:gap-4"
        >
          <span>Standard</span>
          <span>Domain</span>
          <span>Applicability</span>
          <span>Reason</span>
          <span className="text-right">Clause checks</span>
        </div>
        <ul className="max-lg:border-t max-lg:border-hairline">
          {rows.map((row) => (
            <StandardRow
              key={row.standardId}
              ws={ws}
              row={row}
              standard={ws.standards.find((s) => s.id === row.standardId)!}
            />
          ))}
        </ul>
        <AddStandard projectId={project.id} />
      </section>
    </ProjectPage>
  );
}

function ScopeBar({ project }: { project: Project }) {
  const [categoryId, setCategoryId] = useState<ProductCategoryId>(project.productCategoryId);
  const [chosen, setChosen] = useState<Market[]>(project.targetMarkets);
  const changed =
    categoryId !== project.productCategoryId ||
    chosen.length !== project.targetMarkets.length ||
    chosen.some((m) => !project.targetMarkets.includes(m));
  const category = findCategory(categoryId);

  return (
    <section
      aria-labelledby="scope-title"
      className={cn(panel, "grid gap-4 p-4 lg:grid-cols-[18rem_minmax(0,1fr)_auto] lg:items-end")}
    >
      <h2 id="scope-title" className="sr-only">
        Product category and target markets
      </h2>
      <Field label="Product category" hint={category.higherRisk ? category.notes : undefined}>
        {({ id, describedBy }) => (
          <Select
            id={id}
            aria-describedby={describedBy}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value as ProductCategoryId)}
            className="max-lg:h-11"
          >
            {productCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.higherRisk ? " (higher risk)" : ""}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <MarketPicker chosen={chosen} onChange={setChosen} legend="Target markets" />
      <Button
        icon="refresh-cw"
        disabled={!changed || !chosen.length}
        onClick={() =>
          updateWorkspace((ws) => updateProjectScope(ws, project.id, categoryId, chosen))
        }
        className="w-fit max-lg:h-11"
      >
        Update suggestions
      </Button>
    </section>
  );
}

function StandardRow({
  ws,
  row,
  standard,
}: {
  ws: Workspace;
  row: StandardsMapRow;
  standard: StandardRef;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reason, setReason] = useState(row.reason);
  const panelId = useId();
  const checks = linkedClauseChecks(ws, row);
  const base = `/app/projects/${encodeURIComponent(row.projectId)}`;
  const mapped = checks.filter((c) => c.clause).length;

  function mark(value: Applicability) {
    updateWorkspace((w) => setApplicability(w, row.projectId, row.standardId, value, row.reason));
  }

  return (
    <li className="border-b border-hairline last:border-b-0">
      <div className="grid gap-3 px-4 py-3 lg:grid-cols-[minmax(0,15rem)_6.5rem_minmax(0,17rem)_minmax(0,1fr)_8.5rem] lg:items-start lg:gap-4">
        <div className="grid min-w-0 gap-0.5">
          <span className="font-mono text-data font-semibold text-ink">{standard.designation}</span>
          <span className="text-[0.75rem] text-ink-subtle">{standard.officialTitle}</span>
        </div>
        <span className="text-ui text-ink-muted">
          <span className="sr-only">Domain: </span>
          {domainLabel[standard.domain]}
        </span>
        <fieldset className="grid gap-1.5">
          <legend className="sr-only">Applicability of {standard.designation}</legend>
          <div className="flex flex-wrap gap-1">
            {order.map((value) => (
              <label
                key={value}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center rounded-sm px-2 text-[0.75rem] font-semibold shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] hover:bg-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus max-lg:h-11 max-lg:px-3",
                  row.applicability === value &&
                    "bg-primary text-on-primary shadow-none hover:bg-primary-hover",
                )}
              >
                <input
                  type="radio"
                  name={`applicability-${row.standardId}`}
                  value={value}
                  checked={row.applicability === value}
                  onChange={() => mark(value)}
                  className="sr-only"
                />
                {applicabilityLabel[value]}
              </label>
            ))}
          </div>
          <span className="flex flex-wrap items-center gap-1.5">
            <ApplicabilityChip value={row.applicability} size="sm" />
            {row.applicability !== row.suggested ? (
              <span className="text-[0.75rem] text-ink-subtle">
                Suggested: {applicabilityLabel[row.suggested]}
              </span>
            ) : null}
          </span>
        </fieldset>
        <div className="grid min-w-0 gap-1.5">
          {editing ? (
            <form
              className="grid gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                updateWorkspace((w) =>
                  setApplicability(w, row.projectId, row.standardId, row.applicability, reason),
                );
                setEditing(false);
              }}
            >
              <Field label={`Reason for ${standard.designation}`}>
                {({ id }) => (
                  <Textarea
                    id={id}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="min-h-16"
                  />
                )}
              </Field>
              <div className="flex gap-2">
                <Button type="submit" size="sm" variant="primary" disabled={!reason.trim()}>
                  Save reason
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setReason(row.reason);
                    setEditing(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <>
              <p className="text-ui text-ink">
                <span className="sr-only">Reason: </span>
                {row.reason}
              </p>
              <Button
                size="sm"
                variant="link"
                className="w-fit text-ui max-lg:min-h-11"
                onClick={() => {
                  setReason(row.reason);
                  setEditing(true);
                }}
              >
                Edit reason
                <span className="sr-only"> for {standard.designation}</span>
              </Button>
            </>
          )}
        </div>
        <div className="lg:text-right">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-7 items-center gap-1 rounded-sm px-2 text-ui font-semibold text-accent hover:bg-surface max-lg:h-11 lg:-mr-2"
          >
            <Icon name={open ? "chevron-up" : "chevron-down"} />
            {checks.length
              ? `${checks.length} clause ${checks.length === 1 ? "check" : "checks"}`
              : "No clause mapped yet"}
            <span className="sr-only"> for {standard.designation}</span>
          </button>
          {checks.length && !mapped ? (
            <p className="text-[0.75rem] text-ink-subtle">No clause mapped yet</p>
          ) : null}
        </div>
      </div>

      {open ? (
        <div id={panelId} className="border-t border-hairline bg-surface px-4 py-3">
          {checks.length ? (
            <ul className="grid gap-3">
              {checks.map((check, i) => (
                <li
                  key={i}
                  className="grid gap-1 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,16rem)] md:gap-4"
                >
                  <span
                    className={cn(
                      "text-data",
                      check.clause ? "font-mono font-semibold text-ink" : "text-ink-subtle",
                    )}
                  >
                    {check.clause ?? "No clause mapped yet"}
                  </span>
                  <div className="grid gap-0.5">
                    <span className="text-ui font-semibold text-ink">{check.title}</span>
                    <span className="text-ui text-ink-muted">{check.checkPrompt}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-ui">
                    {check.linkedFindingIds.map((fid) => {
                      const finding = ws.findings.find((f) => f.id === fid);
                      return finding ? (
                        <Link
                          key={fid}
                          href={`${base}/review/${finding.artifactId}?finding=${fid}`}
                          className="inline-flex items-center gap-1 text-accent hover:underline max-lg:min-h-11"
                        >
                          <Icon name="scan-search" className="size-3.5" />
                          Finding {fid}
                        </Link>
                      ) : null;
                    })}
                    {check.linkedEvaluationIds.map((eid) => {
                      const evaluation = ws.evaluations.find((e) => e.id === eid);
                      return evaluation ? (
                        <Link
                          key={eid}
                          href={`${base}/evaluations#${eid}`}
                          className="inline-flex items-center gap-1 text-accent hover:underline max-lg:min-h-11"
                        >
                          <Icon name="flask-conical" className="size-3.5" />
                          {evaluation.name}
                        </Link>
                      ) : null;
                    })}
                    {!check.linkedFindingIds.length && !check.linkedEvaluationIds.length ? (
                      <span className="text-ink-subtle">No linked finding or evaluation</span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ui text-ink-muted">
              No clause mapped yet. Add the clauses to check from the official text of{" "}
              {standard.designation}.
            </p>
          )}
          <p className="mt-3 text-caption font-medium text-ink-subtle">
            Clause IDs are references to check, not the standard&rsquo;s text. Verify each one
            against the official edition you work to.
          </p>
        </div>
      ) : null}
    </li>
  );
}

function AddStandard({ projectId }: { projectId: string }) {
  const [name, setName] = useState("");
  return (
    <form
      className="flex flex-wrap items-end gap-3 border-t border-hairline px-4 py-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        updateWorkspace((ws) => addStandard(ws, projectId, name));
        setName("");
      }}
    >
      <Field
        label="Add a standard by name"
        hint="For example IEC 61326-1. It starts as Maybe with no clause mapped."
        className="min-w-[16rem] flex-1"
      >
        {({ id, describedBy }) => (
          <Input
            id={id}
            aria-describedby={describedBy}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="max-lg:h-11"
          />
        )}
      </Field>
      <Button type="submit" icon="plus" disabled={!name.trim()} className="mb-6 max-lg:h-11">
        Add standard
      </Button>
    </form>
  );
}
