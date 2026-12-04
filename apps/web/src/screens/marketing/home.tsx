import { Icon, type IconName } from "@designproof/ui/components/icon";
import { cn } from "@designproof/ui/lib/cn";
import { LinkButton } from "@/components/link-button";
import { AlternatesMock, DesignMock } from "./feature-mocks";
import { HeroScene } from "./hero-scene";
import { Reveal } from "./reveal";
import { EvaluationMock, StandardsMock, WorkspaceMock } from "./workspace-mocks";

const jobs: { id: string; icon: IconName; title: string; body: string }[] = [
  {
    id: "#standards",
    icon: "scale",
    title: "Standards map",
    body: "Pick the product category and target markets. DesignProof suggests the standards, and you mark each one with a reason.",
  },
  {
    id: "#review",
    icon: "scan-search",
    title: "Design review",
    body: "Walk schematic, PCB and enclosure sheets. Each finding has a severity, a location and the clause to check.",
  },
  {
    id: "#compare",
    icon: "stamp",
    title: "Parts approval",
    body: "Judge candidates against the original as Drop-in, Rework or Not acceptable, then record Approved, Rejected or Restricted.",
  },
  {
    id: "#evaluations",
    icon: "flask-conical",
    title: "Evaluation plan",
    body: "See which evaluations are Needed, Deferred or Not needed, and why. Override any of them with your reason.",
  },
];

const trust: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "scale",
    title: "Assistive, never a certifier",
    body: "DesignProof suggests standards and clauses to check. Verify each against the official text with your test house.",
  },
  {
    icon: "history",
    title: "A reason on every decision",
    body: "Applicability, waivers, approvals and overrides each carry the engineer's reason.",
  },
  {
    icon: "shield-check",
    title: "Nothing invented",
    body: "When a record has no datasheet value, price or clause, DesignProof says so instead of filling the gap.",
  },
];

const outcomes: {
  icon: IconName;
  title: string;
  body: string;
  example: string;
  note?: string;
}[] = [
  {
    icon: "scale",
    title: "Know which standards apply before layout freezes.",
    body: "The product category and target markets set the candidate standards. You mark each Applicable, Maybe or Not applicable, and the reason stays with the project.",
    example:
      "Power board Rev C is industrial and laboratory equipment for the EU and US: IEC 61010-1 is Applicable.",
  },
  {
    icon: "scan-search",
    title: "Review a revision against the clauses you must check.",
    body: "Findings sit on the sheet where the problem is, with the clause to check beside them. Resolve or waive each one, with a reason.",
    example: "F-109: lid clearance over L1 not measured. Check IEC 61010-1 cl. 6.7.",
  },
  {
    icon: "stamp",
    title: "Approve second sources with evidence QA can check.",
    body: "Each candidate lists every spec difference against the original and the checks to run. The approver records the decision and a note.",
    example: "DMP2035U-7 is Drop-in for Q3 and Pending approval.",
    note: "Page citations for every number arrive with live datasheet reading.",
  },
  {
    icon: "flask-conical",
    title: "Plan the tests you need, and record the ones you skip.",
    body: "Suggestions follow the standards map. Not needed rows stay in the plan, so a reviewer sees what was considered and why it was declined.",
    example:
      "Dielectric withstand: suggested Needed, decided Not needed, because the board carries only low voltage.",
  },
];

