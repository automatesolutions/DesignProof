/**
 * Authored SVG previews for the demo artifacts: schematic sheets, PCB layers and enclosure views.
 * Simplified drawings in an 800 × 500 viewBox, drawn from tokens. Designators and MPNs come from
 * the Power board Rev C parts fixtures. These are not KiCad, Gerber or STEP files.
 */

const ink = "var(--color-ink-muted)";
const line = "var(--color-hairline-strong)";
const fill = "var(--color-raised)";
const copper = "var(--color-accent)";
const text = "var(--color-ink)";
const subtle = "var(--color-ink-subtle)";

function Part({
  x,
  y,
  w,
  h,
  refdes,
  value,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  refdes: string;
  value?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill={fill} stroke={ink} strokeWidth={1.5} />
      <text x={x + 8} y={y + 18} fontSize={13} fontWeight={700} fill={text}>
        {refdes}
      </text>
      {value ? (
        <text x={x + 8} y={y + 34} fontSize={10} fill={subtle} fontFamily="var(--font-mono)">
          {value}
        </text>
      ) : null}
    </g>
  );
}

function Net({ d, label, lx, ly }: { d: string; label?: string; lx?: number; ly?: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke={ink} strokeWidth={1.5} />
      {label ? (
        <text x={lx} y={ly} fontSize={11} fill={subtle} fontFamily="var(--font-mono)">
          {label}
        </text>
      ) : null}
    </g>
  );
}

function Frame({ title }: { title: string }) {
  return (
    <g>
      <rect x={8} y={8} width={784} height={484} fill="none" stroke={line} strokeWidth={1} />
      <rect x={560} y={452} width={232} height={40} fill="none" stroke={line} />
      <text x={570} y={476} fontSize={11} fill={subtle}>
        {title}
      </text>
    </g>
  );
}

function SchematicPowerInput() {
  return (
    <>
      <Frame title="Power board Rev C · sheet 1 of 2 · demo" />
      <Part x={70} y={180} w={110} h={100} refdes="J1" value="10118194-0001LF" />
      <Part x={340} y={170} w={90} h={120} refdes="D2" value="SMBJ15A-13-F" />
      <Part x={540} y={150} w={150} h={70} refdes="C1, C4" value="GRM155R71C104KA88D" />
      <Net d="M180 210 H340" label="VIN" lx={240} ly={202} />
      <Net d="M430 210 H560" />
      <Net d="M180 260 H300 V380 H720" label="GND" lx={600} ly={372} />
      <Net d="M385 290 V380" />
      <Net d="M615 220 V380" />
      <Net d="M690 185 H770" label="VIN → sheet 2" lx={680} ly={140} />
      <path d="M375 230 l10 -12 l10 12 z M375 218 h20" fill="none" stroke={ink} strokeWidth={1.5} />
    </>
  );
}

function SchematicRegulators() {
  return (
    <>
      <Frame title="Power board Rev C · sheet 2 of 2 · demo" />
      <Part x={180} y={140} w={130} h={110} refdes="U2" value="TPS62133RGTR" />
      <Part x={340} y={160} w={90} h={60} refdes="L1" value="XAL4020-222MEB" />
      <Part x={480} y={160} w={130} h={100} refdes="U5" value="LM1117IMPX-3.3" />
      <Part x={150} y={310} w={100} h={100} refdes="Q3" value="IRLML6402TRPBF" />
      <Part x={420} y={330} w={100} h={60} refdes="R4, R9" value="RC0402FR-0710KL" />
      <Net d="M60 190 H180" label="VIN" lx={70} ly={182} />
      <Net d="M310 190 H340" label="SW" lx={312} ly={182} />
      <Net d="M430 190 H480" label="5V0" lx={440} ly={182} />
      <Net d="M610 190 H740" label="3V3" lx={680} ly={182} />
      <Net d="M200 250 V310" />
      <Net d="M250 360 H420" label="EN" lx={320} ly={352} />
      <Net d="M60 450 H740" label="GND" lx={70} ly={442} />
    </>
  );
}

