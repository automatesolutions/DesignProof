# DesignProof requirements

Status: milestone M1 demo (branch `feat/designproof-v1`), written 2026-12-03. DesignProof was
formerly named Revuu. Everything below runs on demo fixtures and `sessionStorage`. No database,
no model call and no paid API is used in this milestone.

## 1. Purpose

DesignProof is a SaaS for hardware teams. It builds each product's design, review, parts list and
evaluation plan around the safety and environmental standards tied to that product.

The five jobs, in the order the product supports them:

1. **Review hardware designs.** PCB, schematic and mechanical artifacts, with findings tied to a
   project revision.
2. **Create a design from scratch.** One gated run on the engineer's own keys, starting from the
   product category and its standards.
3. **Compare parts in a parts-approval workflow.** Original against candidates, then Proposed,
   Pending, Approved, Rejected or Restricted.
4. **Plan evaluations.** Suggest which evaluations or tests a project needs and which it does not,
   with a reason the engineer can override.
5. **Standards first (most valuable).** Every module above reads the project's standards map.

### Assistive, never a certifier

DesignProof suggests standards, clauses and evaluations. It is not a certification body. Every
standards result shows the notice "DesignProof suggests standards and clauses to check. It is not
a certification body. Verify every clause against the official standard text." DesignProof never
says a product is certified, compliant or approved by a notified body, and never stores or shows
copyrighted standard text: only the designation, a short clause ID, a short title and a check
prompt (for example "IEC 62368-1 cl. 5.4, insulation requirements: confirm creepage for this
working voltage"). A clause check with no mapped clause says "No clause mapped yet".

## 2. Personas

| Persona                                                             | Needs                                                                                                                                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Solo hardware engineer** (primary), owns the product end to end   | Start a project, pick a product category, see which standards apply, review a schematic or PCB, approve a second source, and leave with an evaluation list. Keyboard-heavy, dense data.    |
| **Small hardware team**                                             | The same work, plus a second person who reviews findings and part approvals. The demo stays single-browser; multi-user auth is later.                                                      |
| **Approver** (QA, purchasing, compliance lead or a senior engineer) | Open a pending part or a findings list, read the cited evidence, and record Approved, Rejected or Restricted with a note. In this milestone an on-screen record is enough; print is later. |

## 3. Modules

| Module              | Route                                                         | What it does in M1                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Projects            | `/app/projects`, `/app/projects/[id]`                         | Container with name, product category, revision, target markets. Links to artifacts, parts, approvals, findings and the evaluation plan.                           |
| Standards map       | `/app/projects/[id]/standards`                                | Curated map from category and markets to candidate standards. Mark each Applicable, Maybe or Not applicable with a reason. Add a standard by name. Clause checks.  |
| Design review       | `/app/projects/[id]/review`, `/review/[artifactId]`           | Pick a schematic, PCB or mechanical artifact, walk its sheets, see finding pins, filter findings, change status (Open, Waived with reason, Resolved).              |
| Design from scratch | `/app/design`, `/app/design/new`                              | Existing gated wizard. Step 1 now collects category, markets and standards. Outputs: KiCad schematic, KiCad PCB (BOM, POS, Gerber), Onshape enclosure, design doc. |
| Parts approval      | `/app/projects/[id]/parts`, `/app/parts`, `/app/parts/[line]` | Existing import, column mapping and Drop-in / Rework / Not acceptable comparison, plus an approval board and an approver action on each comparison.                |
| Evaluation planner  | `/app/projects/[id]/evaluations`                              | Matrix of evaluations. Suggests Needed, Not needed or Deferred from the category and applicable standards. The engineer overrides with a reason.                   |

The project shell keeps the current project across Overview, Standards, Review, Design, Parts and
Evaluations. Global routes (`/app/parts`, `/app/design`) use the current project from the store.

## 4. Data model

Types live in `apps/web/src/lib/projects/types.ts`. Fixtures live in
`apps/web/src/fixtures/projects/`. Demo state is one JSON value in `sessionStorage`:

| Key                      | Holds                                                      | Legacy fallback    |
| ------------------------ | ---------------------------------------------------------- | ------------------ |
| `designproof-workspace`  | Projects, standards maps, findings, approvals, evaluations | none (new)         |
| `designproof-parts`      | The imported parts list                                    | `revuu-parts`      |
| `designproof-design-run` | The last design run                                        | `revuu-design-run` |
| `designproof-theme`      | Theme preference (`localStorage`)                          | `revuu-theme`      |

On read, an empty new key falls back to the legacy key once; the value is then written to the new
key only and the legacy key is removed.

```ts
type Market = "eu" | "us" | "uk" | "ca" | "other";
type Applicability = "applicable" | "maybe" | "not_applicable";
type StandardDomain = "safety" | "emc" | "environmental" | "materials" | "ingress" | "workmanship";

interface Project {
  id;
  name;
  revision;
  productCategoryId;
  targetMarkets: Market[];
  description;
  createdAt;
}
interface ProductCategory {
  id;
  name;
  typicalStandards: { standardId; applicability }[];
  notes;
  higherRisk?;
}
interface StandardRef {
  id;
  designation;
  domain: StandardDomain;
  officialTitle;
  markets?: Market[];
  custom?;
}
interface ClauseCheck {
  clause: string | null;
  title;
  checkPrompt;
  linkedFindingIds: string[];
  linkedEvaluationIds: string[];
}
interface StandardsMapRow {
  projectId;
  standardId;
  applicability;
  reason;
  suggested: Applicability;
  clauseChecks: ClauseCheck[];
}
interface DesignArtifact {
  id;
  projectId;
  kind: "schematic" | "pcb" | "mechanical" | "document" | "datasheet";
  name;
  revision;
  source: "uploaded" | "design-run" | "fixture";
  preview: { pages: { id; label }[] };
  notes;
}
interface Approval {
  id;
  projectId;
  subject:
    | { kind: "part"; originalMpn; candidateMpn; designator }
    | { kind: "design-revision"; artifactId; revision };
  judgement: Fit | null;
  state: ApprovalState;
  requester;
  approver: string | null;
  note;
  evidenceRefs: string[];
  updatedAt;
}
type ApprovalState = "proposed" | "pending" | "approved" | "rejected" | "restricted";
type Suggestion = "needed" | "not_needed" | "deferred";
interface EvaluationItem {
  id;
  projectId;
  name;
  method;
  suggested: Suggestion;
  decided: Suggestion | "pending";
  reason;
  overrideReason: string | null;
  standardIds: string[];
  clauseRefs: string[];
  owner;
  status: "not_started" | "planned" | "done";
}
interface Finding {
  id;
  projectId;
  artifactId;
  pageId;
  severity: "error" | "warning" | "note";
  title;
  detail;
  clauseRef: string | null;
  location: { label; region: { x; y; w; h } };
  status: "open" | "waived" | "resolved";
  waivedReason: string | null;
}
```

Parts and BOM lines keep the existing types in `apps/web/src/lib/parts/types.ts`. A parts list
belongs to the current project when it is imported from inside a project; its approval state uses
the fixed status words.

Product categories in M1: ITE and AV equipment; household appliances; industrial and laboratory;
medical electrical (labeled higher risk, assistive and limited); generic or unspecified.

Standards in M1: IEC 62368-1, IEC 60335-1, IEC 60601-1, IEC 61010-1, UL 62368-1, UL 94, CISPR 32,
FCC Part 15, CE LVD, CE EMC, RoHS, REACH, WEEE, IP rating, IPC-2221, IPC-2152, IPC-7351,
IPC-A-610, plus any standard the engineer adds by name.

### Demo project

"Power board Rev C" (id `power-board-rev-c`), industrial and laboratory category, EU and US
markets. It reuses the existing Power board Rev C parts fixtures: no new prices, stock or datasheet
numbers. It has a filled standards map, 3 artifacts (schematic, PCB, enclosure), open and closed
findings, part approvals across every state, and an evaluation plan with Needed, Deferred and
Not needed rows. The adapter model and its approvals are a TODO in the fixture description.

## 5. User flows (must work in the demo)

1. Open or create a project, choose a product category and target markets, review the suggested
   standards, mark each Applicable, Maybe or Not applicable, and see the verify notice.
2. Open Design review, pick a schematic, PCB or mechanical artifact, read a demo finding and change
   its status.
3. Start a design at `/app/design/new`. Step 1 collects category, markets and standards before the
   brief. Validation still blocks a run when safety is in focus and no standard is chosen. The
   confirm step estimates tokens and calls no model.
4. Import or open a parts list, run a demo comparison and request approval. An approver (the same
   demo user) records Approved, Rejected or Restricted with a note.
5. Open the evaluation planner, see suggested Needed and Not needed rows with reasons, override
   one, and save the reason.
6. From the project overview, move between Standards, Review, Design, Parts and Evaluations
   without losing the current project.

## 6. MVP in this branch

- Rebrand to DesignProof in code and docs (`@designproof/ui`, `@designproof/config`,
  `DesignProofMark`, `DesignProofLogo`, `/designproof-tone`).
- New project-centric app shell, command palette entries and the screens above, on fixtures.
- Marketing and pricing rewritten for the new scope, with no invented proof.
- Existing parts import, comparison math and brief validation kept and extended.
- Accessibility, contrast, light and dark themes, reduced motion. Tests updated.

## 7. Later (documented, not built)

- Datasheet fetch and RAG; live model calls for comparison, review and design.
- Secret Manager key storage (Settings Save stays disabled until then).
- Real KiCad and Onshape output; Gerber and STEP viewers.
- Official standards-text licensing and clause mapping from licensed sources.
- Supabase Auth and persistence (Drizzle), multi-user review and approval, printable approval
  records.
- Stripe billing, distributor APIs (Mouser, DigiKey), PWA, robots and sitemap.
- Cloud Run Workload Identity Federation fix after the repo rename (see the final report).
- Medical electrical stays assistive and limited until a dedicated phase with a regulatory review.

## 8. Acceptance criteria

- No user-visible "Revuu" in the running app, marketing pages, metadata or touched docs, except one
  "formerly Revuu" note and the unchanged GCP ids in deploy docs.
- Package names are `@designproof/ui` and `@designproof/config`; logo wordmark is DesignProof.
- `/designproof-tone` replaces `/revuu-tone` in the skill folder and all references.
- This file exists and matches the personas, modules, data model, flows, MVP and later lists.
- Standards results always show the assistive notice and a clause reference or "No clause mapped
  yet".
- New routes render in light and dark, are keyboard-reachable with visible focus, and never convey
  status by color alone.
- AI routes return `demo: true` and `modelCalled: false`. Settings Save stays disabled.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm check:contrast`, `pnpm build` and `pnpm e2e`
  pass. No commit, push or deploy is made by the agent.

## 9. Reference notes

Competitor copy (fetched 2026-12-03; details in `/designproof-tone`): Altium 365 and Siemens
Xpedition lead with product names and platform language; Duro and OpenBOM mix direct task lines
("Get procurement right", "Manage POs, RFQs and Inventory") with "digital thread" framing. None of
the fetched pages showed the product above the fold. Cadence and Octopart refused the fetch.
DesignProof takes the direct task-plus-object line and shows the real workspace in the hero.

Layouts: the review workspace is a split view (artifact sheets and viewer left, findings right;
stacked below `lg`). The standards map, approval board and evaluation planner are dense tables
with the verify notice above the fold. Artboards for each new screen live at `/artboards` (dev
only) at 1440, 1024 and 390 px, light and dark.