export function MarketingHome() {
  return (
    <>
      <section
        aria-labelledby="hero-title"
        className="mx-auto max-w-wide px-6 pt-12 pb-4 lg:px-12 lg:pt-20"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h1
            id="hero-title"
            className="text-display-md sm:text-display-lg lg:col-span-8 xl:text-display-xl"
          >
            Design each product against the standards it must meet.
          </h1>
          <div className="grid gap-6 lg:col-span-4 lg:pb-2">
            <p className="text-body-lg text-ink-muted">
              Pick the product category and markets, and see which standards to check. Then review
              the design against their clauses, approve parts on evidence, and leave with an
              evaluation plan.
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/app" variant="primary" size="lg" className="max-sm:w-full">
                Start free
              </LinkButton>
              <LinkButton
                href="/app/projects/power-board-rev-c"
                size="lg"
                className="max-sm:w-full"
              >
                See a sample project
              </LinkButton>
            </div>
            <p className="text-caption font-medium text-ink-subtle">
              Demo today on sample data. DesignProof suggests standards and clauses; it does not
              certify products.
            </p>
          </div>
        </div>
        <div className="mt-12 lg:mt-16">
          <WorkspaceMock />
        </div>
      </section>

      <section aria-labelledby="jobs-title" className="mx-auto max-w-wide px-6 py-16 lg:px-12">
        <h2 id="jobs-title" className="sr-only">
          What DesignProof does
        </h2>
        <ul className="grid gap-8 border-y border-hairline py-8 md:grid-cols-2 md:gap-12 xl:grid-cols-4">
          {jobs.map((job) => (
            <li key={job.id} className="grid content-start gap-3">
              <p className="flex items-center gap-3 font-display text-title">
                <Icon name={job.icon} className="size-6" />
                <a href={job.id} className="hover:underline">
                  {job.title}
                </a>
              </p>
              <p className="max-w-[52ch] text-body text-ink-muted">{job.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-caption font-medium text-ink-subtle">
          Also: start a design from scratch in one gated run on your own model keys.
        </p>
      </section>

      <section
        id="why"
        aria-labelledby="why-title"
        className="mx-auto max-w-wide scroll-mt-20 px-6 pt-8 pb-16 lg:px-12 lg:pb-24"
      >
        <div className="grid max-w-[46rem] gap-4">
          <h2 id="why-title" className="text-headline lg:text-display-md">
            Every decision tied to the standard behind it.
          </h2>
          <p className="text-body-lg text-ink-muted">
            For hardware engineers who own a product end to end, the teammate who reviews their
            work, and the approver who signs off.
          </p>
        </div>
        <ol className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12 xl:grid-cols-4 xl:gap-10">
          {outcomes.map((item) => (
            <li key={item.title} className="grid content-start gap-4 border-t border-ink pt-6">
              <Icon name={item.icon} className="size-6" />
              <h3 className="font-sans text-subtitle">{item.title}</h3>
              <p className="text-body text-ink-muted">{item.body}</p>
              <p className="rounded-md bg-surface px-4 py-3 text-body-sm">
                <span className="font-semibold">In the demo: </span>
                {item.example}
              </p>
              {item.note ? (
                <p className="text-caption font-medium text-ink-subtle">{item.note}</p>
              ) : null}
            </li>
          ))}
        </ol>
        <p className="mt-6 text-caption font-medium text-ink-subtle">Examples use demo data.</p>
      </section>

      <BlockSection
        id="standards"
        tone="bg-block-silk"
        title="Start from the standards, not from a blank checklist."
        body="Choose ITE and AV, household, industrial and laboratory, medical electrical or generic, and the markets you sell in. Each suggested standard comes with a reason and short clause prompts that link to findings and evaluations."
        facts={[
          "IEC 62368-1, IEC 61010-1, IEC 60335-1, IEC 60601-1, CE, FCC Part 15, RoHS, REACH, WEEE, UL 94, IPC and more",
          "Clause IDs and check prompts only. Never the standard's text",
          "Medical electrical is labeled higher risk, with limited suggestions",
        ]}
        mock={<StandardsMock />}
      />

      <section
        id="review"
        aria-labelledby="review-title"
        className="mx-auto grid max-w-content scroll-mt-20 gap-4 px-6 pt-24 lg:px-12 lg:pt-32"
      >
        <h2 id="review-title" className="text-headline lg:text-display-md">
          Approve parts on evidence, then brief the next board.
        </h2>
        <p className="max-w-[60ch] text-body-lg text-ink-muted">
          Scroll the demo: the original part, its candidates, a judgement for each, and a design
          brief that will not run until it is complete.
        </p>
      </section>

      <HeroScene />

      <BlockSection
        id="evaluations"
        tone="bg-block-fr4"
        title="An evaluation plan with its reasons."
        body="DesignProof suggests Needed, Deferred or Not needed for each evaluation from the standards you marked. Accept the suggestion, or override it and say why. Not needed rows stay in the plan."
        facts={[
          "Dielectric withstand, temperature rise, abnormal operation, emissions, ESD, ingress and more",
          "Each row links its standards and the clauses to check",
          "Owner and status on every row",
        ]}
        mock={<EvaluationMock />}
      />

      <CanvasSection
        id="compare"
        title="Every difference, marked cell by cell."
        body="Ratings, package dimensions and functional specs such as Vgs(th) and gate charge, compared with the original after unit normalization: 35 mΩ and 0.035 Ω match, 8 mm and 10 mm do not. Then request approval, and the approver records the decision."
        facts={[
          "Drop-in: same package, pin count and polarity, or same thread, length and material",
          "Rework: the board or assembly must change first",
          "Not acceptable: it cannot replace the original, for example the wrong polarity",
        ]}
        mock={<AlternatesMock />}
        flip
      />

      <BlockSection
        id="design"
        tone="bg-block-copper"
        title="Hardware design: one run, on your keys."
        body="Start from the product category, markets and standards, then fill the brief once: specification, reference designs, PCB size, stack-up, the areas that matter and enclosure size. DesignProof refuses to run until the fields your outputs need are filled, then shows the size and risk before you confirm."
        facts={[
          "Your OpenAI or Astra key pays the model, never a DesignProof key",
          "Only the outputs you pick: KiCad schematic, KiCad PCB with BOM, POS and Gerber, Onshape enclosure, design document",
          "The brief works today. Runs that make files come later",
        ]}
        mock={<DesignMock />}
      />

      <section aria-labelledby="close-title" className="px-0 py-16 md:px-6 lg:px-12 lg:py-24">
        <div className="mx-auto grid max-w-wide grid-cols-[minmax(0,1fr)] gap-10 bg-block-board px-6 py-16 text-on-block-board md:rounded-xl md:px-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16 lg:px-16 lg:py-24">
          <div className="grid content-start gap-6">
            <h2 id="close-title" className="text-headline sm:text-display-lg">
              Start your next product from its standards.
            </h2>
            <p className="max-w-[46ch] text-body-lg opacity-85">
              Free for small teams. Pricing for larger teams is set before launch.
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton
                href="/app"
                size="lg"
                className="bg-on-block-board text-block-board shadow-none hover:bg-raised max-sm:w-full"
              >
                Start free
              </LinkButton>
              <LinkButton
                href="/pricing"
                size="lg"
                variant="ghost"
                className="text-on-block-board shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-on-block-board)_45%,transparent)] hover:bg-on-block-board/10 max-sm:w-full"
              >
                See pricing
              </LinkButton>
            </div>
          </div>
          <ul className="grid content-start gap-5">
            {trust.map((item) => (
              <li key={item.title} className="grid grid-cols-[1.5rem_1fr] gap-x-3 gap-y-1">
                <Icon name={item.icon} className="mt-1 size-5" />
                <p className="text-subtitle">{item.title}</p>
                <p className="col-start-2 text-body-sm opacity-85">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function SectionCopy({
  id,
  title,
  body,
  facts,
}: {
  id: string;
  title: string;
  body: string;
  facts?: string[];
}) {
  return (
    <div className="grid content-center gap-5" data-reveal>
      <h2 id={id} className="text-headline lg:text-display-md">
        {title}
      </h2>
      <p className="max-w-[46ch] text-body-lg text-ink-muted">{body}</p>
      {facts ? (
        <ul className="grid gap-2.5 pt-2">
          {facts.map((fact) => (
            <li key={fact} className="flex items-start gap-2.5 text-body">
              <Icon name="check" className="mt-1 size-4 text-ink" />
              {fact}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function BlockSection({
  id,
  tone,
  title,
  body,
  facts,
  mock,
}: {
  id: string;
  tone: string;
  title: string;
  body: string;
  facts: string[];
  mock: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 py-8 md:px-6 lg:px-12">
      <Reveal
        className={cn(
          "mx-auto grid max-w-wide grid-cols-[minmax(0,1fr)] gap-10 px-6 py-16 md:rounded-xl md:px-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-16 lg:py-24",
          tone,
        )}
      >
        <SectionCopy id={`${id}-title`} title={title} body={body} facts={facts} />
        <div data-reveal>{mock}</div>
      </Reveal>
    </section>
  );
}

function CanvasSection({
  id,
  title,
  body,
  facts,
  mock,
  flip = false,
}: {
  id?: string;
  title: string;
  body: string;
  facts?: string[];
  mock: React.ReactNode;
  flip?: boolean;
}) {
  const headingId = `${id ?? title.slice(0, 12).replace(/\W+/g, "-").toLowerCase()}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-20 py-24 lg:py-32">
      <Reveal className="mx-auto grid max-w-content grid-cols-[minmax(0,1fr)] gap-10 px-6 lg:grid-cols-2 lg:gap-16 lg:px-12">
        <div className={cn(flip && "lg:order-2")}>
          <SectionCopy id={headingId} title={title} body={body} facts={facts} />
        </div>
        <div data-reveal className={cn(flip && "lg:order-1")}>
          {mock}
        </div>
      </Reveal>
    </section>
  );
}
