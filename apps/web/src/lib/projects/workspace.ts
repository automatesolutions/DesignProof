import type { Fit } from "@/lib/parts/compare";
import {
  clauseChecksFor,
  clauseRef,
  evaluationTemplateId,
  evaluationCatalogue,
  evaluationClauseRefs,
  suggestApplicability,
  suggestEvaluation,
  suggestEvaluations,
  suggestStandardsMap,
} from "./catalog";
import type {
  Applicability,
  ApprovalSubject,
  ClauseCheck,
  Decision,
  FindingStatus,
  Market,
  ProductCategoryId,
  Project,
  StandardsMapRow,
  Suggestion,
  Workspace,
} from "./types";

/**
 * Pure operations on the demo workspace. Each returns a new workspace; the client store saves it.
 * Shared by the screens and the unit tests.
 */

const today = () => new Date().toISOString().slice(0, 10);

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "project"
  );
}

export interface NewProject {
  name: string;
  revision: string;
  productCategoryId: ProductCategoryId;
  targetMarkets: Market[];
  description: string;
}

export function createProject(ws: Workspace, input: NewProject, owner: string) {
  const base = slugify(input.name);
  let id = base;
  for (let n = 2; ws.projects.some((p) => p.id === id); n++) id = `${base}-${n}`;
  const project: Project = { id, ...input, createdAt: today() };
  const map = suggestStandardsMap(
    id,
    input.productCategoryId,
    input.targetMarkets,
    ws.standards.filter((s) => !s.custom),
  );
  return {
    id,
    workspace: {
      ...ws,
      currentProjectId: id,
      projects: [...ws.projects, project],
      standardsMap: [...ws.standardsMap, ...map],
      evaluations: [...ws.evaluations, ...suggestEvaluations(id, map, owner, ws.standards)],
    },
  };
}

/** Changes a project's category or markets and re-suggests rows the engineer has not changed. */
export function updateProjectScope(
  ws: Workspace,
  projectId: string,
  productCategoryId: ProductCategoryId,
  targetMarkets: Market[],
): Workspace {
  const projects = ws.projects.map((p) =>
    p.id === projectId ? { ...p, productCategoryId, targetMarkets } : p,
  );
  const standardsMap = ws.standardsMap.map((row) => {
    if (row.projectId !== projectId) return row;
    const standard = ws.standards.find((s) => s.id === row.standardId);
    if (!standard) return row;
    const next = suggestApplicability(standard, productCategoryId, targetMarkets);
    const untouched = row.applicability === row.suggested;
    return untouched
      ? {
          ...row,
          applicability: next.applicability,
          suggested: next.applicability,
          reason: next.reason,
        }
      : { ...row, suggested: next.applicability };
  });
  return refreshEvaluations({ ...ws, projects, standardsMap }, projectId);
}

export function setApplicability(
  ws: Workspace,
  projectId: string,
  standardId: string,
  applicability: Applicability,
  reason: string,
): Workspace {
  const standardsMap = ws.standardsMap.map((row) =>
    row.projectId === projectId && row.standardId === standardId
      ? { ...row, applicability, reason: reason.trim() || row.reason }
      : row,
  );
  return refreshEvaluations({ ...ws, standardsMap }, projectId);
}

/** Adds a standard by name. It has no clause mapped and starts as Maybe. */
export function addStandard(ws: Workspace, projectId: string, designation: string): Workspace {
  const name = designation.trim().slice(0, 80);
  if (!name) return ws;
  const existing = ws.standards.find((s) => s.designation.toLowerCase() === name.toLowerCase());
  const standard = existing ?? {
    id: `custom-${slugify(name)}`,
    designation: name,
    domain: "safety" as const,
    officialTitle: "Added by you. Record the official title from the standard.",
    custom: true,
  };
  if (ws.standardsMap.some((r) => r.projectId === projectId && r.standardId === standard.id)) {
    return ws;
  }
  const row: StandardsMapRow = {
    projectId,
    standardId: standard.id,
    applicability: "maybe",
    suggested: "maybe",
    reason: "Added by you. Set the applicability and add the clauses to check.",
    clauseChecks: existing ? clauseChecksFor(existing.id) : [],
  };
  return {
    ...ws,
    standards: existing ? ws.standards : [...ws.standards, standard],
    standardsMap: [...ws.standardsMap, row],
  };
}

/**
 * Re-suggests every evaluation from the standards map. A decision that only accepted the old
 * suggestion goes back to "pending" when the suggestion changes; an override with a reason stays.
 */
export function refreshEvaluations(ws: Workspace, projectId: string): Workspace {
  const map = ws.standardsMap.filter((r) => r.projectId === projectId);
  const evaluations = ws.evaluations.map((item) => {
    if (item.projectId !== projectId) return item;
    const next = suggestEvaluation(item.standardIds, map, ws.standards);
    const accepted = item.overrideReason === null && item.decided !== "pending";
    const stale = accepted && item.decided !== next.suggested;
    return {
      ...item,
      suggested: next.suggested,
      reason: next.reason,
      clauseRefs: evaluationClauseRefs(
        evaluationTemplateId(item.id),
        item.standardIds,
        ws.standards,
      ),
      decided: stale ? ("pending" as const) : item.decided,
    };
  });
  return { ...ws, evaluations };
}

