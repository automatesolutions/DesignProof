// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { findAlternates, findRecord, vendorRecords } from "@/fixtures/parts/records";
import { demoProjectId, demoWorkspace } from "@/fixtures/projects/power-board";
import { compareAlternates } from "@/lib/parts/compare";
import { createSessionStore } from "@/lib/session-store";
import {
  clauseTemplates,
  productCategories,
  standards,
  suggestApplicability,
  suggestEvaluation,
  suggestStandardsMap,
} from "./catalog";
import {
  addStandard,
  createProject,
  decideApproval,
  decideEvaluation,
  linkedClauseChecks,
  projectData,
  requestApproval,
  setApplicability,
  setFindingStatus,
} from "./workspace";

const std = (id: string) => standards.find((s) => s.id === id)!;

describe("standards catalogue", () => {
  it("has every required designation exactly once", () => {
    const required = [
      "IEC 62368-1",
      "IEC 60335-1",
      "IEC 60601-1",
      "IEC 61010-1",
      "UL 62368-1",
      "UL 94",
      "CISPR 32",
      "FCC Part 15",
      "CE LVD",
      "CE EMC",
      "RoHS",
      "REACH",
      "WEEE",
      "IP rating",
      "IPC-2221",
      "IPC-2152",
      "IPC-7351",
      "IPC-A-610",
    ];
    const designations = standards.map((s) => s.designation);
    expect(new Set(designations).size).toBe(designations.length);
    for (const d of required) expect(designations).toContain(d);
  });

  it("gives every standard at least one clause check, mapped or not", () => {
    for (const s of standards) expect(clauseTemplates[s.id]?.length ?? 0).toBeGreaterThan(0);
  });

  it("labels medical electrical as higher risk", () => {
    const medical = productCategories.find((c) => c.id === "medical")!;
    expect(medical.higherRisk).toBe(true);
    expect(medical.notes).toMatch(/Higher risk/);
  });

  it("suggests from category and market", () => {
    expect(suggestApplicability(std("iec-61010-1"), "industrial-lab", ["eu"]).applicability).toBe(
      "applicable",
    );
    expect(suggestApplicability(std("iec-60601-1"), "industrial-lab", ["eu"]).applicability).toBe(
      "not_applicable",
    );
    const fccInEu = suggestApplicability(std("fcc-part-15"), "industrial-lab", ["eu"]);
    expect(fccInEu.applicability).toBe("not_applicable");
    expect(fccInEu.reason).toBe("Applies in US, which is not a target market.");
    expect(suggestApplicability(std("rohs"), "ite-av", ["other"]).applicability).toBe("maybe");
  });

  it("never claims certification or compliance in a reason", () => {
    const map = productCategories.flatMap((c) =>
      suggestStandardsMap("p", c.id, ["eu", "us", "uk", "ca"]),
    );
    for (const row of map) expect(row.reason).not.toMatch(/certif|complian|passes/i);
  });
});

describe("evaluation suggestions", () => {
  it("is Needed for an Applicable link, Deferred for Maybe, Not needed otherwise", () => {
    const map = suggestStandardsMap("p", "industrial-lab", ["eu", "us"]);
    expect(suggestEvaluation(["iec-61010-1"], map).suggested).toBe("needed");
    expect(suggestEvaluation(["ul-94"], map).suggested).toBe("deferred");
    expect(suggestEvaluation(["iec-60601-1"], map)).toEqual({
      suggested: "not_needed",
      reason: "No linked standard is marked Applicable for this project.",
    });
  });
});

describe("demo workspace", () => {
  const ws = demoWorkspace();
  const data = projectData(ws, demoProjectId);

  it("seeds a full project", () => {
    expect(data.project?.name).toBe("Power board Rev C");
    expect(data.artifacts.map((a) => a.kind)).toEqual(["schematic", "pcb", "mechanical"]);
    expect(data.findings.some((f) => f.status === "open")).toBe(true);
    const states = new Set(data.approvals.map((a) => a.state));
    for (const s of ["proposed", "pending", "approved", "rejected", "restricted"] as const) {
      expect(states.has(s)).toBe(true);
    }
    const suggested = new Set(data.evaluations.map((e) => e.suggested));
    expect(suggested.has("needed")).toBe(true);
    expect(suggested.has("not_needed")).toBe(true);
  });

  it("stores the same judgement the comparison computes", () => {
    for (const approval of data.approvals) {
      if (approval.subject.kind !== "part") continue;
      const original = findRecord(approval.subject.originalMpn)!;
      const candidate = compareAlternates(
        original,
        findAlternates(original.mpn),
        [],
        vendorRecords,
      ).alternates.find(
        (a) => a.mpn === (approval.subject as { candidateMpn: string }).candidateMpn,
      );
      expect(candidate?.fit, approval.id).toBe(approval.judgement);
    }
  });

  it("points every finding at an existing artifact page", () => {
    for (const f of data.findings) {
      const artifact = data.artifacts.find((a) => a.id === f.artifactId);
      expect(
        artifact?.preview.pages.some((p) => p.id === f.pageId),
        f.id,
      ).toBe(true);
    }
  });

  it("links clause checks to findings and evaluations", () => {
    const row = data.standardsMap.find((r) => r.standardId === "iec-61010-1")!;
    const checks = linkedClauseChecks(ws, row);
    expect(checks.find((c) => c.clause === "cl. 6.7")?.linkedFindingIds).toEqual(["F-109"]);
    expect(checks.find((c) => c.clause === "cl. 6.8")?.linkedEvaluationIds).toEqual([
      `${demoProjectId}:ev-dielectric`,
    ]);
  });
});

