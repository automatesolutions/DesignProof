"use client";

import { Fragment, useId, useState } from "react";
import { Button } from "@designproof/ui/components/button";
import { Field, Textarea } from "@designproof/ui/components/field";
import { Icon } from "@designproof/ui/components/icon";
import { cn } from "@designproof/ui/lib/cn";
import { suggestionLabel } from "@/lib/projects/catalog";
import { updateWorkspace } from "@/lib/projects/store";
import type { EvaluationItem, Suggestion, Workspace } from "@/lib/projects/types";
import { decideEvaluation } from "@/lib/projects/workspace";
import {
  panel,
  ProjectLoading,
  ProjectMissing,
  ProjectPage,
  StandardsNotice,
  standardName,
  SuggestionChip,
  useProject,
} from "./project-ui";

const suggestionOrder: Suggestion[] = ["needed", "deferred", "not_needed"];
const statusLabel: Record<EvaluationItem["status"], string> = {
  not_started: "Not started",
  planned: "Planned",
  done: "Done",
};

/** /app/projects/[id]/evaluations: what to test, what not to, and why. */
export function EvaluationsScreen({ projectId }: { projectId: string }) {
  const data = useProject(projectId);
  if (data === undefined) return <ProjectLoading />;
  if (data === null) return <ProjectMissing />;
  const { ws, project, evaluations } = data;
  const rows = [...evaluations].sort(
    (a, b) => suggestionOrder.indexOf(a.suggested) - suggestionOrder.indexOf(b.suggested),
  );
  const undecided = evaluations.filter((e) => e.decided === "pending").length;

  return (
    <ProjectPage
      project={project}
      title="Evaluation plan"
      description="DesignProof suggests Needed, Deferred or Not needed for each evaluation from the standards map. Accept a suggestion, or override it with your reason. Not needed rows stay listed so the plan shows what was considered."
    >
      <StandardsNotice className="-mt-2" />
      <section aria-labelledby="plan-title" className={cn(panel, "min-w-0")}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h2 id="plan-title" className="text-title">
            Evaluations
          </h2>
          <p className="text-ui text-ink-muted tabular-nums">
            {evaluations.length} considered · {undecided} not decided
          </p>
        </div>
        <div
          role="region"
          aria-labelledby="plan-title"
          tabIndex={0}
          className="relative overflow-x-auto"
        >
          <table className="w-full min-w-[68rem] text-ui">
            <thead>
              <tr className="border-y border-hairline bg-surface text-left text-caption text-ink-muted">
                <th scope="col" className="h-8 w-[15rem] px-4 font-semibold">
                  Evaluation
                </th>
                <th scope="col" className="h-8 w-[16rem] px-3 font-semibold">
                  Suggestion
                </th>
                <th scope="col" className="h-8 w-[16rem] px-3 font-semibold">
                  Decision
                </th>
                <th scope="col" className="h-8 px-3 font-semibold">
                  Linked standards
                </th>
                <th scope="col" className="h-8 px-3 font-semibold">
                  Owner
                </th>
                <th scope="col" className="h-8 px-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="h-8 px-4 text-right font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <EvaluationRow key={item.id} ws={ws} item={item} />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ProjectPage>
  );
}