function Pad({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={1.5} fill={copper} opacity={0.85} />;
}

function Board({ children, side }: { children: React.ReactNode; side: string }) {
  return (
    <>
      <rect
        x={40}
        y={40}
        width={720}
        height={420}
        rx={18}
        fill="var(--color-surface)"
        stroke={ink}
        strokeWidth={2}
      />
      {[
        [70, 70],
        [730, 70],
        [70, 430],
        [730, 430],
      ].map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={11}
          fill="none"
          stroke={ink}
          strokeWidth={2}
        />
      ))}
      <text x={60} y={480} fontSize={11} fill={subtle}>
        {side} · simplified outline, demo · no Gerber data
      </text>
      {children}
    </>
  );
}

function PcbTop() {
  return (
    <Board side="Top layer">
      <path
        d="M100 200 H230 V300 H100 Z"
        fill={copper}
        opacity={0.18}
        stroke={copper}
        strokeDasharray="4 3"
      />
      <text x={110} y={292} fontSize={10} fill={subtle} fontFamily="var(--font-mono)">
        VIN pour
      </text>
      <rect
        x={60}
        y={215}
        width={70}
        height={60}
        rx={4}
        fill={fill}
        stroke={ink}
        strokeWidth={1.5}
      />
      <text x={70} y={250} fontSize={12} fontWeight={700} fill={text}>
        J1
      </text>
      <Pad x={385} y={175} w={50} h={50} />
      <text x={392} y={245} fontSize={12} fontWeight={700} fill={text}>
        U2
      </text>
      <rect
        x={470}
        y={170}
        width={60}
        height={60}
        rx={4}
        fill={fill}
        stroke={ink}
        strokeWidth={1.5}
      />
      <text x={482} y={205} fontSize={12} fontWeight={700} fill={text}>
        L1
      </text>
      <path d="M435 200 H470" stroke={copper} strokeWidth={10} />
      <Pad x={600} y={300} w={70} h={40} />
      <text x={606} y={360} fontSize={12} fontWeight={700} fill={text}>
        U5
      </text>
      <Pad x={300} y={330} w={24} h={30} />
      <text x={296} y={378} fontSize={12} fontWeight={700} fill={text}>
        Q3
      </text>
      {[0, 1, 2, 3].map((i) => (
        <Pad key={i} x={300 + i * 22} y={150} w={12} h={8} />
      ))}
      <text x={300} y={142} fontSize={10} fill={subtle}>
        C1, C4
      </text>
      <path d="M230 230 H385" stroke={copper} strokeWidth={6} fill="none" />
      <path d="M530 200 H630 V300" stroke={copper} strokeWidth={6} fill="none" />
    </Board>
  );
}

function PcbBottom() {
  return (
    <Board side="Bottom layer, viewed from top">
      <rect x={60} y={60} width={680} height={380} fill={copper} opacity={0.08} />
      <rect
        x={540}
        y={280}
        width={60}
        height={40}
        rx={3}
        fill={fill}
        stroke={ink}
        strokeWidth={1.5}
      />
      <text x={552} y={305} fontSize={12} fontWeight={700} fill={text}>
        D2
      </text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={200 + i * 60} cy={380} r={8} fill={copper} />
          <text x={190 + i * 60} y={406} fontSize={10} fill={subtle}>
            TP{i + 1}
          </text>
        </g>
      ))}
      <text x={80} y={90} fontSize={11} fill={subtle} fontFamily="var(--font-mono)">
        GND pour
      </text>
    </Board>
  );
}

