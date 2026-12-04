# DesignProof

DesignProof helps hardware teams design, review and approve each product against the safety and
environmental standards it must meet. Pick a product category and target markets, and DesignProof
suggests the standards to check. Review schematic, PCB and mechanical artifacts with findings tied
to clauses, run parts through an approval workflow, and plan which evaluations the product needs.
Hardware design from scratch stays a gated run on your own model keys. (DesignProof was formerly
named Revuu.)

DesignProof is assistive. It is not a certification body. Every standards suggestion cites a
clause you must verify against the official standard text.

**Status:** milestone M1 demo. The marketing site, design system and the full app shell run on
demo fixtures in your browser tab. Live datasheet RAG, model runs, key storage, real KiCad and
Onshape files, Gerber and STEP viewers and multi-user review arrive later. They are not in the code
today. Requirements: `docs/REQUIREMENTS.md`.

## What it does

| Module              | Route                            | In this milestone                                                                                             |
| ------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Projects            | `/app/projects`                  | A project holds a product category, target markets and a revision. One demo project is seeded.                |
| Standards map       | `/app/projects/[id]/standards`   | Suggested standards, marked Applicable, Maybe or Not applicable with a reason, plus clause checks.            |
| Design review       | `/app/projects/[id]/review`      | Schematic, PCB and enclosure sheets with finding pins. Change a finding to Waived or Resolved.                |
| Design from scratch | `/app/design/new`                | Category, markets and standards first, then the brief. Refused until complete. No model is called.            |
| Parts approval      | `/app/projects/[id]/parts`       | Approval board over the Drop-in, Rework and Not acceptable comparison. Record Approved, Rejected, Restricted. |
| Evaluation planner  | `/app/projects/[id]/evaluations` | Needed, Not needed and Deferred suggestions with reasons. Override with your own reason.                      |

Parts import (`/app/parts`) reads a CSV or Excel parts list, and you confirm the columns before any
part is created. A comparison puts the original beside 1 to 4 candidates with a judgement, checks
to run and a cost difference where prices exist. In this milestone comparisons run on demo part
records: no datasheet is read and no model is called.

AI routes (`/api/design/runs`, `/api/parts/compare`) return `{ demo: true, modelCalled: false }`.
Model keys will stay on the server. They never ship in the client bundle and are never logged.

## Stack

- Next.js 16 (App Router, Cache Components) with TypeScript in strict mode
- Tailwind CSS v4 with design tokens in `packages/ui/src/tokens.css`
- Iconify Lucide icons, GSAP on the marketing pages only
- Vitest for unit tests, Playwright and axe for end-to-end and accessibility tests
- Google Cloud Run in `asia-southeast1`, images in Artifact Registry
- Planned: Supabase (Postgres, Auth, Storage) with Drizzle, Stripe billing

## Repository layout

| Path              | Contents                                                          |
| ----------------- | ----------------------------------------------------------------- |
| `apps/web`        | The Next.js app: marketing site, app shell and every module       |
| `packages/ui`     | Tokens, primitives (Button, DataTable, StatusChip) and UI scripts |
| `packages/config` | Shared TypeScript config                                          |
| `DESIGN.md`       | The design system: tokens, components, accessibility, motion      |
| `PRODUCT.md`      | Users, product purpose, constraints and brand commitments         |
| `docs`            | `REQUIREMENTS.md`: personas, modules, data model, flows           |
| `.cursor/skills`  | Project skills: `/design`, `/tweak` and `/designproof-tone`       |
| `licenses`        | Font licences and third-party notices                             |

## Get started

You need Node.js 22 and pnpm 9.12.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. Useful routes:

- `/`: marketing home. `/pricing`: plans.
- `/app`: dashboard with projects, open comparisons and parts that need an alternate. Demo data.
- `/app/projects/power-board-rev-c`: the demo project overview. Standards, Review, Design, Parts
  and Evaluations are in the sidebar.
- `/app/parts`: import the demo parts list or start a comparison.
- `/app/design`: hardware design. The wizard checks inputs; no run calls a model.
- `/app/settings`: where model keys will connect. Key storage is not live yet.
- `/design-system`: every token and primitive on one page.
- `/artboards`: each screen at 1440, 1024 and 390 px in light and dark. Dev only.

In development, press Alt+T to open the tweak panel. It edits spacing, type and color tokens
live. See `.cursor/skills/tweak/SKILL.md` to write the chosen values back into `tokens.css`.

## Scripts

Run these from the repository root.

| Command               | What it does                                         |
| --------------------- | ---------------------------------------------------- |
| `pnpm dev`            | Starts the dev server                                |
| `pnpm build`          | Builds the web app for production                    |
| `pnpm start`          | Serves the production build                          |
| `pnpm lint`           | Runs ESLint and the UI package type check            |
| `pnpm typecheck`      | Generates route types, then runs `tsc`               |
| `pnpm test`           | Runs the Vitest unit tests                           |
| `pnpm e2e`            | Runs Playwright with axe against a production build  |
| `pnpm check:contrast` | Checks every token color pair against WCAG AA        |
| `pnpm tweak:bake`     | Writes values from the tweak panel into `tokens.css` |
| `pnpm format`         | Formats the repository with Prettier                 |

CI (`.github/workflows/ci.yml`) runs format, lint, type check, contrast, unit tests, build and
end-to-end tests on every pull request.

## Environment variables

| Name               | Where      | Purpose                                                  |
| ------------------ | ---------- | -------------------------------------------------------- |
| `ENABLE_ARTBOARDS` | Production | Set to `1` to serve `/artboards`. Off by default         |
| `NEXT_STANDALONE`  | Build      | Set to `1` for standalone output. The Dockerfile sets it |

Model keys belong to the engineer: Anthropic for part comparison, OpenAI or Astra MCP / API for
hardware design. When key storage arrives, they live in Secret Manager on the server, never in the
client bundle, in logs or in this repository. Distributor API keys (Mouser, DigiKey) are planned
and follow the same rule.

## Deploy

The `Dockerfile` at the root builds a standalone Node 22 image. To deploy by hand:

```bash
TAG=asia-southeast1-docker.pkg.dev/revuu-510915/revuu/web:<tag>
docker build --platform linux/amd64 -t $TAG .
docker push $TAG
gcloud run deploy revuu-web --image=$TAG --region=asia-southeast1 --project=revuu-510915
```

On Windows, standalone output needs symlinks, so build it in Docker, not on the host.

The current Cloud Run URL is https://revuu-web-228506430673.asia-southeast1.run.app. The GCP
project, Cloud Run service and Artifact Registry ids keep their original names
(`revuu-510915`, `revuu-web`). They are infrastructure ids; visitors never see them.

`.github/workflows/deploy.yml` deploys after CI passes on `main`. Before it can run, set up
Workload Identity Federation for the GitHub repository and add two repository variables:
`GCP_WIF_PROVIDER` and `GCP_DEPLOY_SA`. If the WIF provider has an attribute condition on the old
repository name (`automatesolutions/Revuu`), update it to `automatesolutions/DesignProof` in GCP,
or deploy auth fails after the rename.

## Design and copy

- Read `DESIGN.md` before changing UI. Use tokens, not raw values.
- Use `/design` to explore a new screen as artboards before building it.
- Write all user-facing text with `/designproof-tone`. No invented customers, logos, metrics or
  certification claims.
- Do not claim live RAG, model runs, official certification or production KiCad or Onshape files
  until that code exists.
  Label demo data as demo data.

## Licences

Cabinet Grotesk and Satoshi are from Fontshare (ITF Free Font License). JetBrains Mono is under
the SIL Open Font License. See `licenses/`.
