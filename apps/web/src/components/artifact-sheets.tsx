/**
 * Authored SVG previews for the demo artifacts: schematic sheets, PCB layers and enclosure views.
 * Drawings in an 800 × 500 viewBox. Schematic sheets use KiCad's default schematic colours and
 * symbol shapes; PCB and enclosure views are drawn from tokens. Designators, values and MPNs come
 * from the Power board Rev C parts fixtures. These are not KiCad, Gerber or STEP files.
 */

const ink = "var(--color-ink-muted)";
const line = "var(--color-hairline-strong)";
const fill = "var(--color-raised)";
const copper = "var(--color-accent)";
const text = "var(--color-ink)";
const subtle = "var(--color-ink-subtle)";

/** KiCad's default schematic colours, so the sheets read like an Eeschema plot on any theme. */
const kc = {
  paper: "#F5F4EF",
  sheet: "#840000",
  body: "#840000",
  bodyFill: "#FFFFC2",
  pinName: "#006464",
  pinNum: "#A90000",
  field: "#006464",
  extra: "#840084",
  wire: "#008400",
  label: "#0F0F0F",
  power: "#840000",
  noConnect: "#0000C2",
  note: "#0F0F0F",
};
const kFont = "Arial, Helvetica, sans-serif";

type Pt = [number, number];

function Wire({ pts }: { pts: Pt[] }) {
  return (
    <polyline
      points={pts.map((p) => p.join(",")).join(" ")}
      fill="none"
      stroke={kc.wire}
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
  );
}

