<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## DesignProof project rules

- Read `PRODUCT.md`, `DESIGN.md` and `docs/REQUIREMENTS.md` before changing product behavior or UI.
- Write every user-facing string with `/designproof-tone` (`.cursor/skills/designproof-tone`).
- AI routes stay in demo mode: they return `{ demo: true, modelCalled: false }` and call no model.
- Standards results are assistive. Show the verify notice and a clause reference or "no clause
  mapped yet". Never claim certification.
