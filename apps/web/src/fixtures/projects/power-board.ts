/**
 * Demo data. The seeded project for the demo workspace: "Power board Rev C". It reuses the parts
 * fixtures (designators and MPNs from fixtures/bom.ts and fixtures/parts/records.ts) and adds no
 * prices, stock or datasheet ratings. People are the demo workspace's fictional team.
 */
import { currentUser } from "@/fixtures/dashboard";
import { standards, suggestEvaluations, suggestStandardsMap } from "@/lib/projects/catalog";
import type {
  Approval,
  DesignArtifact,
  EvaluationItem,
  Finding,
  Project,
  StandardsMapRow,
  Workspace,
} from "@/lib/projects/types";

export const demoProjectId = "power-board-rev-c";

export const demoProject: Project = {
  id: demoProjectId,
  name: "Power board Rev C",
  revision: "Rev C",
  productCategoryId: "industrial-lab",
  targetMarkets: ["eu", "us"],
  description:
    "Power stage for a bench data logger. It takes a DC input from an external mains adapter and makes 3.3 V for the logic. TODO: record the adapter model and its approvals.",
  createdAt: "2026-11-18",
};

/** The engineer's choices on top of DesignProof's suggestions. */
const mapOverrides: Record<string, Pick<StandardsMapRow, "applicability" | "reason">> = {
  "ce-lvd": {
    applicability: "maybe",
    reason:
      "The board runs from an external adapter. Confirm the adapter's own declaration covers the mains side.",
  },
  "ip-rating": {
    applicability: "not_applicable",
    reason: "Indoor bench use. We claim no IP code.",
  },
  "ipc-2152": {
    applicability: "applicable",
    reason: "The input and buck stage carry the full load current.",
  },
};

export function demoStandardsMap(): StandardsMapRow[] {
  return suggestStandardsMap(
    demoProjectId,
    demoProject.productCategoryId,
    demoProject.targetMarkets,
  ).map((row) => ({ ...row, ...mapOverrides[row.standardId] }));
}

export const demoArtifacts: DesignArtifact[] = [
  {
    id: "sch-rev-c",
    projectId: demoProjectId,
    kind: "schematic",
    name: "Power board schematic",
    revision: "Rev C",
    source: "fixture",
    preview: {
      pages: [
        { id: "sch-1", label: "Sheet 1, power input" },
        { id: "sch-2", label: "Sheet 2, regulators" },
      ],
    },
    notes: "Drawn from the demo parts list. Not a KiCad file.",
  },
  {
    id: "pcb-rev-c",
    projectId: demoProjectId,
    kind: "pcb",
    name: "Power board layout",
    revision: "Rev C",
    source: "fixture",
    preview: {
      pages: [
        { id: "pcb-top", label: "Top layer" },
        { id: "pcb-bottom", label: "Bottom layer" },
      ],
    },
    notes: "Simplified outline. There is no Gerber viewer in this milestone.",
  },
  {
    id: "enc-rev-a",
    projectId: demoProjectId,
    kind: "mechanical",
    name: "Logger enclosure",
    revision: "Rev A",
    source: "fixture",
    preview: {
      pages: [
        { id: "mech-top", label: "Top view" },
        { id: "mech-section", label: "Section A–A" },
      ],
    },
    notes: "Simplified outline. There is no STEP viewer in this milestone.",
  },
];