function EnclosureTop() {
  return (
    <>
      <rect
        x={120}
        y={90}
        width={560}
        height={320}
        rx={22}
        fill="var(--color-surface)"
        stroke={ink}
        strokeWidth={2}
      />
      <rect
        x={170}
        y={130}
        width={460}
        height={240}
        rx={10}
        fill="none"
        stroke={ink}
        strokeDasharray="6 4"
      />
      <text x={180} y={150} fontSize={11} fill={subtle}>
        Board outline (hidden)
      </text>
      {[
        [190, 150],
        [610, 150],
        [190, 350],
        [610, 350],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={9} fill={fill} stroke={ink} strokeWidth={1.5} />
          <text x={cx! + 12} y={cy! + 4} fontSize={10} fill={subtle}>
            SO{i + 1}
          </text>
        </g>
      ))}
      <rect
        x={395}
        y={185}
        width={120}
        height={80}
        rx={6}
        fill="none"
        stroke={ink}
        strokeDasharray="3 3"
      />
      <text x={405} y={230} fontSize={11} fill={subtle}>
        U2, L1 below
      </text>
      <text x={130} y={440} fontSize={11} fill={subtle}>
        Logger enclosure Rev A · top view · simplified, demo · no STEP data
      </text>
    </>
  );
}

function EnclosureSection() {
  return (
    <>
      <path d="M120 110 H680 V400 H120 Z" fill="none" stroke={ink} strokeWidth={3} />
      <text x={130} y={102} fontSize={11} fill={subtle}>
        Lid
      </text>
      <rect x={160} y={300} width={480} height={10} fill={copper} opacity={0.6} />
      <text x={170} y={326} fontSize={11} fill={subtle}>
        Board (demo)
      </text>
      {[200, 600].map((x) => (
        <g key={x}>
          <rect
            x={x - 8}
            y={310}
            width={16}
            height={90}
            fill={fill}
            stroke={ink}
            strokeWidth={1.5}
          />
          <text x={x + 12} y={360} fontSize={10} fill={subtle} fontFamily="var(--font-mono)">
            HSO-M3X10-BR-NI
          </text>
        </g>
      ))}
      <rect
        x={360}
        y={250}
        width={90}
        height={50}
        rx={4}
        fill={fill}
        stroke={ink}
        strokeWidth={1.5}
      />
      <text x={372} y={280} fontSize={12} fontWeight={700} fill={text}>
        L1
      </text>
      <path d="M405 245 V115" stroke={copper} strokeDasharray="4 3" />
      <text x={412} y={180} fontSize={10} fill={subtle}>
        gap not measured
      </text>
      <text x={130} y={440} fontSize={11} fill={subtle}>
        Section A–A · simplified, demo · no STEP data
      </text>
    </>
  );
}

const sheets: Record<string, () => React.ReactNode> = {
  "sch-1": SchematicPowerInput,
  "sch-2": SchematicRegulators,
  "pcb-top": PcbTop,
  "pcb-bottom": PcbBottom,
  "mech-top": EnclosureTop,
  "mech-section": EnclosureSection,
};

/** One artifact page. Unknown pages show an empty frame with a note. */
export function ArtifactSheet({ pageId, label }: { pageId: string; label: string }) {
  const Sheet = sheets[pageId];
  return (
    <svg
      viewBox="0 0 800 500"
      role="img"
      aria-label={`${label}. Simplified demo drawing.`}
      className="block h-auto w-full bg-raised"
      fontFamily="var(--font-sans)"
    >
      {Sheet ? (
        <Sheet />
      ) : (
        <>
          <Frame title={label} />
          <text x={400} y={250} textAnchor="middle" fontSize={14} fill={subtle}>
            No preview for this page. Open the source file in your ECAD or CAD tool.
          </text>
        </>
      )}
    </svg>
  );
}

/** Small artifact-kind marks for lists. */
export function ArtifactKindMark({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0 text-ink-subtle">
      {kind === "schematic" ? (
        <path
          d="M3 12h4l2-4 3 8 2-4h7"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : kind === "pcb" ? (
        <g fill="none" stroke="currentColor" strokeWidth={1.6}>
          <rect x={3} y={4} width={18} height={16} rx={3} />
          <path d="M7 9h5v6h5" strokeLinecap="round" />
          <circle cx={17} cy={15} r={1.5} />
        </g>
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth={1.6}>
          <path d="M4 8l8-4 8 4v8l-8 4-8-4z" strokeLinejoin="round" />
          <path d="M4 8l8 4 8-4M12 12v8" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