function EvaluationRow({ ws, item }: { ws: Workspace; item: EvaluationItem }) {
  const [editing, setEditing] = useState(false);
  const formId = useId();
  const linked = item.standardIds
    .map((id) => ({
      id,
      name: standardName(ws, id),
      applicability: ws.standardsMap.find(
        (r) => r.projectId === item.projectId && r.standardId === id,
      )?.applicability,
    }))
    .filter((s) => s.applicability && s.applicability !== "not_applicable");
  const clauseRefs = item.clauseRefs.filter((ref) => linked.some((s) => ref.startsWith(s.name)));
  const overridden = item.overrideReason !== null;

  return (
    <Fragment>
      <tr
        id={item.id}
        className={cn(
          "scroll-mt-20 border-b border-hairline align-top target:bg-surface",
          editing && "border-b-0",
        )}
      >
        <th scope="row" className="px-4 py-3 text-left font-normal">
          <span className="grid gap-0.5">
            <span className="font-semibold text-ink">{item.name}</span>
            <span className="text-[0.75rem] text-ink-subtle">{item.method}</span>
          </span>
        </th>
        <td className="px-3 py-3">
          <span className="grid justify-items-start gap-1">
            <SuggestionChip value={item.suggested} />
            <span className="text-[0.75rem] text-ink-muted">{item.reason}</span>
          </span>
        </td>
        <td className="px-3 py-3">
          <span className="grid gap-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <SuggestionChip value={item.decided} />
              {overridden ? (
                <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-ink-muted">
                  <Icon name="square-pen" className="size-3" />
                  Override
                </span>
              ) : null}
            </span>
            {overridden ? (
              <span className="text-[0.75rem] text-ink">{item.overrideReason}</span>
            ) : item.decided === "pending" ? (
              <span className="text-[0.75rem] text-ink-subtle">
                Accept or override the suggestion.
              </span>
            ) : (
              <span className="text-[0.75rem] text-ink-subtle">Suggestion accepted.</span>
            )}
          </span>
        </td>
        <td className="px-3 py-3">
          {linked.length ? (
            <span className="grid gap-1">
              {linked.map((s) => (
                <span key={s.id} className="font-mono text-data text-ink">
                  {s.name}
                </span>
              ))}
              {clauseRefs.length ? (
                <span className="text-[0.75rem] text-ink-subtle">
                  Clauses: {clauseRefs.join("; ")}
                </span>
              ) : (
                <span className="text-[0.75rem] text-ink-subtle">No clause mapped yet</span>
              )}
            </span>
          ) : (
            <span className="text-ink-subtle">None marked Applicable or Maybe</span>
          )}
        </td>
        <td className="px-3 py-3 text-ink-muted">{item.owner}</td>
        <td className="px-3 py-3 text-ink-muted">{statusLabel[item.status]}</td>
        <td className="px-4 py-3">
          <span className="flex flex-wrap justify-end gap-1.5">
            {item.decided !== item.suggested || overridden ? (
              <Button
                size="sm"
                onClick={() =>
                  updateWorkspace((w) => decideEvaluation(w, item.id, item.suggested, null))
                }
                className="max-lg:h-11"
              >
                Accept {suggestionLabel[item.suggested].toLowerCase()}
                <span className="sr-only"> for {item.name}</span>
              </Button>
            ) : null}
            <Button
              size="sm"
              variant="ghost"
              icon="square-pen"
              aria-expanded={editing}
              aria-controls={formId}
              onClick={() => setEditing((e) => !e)}
              className="max-lg:h-11"
            >
              Override
              <span className="sr-only"> {item.name}</span>
            </Button>
          </span>
        </td>
      </tr>
      {editing ? (
        <tr className="border-b border-hairline bg-surface">
          <td colSpan={7} id={formId} className="px-4 py-3">
            <OverrideForm item={item} onDone={() => setEditing(false)} />
          </td>
        </tr>
      ) : null}
    </Fragment>
  );
}

function OverrideForm({ item, onDone }: { item: EvaluationItem; onDone: () => void }) {
  const [decided, setDecided] = useState<Suggestion>(
    item.decided === "pending" || item.decided === item.suggested
      ? (suggestionOrder.find((s) => s !== item.suggested) ?? "needed")
      : item.decided,
  );
  const [reason, setReason] = useState(item.overrideReason ?? "");
  const needsReason = decided !== item.suggested;
  const name = useId();

  return (
    <form
      className="grid max-w-[48rem] gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (needsReason && !reason.trim()) return;
        updateWorkspace((w) => decideEvaluation(w, item.id, decided, needsReason ? reason : null));
        onDone();
      }}
    >
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-label">Decision for {item.name}</legend>
        <div className="flex flex-wrap gap-2">
          {suggestionOrder.map((s) => (
            <label
              key={s}
              className={cn(
                "flex h-9 cursor-pointer items-center gap-2 rounded-md bg-raised px-3 text-ui font-semibold shadow-[inset_0_0_0_1px_var(--color-hairline-strong)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus max-lg:h-11",
                decided === s && "shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
              )}
            >
              <input
                type="radio"
                name={name}
                checked={decided === s}
                onChange={() => setDecided(s)}
                className="size-4 accent-[var(--color-accent)]"
              />
              {suggestionLabel[s]}
              {s === item.suggested ? (
                <span className="font-medium text-ink-subtle">(suggested)</span>
              ) : null}
            </label>
          ))}
        </div>
      </fieldset>
      {needsReason ? (
        <Field
          label="Reason for the override (required)"
          hint="Say what you know that the standards map does not."
        >
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              aria-describedby={describedBy}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-16"
            />
          )}
        </Field>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          size="sm"
          variant="primary"
          disabled={needsReason && !reason.trim()}
          className="max-lg:h-11"
        >
          Save override
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone} className="max-lg:h-11">
          Cancel
        </Button>
      </div>
    </form>
  );
}