function Junction({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={3} fill={kc.wire} />;
}

function NoConnect({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8`}
      stroke={kc.noConnect}
      strokeWidth={1.2}
    />
  );
}

/** Local net label: text sitting on the wire. */
function NetLabel({ x, y, name }: { x: number; y: number; name: string }) {
  return (
    <text x={x} y={y - 3} fontSize={10} fill={kc.label} fontFamily={kFont}>
      {name}
    </text>
  );
}

/** Global label: a flag shape, pointing away from the wire it ends. */
function GlobalLabel({
  x,
  y,
  name,
  dir = "right",
}: {
  x: number;
  y: number;
  name: string;
  dir?: "left" | "right";
}) {
  const w = name.length * 6.4 + 16;
  const s = dir === "right" ? 1 : -1;
  const d = `M${x} ${y} l${s * 6} -7 h${s * (w - 6)} v14 h${-s * (w - 6)} z`;
  return (
    <g>
      <path d={d} fill="none" stroke={kc.sheet} strokeWidth={1.1} />
      <text
        x={x + s * (w / 2 + 3)}
        y={y + 3.5}
        textAnchor="middle"
        fontSize={10}
        fill={kc.label}
        fontFamily={kFont}
      >
        {name}
      </text>
    </g>
  );
}

function Gnd({ x, y }: { x: number; y: number }) {
  return (
    <g stroke={kc.power} strokeWidth={1.2} fill="none">
      <path d={`M${x} ${y} v6 h7 l-7 7 l-7 -7 h7`} />
      <text
        x={x}
        y={y + 25}
        textAnchor="middle"
        fontSize={9}
        fill={kc.power}
        stroke="none"
        fontFamily={kFont}
      >
        GND
      </text>
    </g>
  );
}

/** Power port (+3V3 style): a stem with a caret, the net name above. */
function PowerPort({ x, y, name }: { x: number; y: number; name: string }) {
  return (
    <g stroke={kc.power} strokeWidth={1.2} fill="none">
      <path d={`M${x} ${y} v-10 M${x - 5} ${y - 6} l5 -5 l5 5`} />
      <text
        x={x}
        y={y - 15}
        textAnchor="middle"
        fontSize={9}
        fill={kc.power}
        stroke="none"
        fontFamily={kFont}
      >
        {name}
      </text>
    </g>
  );
}

/** Reference, value and an optional MPN field, the way KiCad stacks visible fields. */
function Fields({
  x,
  y,
  refdes,
  value,
  mpn,
  anchor = "start",
}: {
  x: number;
  y: number;
  refdes: string;
  value: string;
  mpn?: string;
  anchor?: "start" | "end";
}) {
  return (
    <g fontFamily={kFont} textAnchor={anchor}>
      <text x={x} y={y} fontSize={10} fill={kc.field}>
        {refdes}
      </text>
      <text x={x} y={y + 12} fontSize={10} fill={kc.field}>
        {value}
      </text>
      {mpn ? (
        <text x={x} y={y + 24} fontSize={8} fill={kc.extra}>
          {mpn}
        </text>
      ) : null}
    </g>
  );
}

/** Vertical two-pin parts: pin 1 at (x, y1), pin 2 at (x, y2), body centred between them. */
function Resistor({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const mid = (y1 + y2) / 2;
  return (
    <g stroke={kc.body} strokeWidth={1.2} fill="none">
      <path d={`M${x} ${y1} V${mid - 13} M${x} ${mid + 13} V${y2}`} />
      <rect x={x - 4.5} y={mid - 13} width={9} height={26} />
    </g>
  );
}

function Capacitor({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const mid = (y1 + y2) / 2;
  return (
    <g stroke={kc.body} fill="none">
      <path d={`M${x} ${y1} V${mid - 3} M${x} ${mid + 3} V${y2}`} strokeWidth={1.2} />
      <path d={`M${x - 10} ${mid - 3} h20 M${x - 10} ${mid + 3} h20`} strokeWidth={2} />
    </g>
  );
}

/** Unidirectional TVS (KiCad D_TVS-style bar): cathode at y1 (top). */
function Tvs({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const mid = (y1 + y2) / 2;
  return (
    <g stroke={kc.body} strokeWidth={1.2} fill="none">
      <path d={`M${x} ${y1} V${y2}`} />
      <path d={`M${x - 9} ${mid + 7} h18 l-9 -14 z`} />
      <path d={`M${x - 12} ${mid - 10} l3 3 h18 l3 3`} strokeWidth={1.6} />
    </g>
  );
}

/** Horizontal inductor: pin 1 at (x1, y), pin 2 at (x2, y), four turns in the middle. */
function Inductor({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const mid = (x1 + x2) / 2;
  const start = mid - 24;
  const arcs = Array.from({ length: 4 }, () => "a6 6 0 0 1 12 0").join(" ");
  return (
    <g stroke={kc.body} strokeWidth={1.2} fill="none">
      <path d={`M${x1} ${y} H${start} ${arcs} H${x2}`} />
    </g>
  );
}

type IcPin = { name: string; num?: string; at: number };

/**
 * IC box with pins. Left and right pins sit at the given y; bottom pins at the given x. Pins are
 * 20 units long, so wires meet them 20 units outside the body.
 */
function Ic({
  x,
  y,
  w,
  h,
  left = [],
  right = [],
  bottom = [],
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  left?: IcPin[];
  right?: IcPin[];
  bottom?: IcPin[];
}) {
  return (
    <g fontFamily={kFont}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={kc.bodyFill}
        stroke={kc.body}
        strokeWidth={1.4}
      />
      {left.map((p) => (
        <g key={p.name}>
          <path d={`M${x - 20} ${p.at} H${x}`} stroke={kc.body} strokeWidth={1.2} />
          <text x={x + 4} y={p.at + 3.5} fontSize={9} fill={kc.pinName}>
            {p.name}
          </text>
          {p.num ? (
            <text x={x - 10} y={p.at - 3} textAnchor="middle" fontSize={8} fill={kc.pinNum}>
              {p.num}
            </text>
          ) : null}
        </g>
      ))}
      {right.map((p) => (
        <g key={p.name}>
          <path d={`M${x + w} ${p.at} H${x + w + 20}`} stroke={kc.body} strokeWidth={1.2} />
          <text x={x + w - 4} y={p.at + 3.5} textAnchor="end" fontSize={9} fill={kc.pinName}>
            {p.name}
          </text>
          {p.num ? (
            <text x={x + w + 10} y={p.at - 3} textAnchor="middle" fontSize={8} fill={kc.pinNum}>
              {p.num}
            </text>
          ) : null}
        </g>
      ))}
      {bottom.map((p) => (
        <g key={p.name}>
          <path d={`M${p.at} ${y + h} V${y + h + 20}`} stroke={kc.body} strokeWidth={1.2} />
          <text x={p.at} y={y + h - 5} textAnchor="middle" fontSize={9} fill={kc.pinName}>
            {p.name}
          </text>
        </g>
      ))}
    </g>
  );
}

/** P-channel MOSFET (gate left, source up, drain down), pins end at the given points. */
function Pmos({
  gx,
  gy,
  sx,
  sy,
  dy,
}: {
  gx: number;
  gy: number;
  sx: number;
  sy: number;
  dy: number;
}) {
  const gate = gx + 26;
  const ch = gate + 7;
  return (
    <g stroke={kc.body} strokeWidth={1.2} fill="none" fontFamily={kFont}>
      <circle cx={ch + 4} cy={gy} r={19} />
      <path d={`M${gx} ${gy} H${gate} M${gate} ${gy - 11} V${gy + 11}`} />
      <path
        d={`M${ch} ${gy - 13} v7 M${ch} ${gy - 3.5} v7 M${ch} ${gy + 6} v7`}
        strokeWidth={1.8}
      />
      <path d={`M${ch} ${gy - 9.5} H${sx} V${sy}`} />
      <path d={`M${ch} ${gy + 9.5} H${sx} V${dy}`} />
      <path d={`M${ch} ${gy} H${sx} V${gy - 9.5}`} />
      <path d={`M${ch + 11} ${gy} l-6 -3.5 v7 z`} fill={kc.body} />
      <g stroke="none" fontSize={8} fill={kc.pinName}>
        <text x={gx + 4} y={gy - 4}>
          G
        </text>
        <text x={sx + 4} y={sy + 10}>
          S
        </text>
        <text x={sx + 4} y={dy - 4}>
          D
        </text>
      </g>
    </g>
  );
}

/** USB Micro-B receptacle with its five contacts and shield, pins ending on the right. */
function UsbMicroB({ x, y }: { x: number; y: number }) {
  const pins = [
    { name: "VBUS", num: "1" },
    { name: "D-", num: "2" },
    { name: "D+", num: "3" },
    { name: "ID", num: "4" },
    { name: "GND", num: "5" },
  ];
  return (
    <g fontFamily={kFont}>
      <rect
        x={x}
        y={y}
        width={80}
        height={110}
        fill={kc.bodyFill}
        stroke={kc.body}
        strokeWidth={1.4}
      />
      <rect x={x + 10} y={y + 42} width={22} height={12} rx={2} fill="none" stroke={kc.body} />
      <path d={`M${x + 14} ${y + 48} h14`} stroke={kc.body} />
      {pins.map((p, i) => {
        const py = y + 15 + i * 18;
        return (
          <g key={p.name}>
            <path d={`M${x + 80} ${py} H${x + 100}`} stroke={kc.body} strokeWidth={1.2} />
            <text x={x + 76} y={py + 3.5} textAnchor="end" fontSize={9} fill={kc.pinName}>
              {p.name}
            </text>
            <text x={x + 90} y={py - 3} textAnchor="middle" fontSize={8} fill={kc.pinNum}>
              {p.num}
            </text>
          </g>
        );
      })}
      <path d={`M${x + 40} ${y + 110} V${y + 130}`} stroke={kc.body} strokeWidth={1.2} />
      <text x={x + 40} y={y + 105} textAnchor="middle" fontSize={9} fill={kc.pinName}>
        Shield
      </text>
    </g>
  );
}

/** A4-style sheet border with zone references and the title block. */
function KicadSheet({
  sheet,
  name,
  children,
}: {
  sheet: string;
  name: string;
  children: React.ReactNode;
}) {
  const cols = [1, 2, 3, 4, 5, 6];
  const rows = ["A", "B", "C", "D"];
  return (
    <g fontFamily={kFont}>
      <rect x={0} y={0} width={800} height={500} fill={kc.paper} />
      <rect x={6} y={6} width={788} height={488} fill="none" stroke={kc.sheet} strokeWidth={0.8} />
      <rect
        x={16}
        y={16}
        width={768}
        height={468}
        fill="none"
        stroke={kc.sheet}
        strokeWidth={0.8}
      />
      {cols.map((c, i) => {
        const cx = 16 + (768 / 6) * (i + 0.5);
        const tick = 16 + (768 / 6) * (i + 1);
        return (
          <g key={c}>
            {i < 5 ? (
              <path d={`M${tick} 6 V16 M${tick} 484 V494`} stroke={kc.sheet} strokeWidth={0.8} />
            ) : null}
            <text x={cx} y={14} textAnchor="middle" fontSize={7} fill={kc.sheet}>
              {c}
            </text>
            <text x={cx} y={492} textAnchor="middle" fontSize={7} fill={kc.sheet}>
              {c}
            </text>
          </g>
        );
      })}
      {rows.map((r, i) => {
        const cy = 16 + (468 / 4) * (i + 0.5);
        const tick = 16 + (468 / 4) * (i + 1);
        return (
          <g key={r}>
            {i < 3 ? (
              <path d={`M6 ${tick} H16 M784 ${tick} H794`} stroke={kc.sheet} strokeWidth={0.8} />
            ) : null}
            <text x={11} y={cy + 3} textAnchor="middle" fontSize={7} fill={kc.sheet}>
              {r}
            </text>
            <text x={789} y={cy + 3} textAnchor="middle" fontSize={7} fill={kc.sheet}>
              {r}
            </text>
          </g>
        );
      })}
      <g stroke={kc.sheet} strokeWidth={0.8} fill="none">
        <rect x={524} y={404} width={260} height={80} />
        <path d="M524 418 H784 M524 432 H784 M524 452 H784 M524 468 H784" />
        <path d="M600 452 V468 M700 452 V468 M690 468 V484" />
      </g>
      <g fontSize={8} fill={kc.sheet}>
        <text x={528} y={414}>
          Sheet: /{name}/
        </text>
        <text x={528} y={428}>
          File: power-board.kicad_sch
        </text>
        <text x={528} y={446} fontSize={11} fontWeight={700}>
          Title: Power board · demo
        </text>
        <text x={528} y={463}>
          Size: A4
        </text>
        <text x={604} y={463}>
          Date:
        </text>
        <text x={704} y={463}>
          Rev: C
        </text>
        <text x={528} y={479}>
          KiCad E.D.A.
        </text>
        <text x={694} y={479}>
          Id: {sheet}
        </text>
      </g>
      {children}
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

/** Sheet 1: USB input, TVS clamp and bulk decoupling, VIN out to sheet 2. */
function SchematicPowerInput() {
  return (
    <KicadSheet sheet="1/2" name="Power input">
      <text x={40} y={52} fontSize={13} fill={kc.note} fontFamily={kFont}>
        Power input and protection
      </text>
      <UsbMicroB x={90} y={180} />
      <Fields x={90} y={358} refdes="J1" value="USB_B_Micro" mpn="10118194-0001LF" />
      {[213, 231, 249].map((y) => (
        <NoConnect key={y} x={190} y={y} />
      ))}

      <Wire
        pts={[
          [190, 195],
          [660, 195],
        ]}
      />
      <NetLabel x={232} y={195} name="VBUS" />
      <GlobalLabel x={660} y={195} name="VIN" />

      <Wire
        pts={[
          [190, 267],
          [230, 267],
          [230, 360],
        ]}
      />
      <Wire
        pts={[
          [130, 310],
          [130, 330],
          [230, 330],
        ]}
      />
      <Junction x={230} y={330} />
      <Gnd x={230} y={360} />

      <Junction x={340} y={195} />
      <Wire
        pts={[
          [340, 195],
          [340, 245],
        ]}
      />
      <Tvs x={340} y1={245} y2={295} />
      <Wire
        pts={[
          [340, 295],
          [340, 360],
        ]}
      />
      <Gnd x={340} y={360} />
      <Fields x={358} y={262} refdes="D2" value="SMBJ15A" mpn="SMBJ15A-13-F" />

      {[
        { x: 480, refdes: "C1" },
        { x: 590, refdes: "C4" },
      ].map((c) => (
        <g key={c.refdes}>
          <Junction x={c.x} y={195} />
          <Wire
            pts={[
              [c.x, 195],
              [c.x, 250],
            ]}
          />
          <Capacitor x={c.x} y1={250} y2={290} />
          <Wire
            pts={[
              [c.x, 290],
              [c.x, 360],
            ]}
          />
          <Gnd x={c.x} y={360} />
          <Fields x={c.x + 16} y={262} refdes={c.refdes} value="100n" />
        </g>
      ))}
      <text x={496} y={316} fontSize={8} fill={kc.extra} fontFamily={kFont}>
        GRM155R71C104KA88D
      </text>
    </KicadSheet>
  );
}

/** Sheet 2: 5 V buck, 3.3 V LDO and the switched 3.3 V rail. */
function SchematicRegulators() {
  return (
    <KicadSheet sheet="2/2" name="Regulators">
      <text x={40} y={52} fontSize={13} fill={kc.note} fontFamily={kFont}>
        Regulators
      </text>

      <GlobalLabel x={80} y={150} name="VIN" dir="left" />
      <Wire
        pts={[
          [80, 150],
          [180, 150],
        ]}
      />
      <Junction x={130} y={150} />
      <Junction x={165} y={150} />
      <Wire
        pts={[
          [165, 150],
          [165, 170],
          [180, 170],
        ]}
      />
      <Wire
        pts={[
          [130, 150],
          [130, 160],
        ]}
      />
      <Resistor x={130} y1={160} y2={210} />
      <Wire
        pts={[
          [130, 210],
          [180, 210],
        ]}
      />
      <Fields x={124} y={180} refdes="R9" value="10k" anchor="end" />

      <Ic
        x={200}
        y={130}
        w={100}
        h={120}
        left={[
          { name: "PVIN", at: 150 },
          { name: "AVIN", at: 170 },
          { name: "EN", at: 210 },
        ]}
        right={[
          { name: "SW", at: 150 },
          { name: "VOS", at: 170 },
          { name: "PG", at: 210 },
        ]}
        bottom={[
          { name: "AGND", at: 228 },
          { name: "PGND", at: 272 },
        ]}
      />
      <Fields x={200} y={96} refdes="U2" value="TPS62133" mpn="TPS62133RGTR" />
      <NoConnect x={320} y={210} />
      <Wire
        pts={[
          [228, 270],
          [228, 280],
          [272, 280],
          [272, 270],
        ]}
      />
      <Junction x={250} y={280} />
      <Wire
        pts={[
          [250, 280],
          [250, 285],
        ]}
      />
      <Gnd x={250} y={285} />

      <Inductor x1={320} x2={400} y={150} />
      <Fields x={340} y={126} refdes="L1" value="2.2u" />
      <Wire
        pts={[
          [400, 150],
          [500, 150],
        ]}
      />
      <Wire
        pts={[
          [320, 170],
          [440, 170],
          [440, 150],
        ]}
      />
      <Junction x={440} y={150} />
      <NetLabel x={448} y={150} name="5V0" />
      <Junction x={470} y={150} />
      <Wire
        pts={[
          [470, 150],
          [470, 190],
        ]}
      />
      <Capacitor x={470} y1={190} y2={230} />
      <Wire
        pts={[
          [470, 230],
          [470, 245],
        ]}
      />
      <Gnd x={470} y={245} />
      <Fields x={482} y={204} refdes="C7" value="100n" />

      <Ic
        x={520}
        y={130}
        w={80}
        h={44}
        left={[{ name: "VI", at: 150 }]}
        right={[{ name: "VO", at: 150 }]}
        bottom={[{ name: "GND", at: 560 }]}
      />
      <Fields x={520} y={96} refdes="U5" value="LM1117-3.3" mpn="LM1117IMPX-3.3/NOPB" />
      <Wire
        pts={[
          [560, 194],
          [560, 200],
        ]}
      />
      <Gnd x={560} y={200} />

      <Wire
        pts={[
          [620, 150],
          [720, 150],
        ]}
      />
      <PowerPort x={720} y={150} name="+3V3" />
      <Junction x={670} y={150} />
      <Wire
        pts={[
          [670, 150],
          [670, 190],
        ]}
      />
      <Capacitor x={670} y1={190} y2={230} />
      <Wire
        pts={[
          [670, 230],
          [670, 245],
        ]}
      />
      <Gnd x={670} y={245} />
      <Fields x={682} y={204} refdes="C8" value="100n" />

      <text x={40} y={330} fontSize={11} fill={kc.note} fontFamily={kFont}>
        Switched 3.3 V rail
      </text>
      <PowerPort x={240} y={345} name="+3V3" />
      <Wire
        pts={[
          [240, 345],
          [240, 355],
        ]}
      />
      <Junction x={170} y={350} />
      <Wire
        pts={[
          [170, 350],
          [240, 350],
        ]}
      />
      <Resistor x={170} y1={350} y2={400} />
      <Wire
        pts={[
          [170, 400],
          [170, 410],
        ]}
      />
      <Fields x={162} y={370} refdes="R4" value="10k" anchor="end" />
      <Junction x={170} y={410} />
      <Wire
        pts={[
          [90, 410],
          [197, 410],
        ]}
      />
      <NetLabel x={96} y={410} name="PWR_EN" />
      <Pmos gx={197} gy={410} sx={240} sy={355} dy={465} />
      <Fields x={268} y={398} refdes="Q3" value="IRLML6402" mpn="IRLML6402TRPBF" />
      <Wire
        pts={[
          [240, 465],
          [330, 465],
        ]}
      />
      <GlobalLabel x={330} y={465} name="3V3_SW" />
    </KicadSheet>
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
