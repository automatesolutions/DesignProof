import type { Fit } from "@/lib/parts/compare";

/**
 * Projects, standards, review, approvals and evaluations. See docs/REQUIREMENTS.md, section 4.
 * There is no database in this milestone: the demo state lives in sessionStorage (store.ts).
 */

export type Market = "eu" | "us" | "uk" | "ca" | "other";

export type ProductCategoryId = "ite-av" | "household" | "industrial-lab" | "medical" | "generic";

export type Applicability = "applicable" | "maybe" | "not_applicable";

export type StandardDomain =
  "safety" | "emc" | "environmental" | "materials" | "ingress" | "workmanship";

export interface Project {
  id: string;
  name: string;
  revision: string;
  productCategoryId: ProductCategoryId;
  targetMarkets: Market[];
  description: string;
  /** Demo strings are fine, e.g. "2026-11-18". */
  createdAt: string;
}

export interface ProductCategory {
  id: ProductCategoryId;
  name: string;
  /** Standards this category usually needs, and how strongly. Anything else is Not applicable. */
  typicalStandards: {
    standardId: string;
    applicability: Exclude<Applicability, "not_applicable">;
  }[];
  notes: string;
  /** Medical electrical: suggestions are limited and assistive. */
  higherRisk?: boolean;
}

export interface StandardRef {
  id: string;
  /** Exact designation, e.g. "IEC 62368-1". */
  designation: string;
  domain: StandardDomain;
  officialTitle: string;
  /** Markets where the standard or law applies. Undefined means any market. */
  markets?: Market[];
  /** Added by the engineer by name. No clause checks are mapped. */
  custom?: boolean;
}

/** A short clause ID, a title and a check prompt. Never the standard's own text. */
export interface ClauseCheck {
  /** null when no clause is mapped yet. */
  clause: string | null;
  title: string;
  checkPrompt: string;
  linkedFindingIds: string[];
  linkedEvaluationIds: string[];
}

export interface StandardsMapRow {
  projectId: string;
  standardId: string;
  applicability: Applicability;
  /** What DesignProof suggested, kept beside the engineer's choice. */
  suggested: Applicability;
  reason: string;
  clauseChecks: ClauseCheck[];
}

export type ArtifactKind = "schematic" | "pcb" | "mechanical" | "document" | "datasheet";

export interface ArtifactPage {
  id: string;
  label: string;
}

export interface DesignArtifact {
  id: string;
  projectId: string;
  kind: ArtifactKind;
  name: string;
  revision: string;
  source: "uploaded" | "design-run" | "fixture";
  /** Fixture sheets drawn as SVG. There is no Gerber or STEP viewer in this milestone. */
  preview: { pages: ArtifactPage[] };
  notes: string;
}

export type ApprovalState = "proposed" | "pending" | "approved" | "rejected" | "restricted";
export type Decision = Extract<ApprovalState, "approved" | "rejected" | "restricted">;

export type ApprovalSubject =
  | { kind: "part"; originalMpn: string; candidateMpn: string; designator: string }
  | { kind: "design-revision"; artifactId: string; revision: string };

export interface Approval {
  id: string;
  projectId: string;
  subject: ApprovalSubject;
  /** Replacement judgement for a part, from the comparison. */
  judgement: Fit | null;
  state: ApprovalState;
  requester: string | null;
  approver: string | null;
  note: string;
  evidenceRefs: string[];
  updatedAt: string;
}

export type Suggestion = "needed" | "not_needed" | "deferred";

export interface EvaluationItem {
  id: string;
  projectId: string;
  name: string;
  method: string;
  suggested: Suggestion;
  decided: Suggestion | "pending";
  /** Why DesignProof suggested it, tied to the standards map. */
  reason: string;
  /** The engineer's reason when the decision differs from the suggestion. */
  overrideReason: string | null;
  standardIds: string[];
  clauseRefs: string[];
  owner: string;
  status: "not_started" | "planned" | "done";
}

export type Severity = "error" | "warning" | "note";
export type FindingStatus = "open" | "waived" | "resolved";

export interface Finding {
  id: string;
  projectId: string;
  artifactId: string;
  pageId: string;
  severity: Severity;
  title: string;
  detail: string;
  /** Short clause reference, or null when no clause is mapped yet. */
  clauseRef: string | null;
  /** Region in the sheet's 800 × 500 viewBox. */
  location: { label: string; region: { x: number; y: number; w: number; h: number } };
  status: FindingStatus;
  waivedReason: string | null;
}

/** Everything the demo keeps in one sessionStorage value. */
export interface Workspace {
  version: 1;
  currentProjectId: string | null;
  projects: Project[];
  standards: StandardRef[];
  standardsMap: StandardsMapRow[];
  artifacts: DesignArtifact[];
  findings: Finding[];
  approvals: Approval[];
  evaluations: EvaluationItem[];
}