export const demoFindings: Finding[] = [
  {
    id: "F-101",
    projectId: demoProjectId,
    artifactId: "sch-rev-c",
    pageId: "sch-1",
    severity: "warning",
    title: "D2 surge rating not confirmed against the adapter",
    detail:
      "D2 (SMBJ15A-13-F) clamps the DC input. The adapter's output surge figure is not on file. Confirm D2's standoff and clamping voltages against it.",
    clauseRef: "CE EMC Annex I",
    location: { label: "Sheet 1, D2", region: { x: 330, y: 160, w: 110, h: 140 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-102",
    projectId: demoProjectId,
    artifactId: "sch-rev-c",
    pageId: "sch-1",
    severity: "error",
    title: "J1 is Obsolete with no alternate on file",
    detail:
      "J1 (10118194-0001LF) is Obsolete and Rejected in the parts list. Pick a connector and update the footprint before Rev D.",
    clauseRef: null,
    location: { label: "Sheet 1, J1", region: { x: 60, y: 170, w: 130, h: 120 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-103",
    projectId: demoProjectId,
    artifactId: "sch-rev-c",
    pageId: "sch-2",
    severity: "warning",
    title: "U5 is NRND; plan a second source",
    detail:
      "U5 (LM1117IMPX-3.3/NOPB) is NRND and Restricted. Compare a pin-compatible LDO, then request approval.",
    clauseRef: null,
    location: { label: "Sheet 2, U5", region: { x: 470, y: 150, w: 150, h: 120 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-104",
    projectId: demoProjectId,
    artifactId: "sch-rev-c",
    pageId: "sch-2",
    severity: "note",
    title: "Q3 alternate is waiting for approval",
    detail: "Q3 (IRLML6402TRPBF) is EOL. DMP2035U-7 is Pending on the parts approval board.",
    clauseRef: null,
    location: { label: "Sheet 2, Q3", region: { x: 140, y: 300, w: 120, h: 120 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-105",
    projectId: demoProjectId,
    artifactId: "pcb-rev-c",
    pageId: "pcb-top",
    severity: "warning",
    title: "J1 shell to input pour spacing not confirmed",
    detail:
      "Measure the gap between the J1 shell and the VIN pour. Confirm it against the spacing table for the input voltage.",
    clauseRef: "IPC-2221 cl. 6.3",
    location: { label: "Top layer, J1 and VIN pour", region: { x: 90, y: 190, w: 150, h: 120 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-106",
    projectId: demoProjectId,
    artifactId: "pcb-rev-c",
    pageId: "pcb-top",
    severity: "note",
    title: "Keep the U2 switch-node loop small",
    detail:
      "The SW copper between U2 and L1 is the main radiator on this board. Confirm the input capacitors sit next to U2's VIN and GND pins before the pre-scan.",
    clauseRef: "FCC Part 15 §15.109",
    location: { label: "Top layer, U2 and L1", region: { x: 360, y: 150, w: 200, h: 130 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-107",
    projectId: demoProjectId,
    artifactId: "pcb-rev-c",
    pageId: "pcb-bottom",
    severity: "note",
    title: "D2 polarity mark missing on silkscreen",
    detail: "Add a cathode bar beside D2 so assembly and inspection can check its orientation.",
    clauseRef: null,
    location: { label: "Bottom layer, D2", region: { x: 520, y: 260, w: 110, h: 90 } },
    status: "resolved",
    waivedReason: null,
  },
  {
    id: "F-108",
    projectId: demoProjectId,
    artifactId: "enc-rev-a",
    pageId: "mech-top",
    severity: "warning",
    title: "Housing plastic flammability rating not on file",
    detail:
      "Ask the housing supplier for the UL 94 rating and minimum thickness of the plastic. Record it before the safety review.",
    clauseRef: null,
    location: { label: "Top view, housing", region: { x: 120, y: 90, w: 560, h: 320 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-109",
    projectId: demoProjectId,
    artifactId: "enc-rev-a",
    pageId: "mech-section",
    severity: "warning",
    title: "Lid clearance over L1 not measured",
    detail:
      "Standoffs SO1–SO4 are HSO-M3X10-BR-NI. Measure the gap from the top of L1 to the lid, and check it against the clearance for the input voltage.",
    clauseRef: "IEC 61010-1 cl. 6.7",
    location: { label: "Section A–A, L1 to lid", region: { x: 330, y: 120, w: 150, h: 130 } },
    status: "open",
    waivedReason: null,
  },
  {
    id: "F-110",
    projectId: demoProjectId,
    artifactId: "enc-rev-a",
    pageId: "mech-top",
    severity: "note",
    title: "No vent slots above U2",
    detail: "The lid has no vents. Heat from U2 and L1 leaves through the housing walls.",
    clauseRef: "IEC 61010-1 cl. 10",
    location: { label: "Top view, above U2", region: { x: 380, y: 170, w: 150, h: 110 } },
    status: "waived",
    waivedReason:
      "Indoor bench product. Vents stay closed to keep dust out; the temperature-rise test will confirm.",
  },
];

export const demoApprovals: Approval[] = [
  {
    id: "A-201",
    projectId: demoProjectId,
    subject: {
      kind: "part",
      designator: "Q3",
      originalMpn: "IRLML6402TRPBF",
      candidateMpn: "DMP2035U-7",
    },
    judgement: "Drop-in",
    state: "pending",
    requester: currentUser.name,
    approver: null,
    note: "Q3 is EOL. Second source for Rev C builds.",
    evidenceRefs: ["Comparison: IRLML6402TRPBF and DMP2035U-7, demo records", "Finding F-104"],
    updatedAt: "2026-12-01",
  },
  {
    id: "A-202",
    projectId: demoProjectId,
    subject: {
      kind: "part",
      designator: "Q3",
      originalMpn: "IRLML6402TRPBF",
      candidateMpn: "SI2343CDS-T1-GE3",
    },
    judgement: "Drop-in",
    state: "proposed",
    requester: null,
    approver: null,
    note: "",
    evidenceRefs: ["Comparison: IRLML6402TRPBF and SI2343CDS-T1-GE3, demo records"],
    updatedAt: "2026-12-01",
  },
  {
    id: "A-203",
    projectId: demoProjectId,
    subject: {
      kind: "part",
      designator: "Q3",
      originalMpn: "IRLML6402TRPBF",
      candidateMpn: "AO3401A",
    },
    judgement: "Drop-in",
    state: "approved",
    requester: currentUser.name,
    approver: "Mara Lin",
    note: "Land patterns overlaid from both datasheets. Approved as a second source.",
    evidenceRefs: ["Comparison: IRLML6402TRPBF and AO3401A, demo records"],
    updatedAt: "2026-11-27",
  },
  {
    id: "A-204",
    projectId: demoProjectId,
    subject: {
      kind: "part",
      designator: "SO1–SO4",
      originalMpn: "HSO-M3X10-BR-NI",
      candidateMpn: "HSO-M3X12-BR-NI",
    },
    judgement: "Rework",
    state: "rejected",
    requester: currentUser.name,
    approver: "Mara Lin",
    note: "12 mm lifts the board toward the lid. Keep 10 mm unless the enclosure changes.",
    evidenceRefs: [
      "Comparison: HSO-M3X10-BR-NI and HSO-M3X12-BR-NI, demo records",
      "Finding F-109",
    ],
    updatedAt: "2026-11-25",
  },
  {
    id: "A-205",
    projectId: demoProjectId,
    subject: {
      kind: "part",
      designator: "SO1–SO4",
      originalMpn: "HSO-M3X10-BR-NI",
      candidateMpn: "HSO-M3X10-AL-CA",
    },
    judgement: "Rework",
    state: "restricted",
    requester: currentUser.name,
    approver: "Mara Lin",
    note: "Use only where the standoff is not in the ground path. Revisit if the finish changes.",
    evidenceRefs: ["Comparison: HSO-M3X10-BR-NI and HSO-M3X10-AL-CA, demo records"],
    updatedAt: "2026-11-25",
  },
  {
    id: "A-206",
    projectId: demoProjectId,
    subject: { kind: "design-revision", artifactId: "sch-rev-c", revision: "Rev C" },
    judgement: null,
    state: "pending",
    requester: currentUser.name,
    approver: null,
    note: "Schematic ready for review once F-102 has an owner.",
    evidenceRefs: ["Findings on sheets 1 and 2"],
    updatedAt: "2026-12-02",
  },
];

/** The engineer's decisions on top of the suggestions. */
const evaluationDecisions: Record<
  string,
  Pick<EvaluationItem, "decided" | "overrideReason" | "status">
> = {
  "ev-dielectric": {
    decided: "not_needed",
    overrideReason:
      "The board carries only low voltage. The external adapter provides the isolation. TODO: confirm the adapter's approvals.",
    status: "not_started",
  },
  "ev-temperature": { decided: "needed", overrideReason: null, status: "planned" },
  "ev-radiated": { decided: "needed", overrideReason: null, status: "planned" },
  "ev-rohs": { decided: "needed", overrideReason: null, status: "planned" },
  "ev-ip": { decided: "not_needed", overrideReason: null, status: "not_started" },
  "ev-leakage": { decided: "not_needed", overrideReason: null, status: "not_started" },
};

export function demoEvaluations(map: StandardsMapRow[]): EvaluationItem[] {
  return suggestEvaluations(demoProjectId, map, currentUser.name).map((item) => {
    const key = item.id.slice(item.id.lastIndexOf(":") + 1);
    return { ...item, ...evaluationDecisions[key] };
  });
}

/** A fresh demo workspace: one project, fully seeded. */
export function demoWorkspace(): Workspace {
  const map = demoStandardsMap();
  return {
    version: 1,
    currentProjectId: demoProjectId,
    projects: [demoProject],
    standards,
    standardsMap: map,
    artifacts: demoArtifacts,
    findings: demoFindings,
    approvals: demoApprovals,
    evaluations: demoEvaluations(map),
  };
}
