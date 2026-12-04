# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Confirmed by Jonel (2026-10-07): Next.js App Router + TypeScript, Tailwind CSS v4 + shadcn/ui
conventions, Supabase (Postgres, Auth, Storage, Realtime, row-level security) with Drizzle,
GCP Cloud Run + Cloud Tasks + Cloud Scheduler + Secret Manager + KMS, Stripe billing.
pnpm workspace: `apps/web`, `packages/ui`, `packages/config` (later `packages/db`,
`packages/parts`, `apps/worker`, `apps/renderer`).

## Users

Hardware teams that design, review and keep products in production, and must show which standards
each product was built against:

- **Solo hardware engineers** (primary) who own a board or product end to end: start a project,
  pick a product category, see which standards apply, review a schematic or PCB, approve a second
  source, and leave with an evaluation list.
- **Small hardware teams**, where a second person reviews findings and part approvals.
- **Approvers** (QA, purchasing, compliance lead or a senior engineer) who read cited evidence and
  record Approved, Rejected or Restricted with a note.

Their jobs, in order:

1. Review hardware designs (schematic, PCB, mechanical) with findings tied to a revision.
2. Create a design from scratch: one gated run on their own keys, starting from category and
   standards.
3. Compare parts and run them through approval.
4. Decide which evaluations or tests a project needs, and which it does not, with a reason.
5. Tie all of the above to the safety and environmental standards of the product.

## Product Purpose

DesignProof builds each product's design, review, parts list and evaluation plan around the
standards tied to that product. Full requirements: `docs/REQUIREMENTS.md`.

- **Projects** hold a product category, target markets and a revision.
- **Standards map** suggests candidate standards for the category and markets. The engineer marks
  each Applicable, Maybe or Not applicable, with a reason, and checks short clause prompts.
- **Design review** walks schematic, PCB and mechanical artifacts and records findings with
  severity, location and a clause citation.
- **Design from scratch** keeps the gated brief: one run on the engineer's own OpenAI or Astra
  key, refused until the brief is complete. Outputs: KiCad schematic, KiCad PCB (BOM, POS,
  Gerber), Onshape enclosure, design document.
- **Parts approval** keeps import, column mapping and the Drop-in / Rework / Not acceptable
  comparison, and adds an approval board with an approver decision per comparison.
- **Evaluation planner** suggests Needed, Not needed or Deferred for each evaluation from the
  category and applicable standards; the engineer overrides with a reason.

DesignProof is assistive. It is not a certification body. Every standards suggestion cites a
clause the engineer must verify against the official standard text, and the product never says a
design is certified or compliant.

Success: an engineer can start a project, see which standards apply and why, review a design
against them, approve a second source on evidence, and leave with a reasoned evaluation plan in
one sitting.

## Positioning

Standards-led design review and parts approval that sits beside any ECAD tool, not another ECAD
suite or a PLM. The product's standards are the spine: review findings, part approvals and the
evaluation plan all point back to them. Design runs stay gated on the engineer's own model keys;
DesignProof does not resell model usage under its own key.

## Operating Context

- Project flow: Projects > new project (category, markets) > Standards > Review > Parts >
  Evaluations, with Design available at any point.
- Parts flow: Parts > import a parts list or start a comparison > pick the original > 1 to 4
  candidates > judgement, checks and cost > request approval > approver records a decision.
- Design flow: Design > wizard (product and standards, project, board and enclosure, outputs) >
  confirm one run with its size and risk > results with downloads per output.
- Categories of parts: electronic, mechanical, miscellaneous.
- Engineers live in dense data: BOM tables, MPNs, designators, clause IDs, datasheets. Keyboard use
  is common.
- Model keys belong to the engineer and stay server-side (Secret Manager). They are never sent to
  the client and never logged.
- Parts data from Mouser and DigiKey is planned; distributor daily quotas are a hard constraint.

## Capabilities and Constraints

- Today (M1 demo): marketing, design system, project-centric app shell, standards map, design
  review, parts import and approval board, evaluation planner, and a design wizard that validates
  inputs and builds the prompt without calling a model. All on fixtures and sessionStorage.
- Later: datasheet extraction and RAG, key storage, live model runs, printable reports, real KiCad
  and Onshape files, Gerber and STEP viewers, licensed standards text, Supabase persistence and
  multi-user review, Stripe.
- Standards applicability words: Applicable, Maybe, Not applicable. Evaluation suggestions:
  Needed, Not needed, Deferred. Finding severity: Error, Warning, Note.
- Replacement judgement words: Drop-in, Rework, Not acceptable.
- Status words: Approved, Pending, Warning, NRND, EOL, Obsolete, Rejected, Restricted, Proposed.
- Never invent prices, stock or datasheet numbers. Missing values are shown as missing.
- Never claim certification or compliance. Never show copyrighted standard text.
- Undecided: pricing amounts, any DesignProof fee on design runs, data residency region.

## Brand Commitments

- Name: DesignProof (one word, capital D and P).
- Inspired by the editorial confidence of figma.com, but with a distinct identity: no Figma logo,
  brand assets, icons, fonts or copy.
- Voice: `/designproof-tone` skill (plain engineering language, one idea per screen, no AI filler,
  assistive standards language).

## Evidence on Hand

None yet. No customers, logos, testimonials, metrics or case studies exist. Do not fabricate
them; use clearly marked placeholders.

## Product Principles

1. The product's standards are the spine. Every finding, approval and evaluation points back to
   them, and every standards result says to verify the official text.
2. The original is the reference. Every candidate is judged against the design it must fit.
3. Every number has a source page. Missing is shown as missing, never estimated.
4. A judgement comes with the checks that prove it, written as tests an engineer can run.
5. Dense, not cluttered: engineers prefer more data per screen when it is aligned and scannable.
6. Expensive runs happen once, and only on a complete brief.
7. Data shows its source and age; never present stale distributor data as live.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast on every token pair, visible focus, full keyboard operation of dense tables,
status never conveyed by color alone, reduced-motion support.