describe("workspace operations", () => {
  it("creates a project with a standards map and an evaluation plan", () => {
    const { id, workspace } = createProject(
      demoWorkspace(),
      {
        name: "Kettle base",
        revision: "Rev A",
        productCategoryId: "household",
        targetMarkets: ["eu"],
        description: "",
      },
      "Ana Reyes",
    );
    expect(id).toBe("kettle-base");
    expect(workspace.currentProjectId).toBe(id);
    const data = projectData(workspace, id);
    expect(data.standardsMap.find((r) => r.standardId === "iec-60335-1")?.applicability).toBe(
      "applicable",
    );
    expect(data.evaluations.find((e) => e.name === "Leakage current")?.suggested).toBe("needed");
  });

  it("re-suggests evaluations when applicability changes", () => {
    let ws = demoWorkspace();
    const esd = `${demoProjectId}:ev-esd`;
    expect(ws.evaluations.find((e) => e.id === esd)?.suggested).toBe("needed");
    ws = setApplicability(ws, demoProjectId, "ce-emc", "not_applicable", "Not sold in the EU.");
    const item = ws.evaluations.find((e) => e.id === esd)!;
    expect(item.suggested).toBe("not_needed");
    expect(
      ws.standardsMap.find((r) => r.standardId === "ce-emc" && r.projectId === demoProjectId)
        ?.reason,
    ).toBe("Not sold in the EU.");
  });

  it("adds a standard by name with no clause mapped", () => {
    const ws = addStandard(demoWorkspace(), demoProjectId, "IEC 61326-1");
    const row = ws.standardsMap.find((r) => r.standardId === "custom-iec-61326-1")!;
    expect(row.applicability).toBe("maybe");
    expect(row.clauseChecks).toEqual([]);
  });

  it("needs a reason to waive, reject, restrict or override", () => {
    let ws = demoWorkspace();
    ws = setFindingStatus(ws, "F-101", "waived", "Adapter surge is covered by its own approval.");
    expect(ws.findings.find((f) => f.id === "F-101")?.waivedReason).toMatch(/Adapter/);
    expect(() => decideApproval(ws, "A-201", "rejected", "Ana Reyes", " ")).toThrow();
    ws = decideApproval(ws, "A-201", "approved", "Ana Reyes", "");
    expect(ws.approvals.find((a) => a.id === "A-201")?.state).toBe("approved");
    const ip = `${demoProjectId}:ev-ip`;
    expect(() => decideEvaluation(ws, ip, "needed", "")).toThrow();
    ws = decideEvaluation(ws, ip, "needed", "Customer asked for IP54.");
    expect(ws.evaluations.find((e) => e.id === ip)).toMatchObject({
      decided: "needed",
      overrideReason: "Customer asked for IP54.",
      suggested: "not_needed",
    });
  });

  it("re-opens an existing approval instead of adding a second one", () => {
    const ws = demoWorkspace();
    const subject = {
      kind: "part" as const,
      designator: "Q3",
      originalMpn: "IRLML6402TRPBF",
      candidateMpn: "SI2343CDS-T1-GE3",
    };
    const { id, workspace } = requestApproval(ws, demoProjectId, subject, "Drop-in", "Ana Reyes");
    expect(id).toBe("A-202");
    expect(workspace.approvals).toHaveLength(ws.approvals.length);
    expect(workspace.approvals.find((a) => a.id === id)?.state).toBe("pending");
  });
});

describe("session storage keys", () => {
  beforeEach(() => sessionStorage.clear());

  it("falls back to the legacy revuu key once, then writes only the new key", () => {
    sessionStorage.setItem("revuu-test", JSON.stringify({ a: 1 }));
    const store = createSessionStore<{ a: number }>("designproof-test", "revuu-test");
    expect(store.read()).toEqual({ a: 1 });
    expect(sessionStorage.getItem("designproof-test")).toBe('{"a":1}');
    expect(sessionStorage.getItem("revuu-test")).toBeNull();
    store.save(null);
    expect(store.read()).toBeNull();
  });
});
