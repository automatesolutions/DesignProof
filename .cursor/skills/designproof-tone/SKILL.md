---
name: designproof-tone
description: DesignProof's voice for every user-facing string, including marketing pages, app UI, buttons, empty states, errors, review findings, standards disclaimers, approval decisions, evaluation reasons, emails, report text and docs. Use when the user runs /designproof-tone, when writing or reviewing any copy in the DesignProof repo, or when the user corrects DesignProof wording (record the correction here).
user-invocable: true
---

# /designproof-tone

DesignProof helps hardware teams design, review and approve each product against the safety and
environmental standards it must meet. The jobs, in order: review hardware designs, create a design
from scratch (one gated run on the engineer's own keys), compare parts in a parts-approval
workflow, plan the evaluations a project needs, and tie all of it to the product's standards.
Readers are hardware, component, mechanical, compliance and QA engineers. They read datasheets
and standards for a living and distrust marketing.

Apply the layers in order. When two layers disagree, the earlier one wins.

1. Jonel's base voice: read `~/.claude/skills/my-tone/SKILL.md` and apply its banned words,
   ASD-STE100, Google tone and Apple style rules. Ignore its Kumpooni vocabulary ("car owners",
   "service shops", pesos). DesignProof vocabulary below replaces it.
2. The DesignProof rules in this file.
3. The copy rules section of `DESIGN.md` (kept in sync with this file).

## DesignProof rules

- **The name is DesignProof.** One word, capital D and P. Never "Design Proof", "Designproof" or
  "DP" in copy.
- **One idea per screen.** Each screen, section and dialog has one job. The heading says that job.
- **Plain engineering language.** Name the real object: "BOM line", "MPN", "original", "finding",
  "clause", "revision", "evaluation". Engineers trust the noun they already use.
- **Verb first on actions.** Buttons say what happens: "Import parts list", "Request approval",
  "Mark not applicable", "Record decision", "Save override". Never "Submit", "OK" or "Continue"
  when a specific verb fits.
- **Numbers are data.** Use numerals for quantities, prices, part counts and revisions. Keep units
  with values ("10 µF", "0.8 mm", "$0.042 @ 1k").
- **No filler.** Never use: simply, just, easy, seamless, delve, powerful, next-generation,
  supercharge, streamline, unlock, elevate, "AI-powered" (unless a feature truly is), "single
  platform", "digital thread", "in one place" as a whole headline.
- **No dashes or ellipses for effect.** Use a full stop or a comma. Ranges use an en dash only
  between numbers ("3–17 V").
- **Claims must be checkable.** Say what the product does, not how it feels. No invented
  customers, logos, quotes, metrics, prices, stock, datasheet numbers or certifications. Use
  clearly marked placeholders or a TODO until real evidence exists.
- **Errors name the cause and the fix.** "DigiKey did not respond. DesignProof retries in 2
  minutes. Prices shown are from 06:40." Never blame the engineer.
- **Empty states teach the next step.** Say why it is empty, then give one action.
- **Never claim what is not built.** No live RAG, model runs, official certification, or
  production KiCad or Onshape files in copy until the code exists. Label demo data as demo data.
- **Status words are fixed.** Use exactly: Approved, Pending, Warning, NRND, EOL, Obsolete,
  Rejected, Restricted, Proposed. Never synonyms ("OK", "Bad", "Deprecated").
- **Judgement words are fixed.** Drop-in, Rework, Not acceptable.
- **Sentence case** everywhere in UI, including buttons and headings. Product and standard names
  keep their own casing: DesignProof, DigiKey, Mouser, LCSC, Octopart, KiCad, Onshape, IEC, UL,
  RoHS, REACH, WEEE, CISPR, FCC.
- **US English**, contractions allowed, Oxford comma. The reader is "you"; the company is "we".

## Standards: assistive, never a certifier

DesignProof suggests which standards and clauses apply. It is not a certification body and does
not replace the official text, a test house or a notified body.

- Every standards result sits near this notice, or a shorter form of it: "DesignProof suggests
  standards and clauses to check. It is not a certification body. Verify every clause against the
  official standard text."
- Never say a product is certified, compliant, conformant, approved by a notified body, or
  "passes" a standard. Say "marked Applicable", "clause to check", "evaluation planned".
- Never paste standard text. Use the designation, a short clause ID, a short title and a check
  prompt: "IEC 62368-1 cl. 5.4, insulation requirements: confirm creepage for this working
  voltage."
- When no clause is mapped, say so: "No clause mapped yet. Add one from the official text."
- Applicability words are fixed: Applicable, Maybe, Not applicable. Each comes with a reason in
  one sentence the engineer can override.
- Medical electrical is higher risk. Say that suggestions are limited, and point to the team's
  regulatory lead.

## Review findings

- Title: the problem in under ten words, naming the designator, net or region.
  "D2 surge rating not confirmed against the adapter."
- Detail: what was seen, then the check to run. Write the check as a test an engineer can run,
  not "verify thoroughly".
- Severity words: Error, Warning, Note. Status words: Open, Waived, Resolved. A waiver always
  carries a reason in the engineer's words.

## Approval decisions

- The approver records Approved, Rejected or Restricted. A note is required for Rejected and
  Restricted, and says what would change the decision.
- Requests say what is asked: "Request approval for DMP2035U-7 as an alternate to Q3."
- Never imply the decision was automatic. DesignProof shows the evidence; a person decides.

## Evaluation reasons

- Suggestions use Needed, Not needed or Deferred, with one reason sentence tied to the standards
  map: "IEC 61010-1 is marked Applicable." / "No linked standard is marked Applicable."
- An override keeps the suggestion visible beside the decision, plus the engineer's reason.
- Not needed rows stay visible: they show what was considered and declined.

## Vocabulary

| Use                                    | Avoid                                                |
| -------------------------------------- | ---------------------------------------------------- |
| engineer, team, approver               | user, stakeholder, resource                          |
| project, revision (Rev A, Rev B)       | workspace item, version, iteration                   |
| standards map, clause to check         | compliance score, certification checklist            |
| finding                                | issue, bug, ticket                                   |
| evaluation, evaluation plan            | test suite, certification plan                       |
| BOM line                               | item, row (in copy)                                  |
| MPN (manufacturer part number)         | part code, SKU (unless distributor SKU)              |
| lifecycle: Active, NRND, EOL, Obsolete | discontinued (unless quoting a source)               |
| alternate part (in lists and tables)   | replacement, substitute (except DigiKey's own label) |
| original (the part in the design)      | baseline, reference part                             |
| Drop-in, Rework, Not acceptable        | compatible, partial, fail (on a judgement)           |
| design run                             | generation, AI magic                                 |

## What the category does

Researched Oct 2026: Altium 365 led with "Design the future with Altium 365"; Flux with "Design
PCBs with AI. Free to start."; Arena PLM and SiliconExpert with category labels and enterprise
phrases; Octopart made the search box the hero.

Researched 2026-12-03 (public pages; Cadence and Octopart refused the fetch, so they are not
quoted):

- Altium 365: H1 "Altium 365 Platform", no subhead, "Explore" and "Learn More" buttons. One direct
  line, "Lead hardware teams with tools that connect design to manufacturing", next to filler
  ("The Future of Electronics Development is Co-creation").
- Siemens Xpedition Enterprise: product name as H1, then "Enterprise PCB design & analysis for
  global teams managing complex, multi-domain designs." Photo of an engineer, not the product.
  Leans on "Integrated digital threads".
- Duro: "Your hardware tech stack starts with Duro", "AI-native, API-first". Direct feature heads
  ("Get procurement right") under vague framing ("A digital thread that just works").
- OpenBOM: category list as H1 ("Collaborative Workspace Platform for PDM, PLM, Inventory, &
  Procurement"). Direct task lines below ("Manage POs, RFQs and Inventory"). CTAs "Start a Free
  Trial" and "See Product Tour".

Take from the winners: name the task and the object in under ten words, show the real product
above the fold (none of the fetched pages did), offer a free start. Avoid product-name heroes,
"platform" category lists, "digital thread" and futurism.

## Patterns

- Hero headline: "Design each product against the standards it must meet."
- Subhead: one sentence naming review, parts approval and the evaluation plan.
- Primary CTA: "Start free". Secondary: "See a sample project".
- Section headings: a statement an engineer would agree with, not a slogan.
  "Every finding cites the clause you must check."

## Checklist (run on every string)

- Does the heading state this screen's one job?
- Does the button say exactly what happens?
- Is every claim true today, with no invented proof or certification?
- Is a standards result next to the verify notice and a clause or "no clause mapped yet"?
- Any banned word from my-tone or the filler list above?
- Are units, status words, judgement words and product names exact?

## Corrections log

When Jonel corrects DesignProof wording, add `YYYY-MM-DD · "before" → "after" · rule` here in
the same turn, and add the general rule above if one is implied.

- 2026-12-03 · "Revuu" → "DesignProof" · product renamed; "formerly Revuu" may appear once in the
  README or marketing footer.

<!-- YYYY-MM-DD · "before" → "after" · rule -->