export function setFindingStatus(
  ws: Workspace,
  findingId: string,
  status: FindingStatus,
  waivedReason: string | null = null,
): Workspace {
  return {
    ...ws,
    findings: ws.findings.map((f) =>
      f.id === findingId
        ? {
            ...f,
            status,
            waivedReason: status === "waived" ? (waivedReason?.trim() ?? null) : null,
          }
        : f,
    ),
  };
}

const sameSubject = (a: ApprovalSubject, b: ApprovalSubject) =>
  a.kind === "part" && b.kind === "part"
    ? a.originalMpn === b.originalMpn && a.candidateMpn === b.candidateMpn
    : a.kind === "design-revision" && b.kind === "design-revision"
      ? a.artifactId === b.artifactId && a.revision === b.revision
      : false;

/** Creates or re-opens the approval for a subject and sets it to Pending. */
export function requestApproval(
  ws: Workspace,
  projectId: string,
  subject: ApprovalSubject,
  judgement: Fit | null,
  requester: string,
  note = "",
  evidenceRefs: string[] = [],
): { id: string; workspace: Workspace } {
  const existing = ws.approvals.find(
    (a) => a.projectId === projectId && sameSubject(a.subject, subject),
  );
  if (existing) {
    return {
      id: existing.id,
      workspace: {
        ...ws,
        approvals: ws.approvals.map((a) =>
          a.id === existing.id
            ? {
                ...a,
                state: "pending",
                judgement: judgement ?? a.judgement,
                requester,
                approver: null,
                note: note.trim() || a.note,
                updatedAt: today(),
              }
            : a,
        ),
      },
    };
  }
  const next = ws.approvals.reduce((max, a) => Math.max(max, Number(a.id.slice(2)) || 0), 200) + 1;
  const id = `A-${next}`;
  return {
    id,
    workspace: {
      ...ws,
      approvals: [
        ...ws.approvals,
        {
          id,
          projectId,
          subject,
          judgement,
          state: "pending",
          requester,
          approver: null,
          note: note.trim(),
          evidenceRefs,
          updatedAt: today(),
        },
      ],
    },
  };
}

/** Rejected and Restricted need a note that says what would change the decision. */
export function decisionNeedsNote(decision: Decision) {
  return decision !== "approved";
}

export function decideApproval(
  ws: Workspace,
  approvalId: string,
  decision: Decision,
  approver: string,
  note: string,
): Workspace {
  if (decisionNeedsNote(decision) && !note.trim()) {
    throw new Error("A note is required to record Rejected or Restricted.");
  }
  return {
    ...ws,
    approvals: ws.approvals.map((a) =>
      a.id === approvalId
        ? { ...a, state: decision, approver, note: note.trim() || a.note, updatedAt: today() }
        : a,
    ),
  };
}

/** Accepts the suggestion (no reason) or overrides it (reason required). */
export function decideEvaluation(
  ws: Workspace,
  evaluationId: string,
  decided: Suggestion,
  reason: string | null,
): Workspace {
  return {
    ...ws,
    evaluations: ws.evaluations.map((item) => {
      if (item.id !== evaluationId) return item;
      const override = decided !== item.suggested;
      if (override && !reason?.trim()) {
        throw new Error("An override needs a reason.");
      }
      return {
        ...item,
        decided,
        overrideReason: override ? reason!.trim() : null,
        status: decided === "needed" && item.status === "not_started" ? "planned" : item.status,
      };
    }),
  };
}

export function setCurrentProject(ws: Workspace, projectId: string): Workspace {
  return ws.projects.some((p) => p.id === projectId) ? { ...ws, currentProjectId: projectId } : ws;
}

/** Clause checks with their links to findings and evaluations filled in. */
export function linkedClauseChecks(ws: Workspace, row: StandardsMapRow): ClauseCheck[] {
  const designation = ws.standards.find((s) => s.id === row.standardId)?.designation ?? "";
  const findings = ws.findings.filter((f) => f.projectId === row.projectId);
  const evaluations = ws.evaluations.filter((e) => e.projectId === row.projectId);
  return row.clauseChecks.map((check) => {
    const ref = clauseRef(designation, check.clause);
    return {
      ...check,
      linkedFindingIds: check.clause
        ? findings.filter((f) => f.clauseRef === ref).map((f) => f.id)
        : [],
      linkedEvaluationIds: evaluations.filter((e) => e.clauseRefs.includes(ref)).map((e) => e.id),
    };
  });
}

export function projectData(ws: Workspace, projectId: string) {
  const project = ws.projects.find((p) => p.id === projectId) ?? null;
  const by = <T extends { projectId: string }>(items: T[]) =>
    items.filter((i) => i.projectId === projectId);
  return {
    project,
    standardsMap: by(ws.standardsMap),
    artifacts: by(ws.artifacts),
    findings: by(ws.findings),
    approvals: by(ws.approvals),
    evaluations: by(ws.evaluations),
  };
}

export const evaluationCount = evaluationCatalogue.length;
