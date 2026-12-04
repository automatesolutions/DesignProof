import type {
  Applicability,
  ClauseCheck,
  EvaluationItem,
  Market,
  ProductCategory,
  ProductCategoryId,
  StandardDomain,
  StandardRef,
  StandardsMapRow,
  Suggestion,
} from "./types";

/**
 * The curated standards map. DesignProof is assistive: every entry is a short designation, a
 * short clause ID, a title and a check prompt. No standard text is stored. Clause IDs are a
 * starting point the engineer must verify against the official text; when we are not sure of a
 * clause number we leave it unmapped (null) instead of guessing.
 */

export const standardsNotice =
  "DesignProof suggests standards and clauses to check. It is not a certification body. Verify every clause against the official standard text.";

export const markets: { id: Market; label: string }[] = [
  { id: "eu", label: "EU" },
  { id: "us", label: "US" },
  { id: "uk", label: "UK" },
  { id: "ca", label: "Canada" },
  { id: "other", label: "Other or not decided" },
];

export const marketLabel = (id: Market) => markets.find((m) => m.id === id)?.label ?? id;

export const domainLabel: Record<StandardDomain, string> = {
  safety: "Safety",
  emc: "EMC",
  environmental: "Environmental",
  materials: "Materials",
  ingress: "Ingress",
  workmanship: "Workmanship",
};

export const applicabilityLabel: Record<Applicability, string> = {
  applicable: "Applicable",
  maybe: "Maybe",
  not_applicable: "Not applicable",
};

export const suggestionLabel: Record<Suggestion | "pending", string> = {
  needed: "Needed",
  not_needed: "Not needed",
  deferred: "Deferred",
  pending: "Not decided",
};

export const standards: StandardRef[] = [
  {
    id: "iec-62368-1",
    designation: "IEC 62368-1",
    domain: "safety",
    officialTitle:
      "Audio/video, information and communication technology equipment, Part 1: Safety requirements",
  },
  {
    id: "iec-60335-1",
    designation: "IEC 60335-1",
    domain: "safety",
    officialTitle:
      "Household and similar electrical appliances, Safety, Part 1: General requirements",
  },
  {
    id: "iec-60601-1",
    designation: "IEC 60601-1",
    domain: "safety",
    officialTitle:
      "Medical electrical equipment, Part 1: General requirements for basic safety and essential performance",
  },
  {
    id: "iec-61010-1",
    designation: "IEC 61010-1",
    domain: "safety",
    officialTitle:
      "Safety requirements for electrical equipment for measurement, control, and laboratory use, Part 1: General requirements",
  },
  {
    id: "ul-62368-1",
    designation: "UL 62368-1",
    domain: "safety",
    officialTitle:
      "Audio/video, information and communication technology equipment, Part 1: Safety requirements (US and Canada)",
    markets: ["us", "ca"],
  },
  {
    id: "ul-94",
    designation: "UL 94",
    domain: "materials",
    officialTitle:
      "Tests for flammability of plastic materials for parts in devices and appliances",
  },
  {
    id: "cispr-32",
    designation: "CISPR 32",
    domain: "emc",
    officialTitle: "Electromagnetic compatibility of multimedia equipment, Emission requirements",
  },
  {
    id: "fcc-part-15",
    designation: "FCC Part 15",
    domain: "emc",
    officialTitle: "47 CFR Part 15, Radio frequency devices",
    markets: ["us"],
  },
  {
    id: "ce-lvd",
    designation: "CE LVD",
    domain: "safety",
    officialTitle: "Low Voltage Directive 2014/35/EU",
    markets: ["eu"],
  },
  {
    id: "ce-emc",
    designation: "CE EMC",
    domain: "emc",
    officialTitle: "Electromagnetic Compatibility Directive 2014/30/EU",
    markets: ["eu"],
  },
  {
    id: "rohs",
    designation: "RoHS",
    domain: "environmental",
    officialTitle: "Directive 2011/65/EU on the restriction of hazardous substances",
    markets: ["eu"],
  },
  {
    id: "reach",
    designation: "REACH",
    domain: "environmental",
    officialTitle: "Regulation (EC) No 1907/2006",
    markets: ["eu"],
  },
  {
    id: "weee",
    designation: "WEEE",
    domain: "environmental",
    officialTitle: "Directive 2012/19/EU on waste electrical and electronic equipment",
    markets: ["eu"],
  },
  {
    id: "ip-rating",
    designation: "IP rating",
    domain: "ingress",
    officialTitle: "IEC 60529, Degrees of protection provided by enclosures (IP code)",
  },
  {
    id: "ipc-2221",
    designation: "IPC-2221",
    domain: "workmanship",
    officialTitle: "Generic standard on printed board design",
  },
  {
    id: "ipc-2152",
    designation: "IPC-2152",
    domain: "workmanship",
    officialTitle: "Standard for determining current carrying capacity in printed board design",
  },
  {
    id: "ipc-7351",
    designation: "IPC-7351",
    domain: "workmanship",
    officialTitle: "Generic requirements for surface mount design and land pattern standard",
  },
  {
    id: "ipc-a-610",
    designation: "IPC-A-610",
    domain: "workmanship",
    officialTitle: "Acceptability of electronic assemblies",
  },
];

/** Why a "Maybe" standard might apply. Shown as the suggested reason. */
const maybeHint: Partial<Record<string, string>> = {
  "iec-62368-1": "Applies if the product is also sold as IT or AV equipment.",
  "ul-62368-1": "Applies if the product is sold as IT or AV equipment in the US or Canada.",
  "ul-94": "Applies to plastic enclosures and plastic parts near live circuits.",
  "cispr-32": "Applies to multimedia equipment. Other product families use their own EMC standard.",
  "fcc-part-15": "Applies if the product is sold in the US and has digital circuits.",
  "ce-lvd": "Applies if any rated voltage is 50–1000 V AC or 75–1500 V DC.",
  "ce-emc": "Applies to most electronic products placed on the EU market.",
  rohs: "Applies to most electrical and electronic equipment on the EU market.",
  reach: "Applies to articles placed on the EU market.",
  weee: "Applies to most electrical and electronic equipment on the EU market.",
  "ip-rating": "Applies if you claim protection against dust or water.",
  "ipc-2152": "Applies when traces carry high current.",
  "ipc-7351": "Applies when you draw your own footprints.",
  "ipc-2221": "Applies to printed board layout.",
  "ipc-a-610": "Applies when an assembly house builds the board.",
};

export const productCategories: ProductCategory[] = [
  {
    id: "ite-av",
    name: "ITE and AV equipment",
    notes: "Computers, networking, audio and video equipment, and their power supplies.",
    typicalStandards: [
      { standardId: "iec-62368-1", applicability: "applicable" },
      { standardId: "ul-62368-1", applicability: "applicable" },
      { standardId: "cispr-32", applicability: "applicable" },
      { standardId: "fcc-part-15", applicability: "applicable" },
      { standardId: "ce-lvd", applicability: "applicable" },
      { standardId: "ce-emc", applicability: "applicable" },
      { standardId: "rohs", applicability: "applicable" },
      { standardId: "reach", applicability: "applicable" },
      { standardId: "weee", applicability: "applicable" },
      { standardId: "ul-94", applicability: "maybe" },
      { standardId: "ip-rating", applicability: "maybe" },
      { standardId: "ipc-2221", applicability: "applicable" },
      { standardId: "ipc-a-610", applicability: "applicable" },
      { standardId: "ipc-2152", applicability: "maybe" },
      { standardId: "ipc-7351", applicability: "maybe" },
    ],
  },
  {
    id: "household",
    name: "Household appliances",
    notes: "Appliances for household and similar use, including their electronic controls.",
    typicalStandards: [
      { standardId: "iec-60335-1", applicability: "applicable" },
      { standardId: "ce-lvd", applicability: "applicable" },
      { standardId: "ce-emc", applicability: "applicable" },
      { standardId: "fcc-part-15", applicability: "maybe" },
      { standardId: "rohs", applicability: "applicable" },
      { standardId: "reach", applicability: "applicable" },
      { standardId: "weee", applicability: "applicable" },
      { standardId: "ul-94", applicability: "maybe" },
      { standardId: "ip-rating", applicability: "maybe" },
      { standardId: "ipc-2221", applicability: "applicable" },
      { standardId: "ipc-a-610", applicability: "applicable" },
      { standardId: "ipc-2152", applicability: "maybe" },
      { standardId: "ipc-7351", applicability: "maybe" },
    ],
  },
  {
    id: "industrial-lab",
    name: "Industrial and laboratory",
    notes: "Measurement, control and laboratory equipment, including bench instruments.",
    typicalStandards: [
      { standardId: "iec-61010-1", applicability: "applicable" },
      { standardId: "ce-lvd", applicability: "applicable" },
      { standardId: "ce-emc", applicability: "applicable" },
      { standardId: "fcc-part-15", applicability: "applicable" },
      { standardId: "cispr-32", applicability: "maybe" },
      { standardId: "rohs", applicability: "applicable" },
      { standardId: "reach", applicability: "applicable" },
      { standardId: "weee", applicability: "applicable" },
      { standardId: "ul-94", applicability: "maybe" },
      { standardId: "ip-rating", applicability: "maybe" },
      { standardId: "ipc-2221", applicability: "applicable" },
      { standardId: "ipc-a-610", applicability: "applicable" },
      { standardId: "ipc-2152", applicability: "maybe" },
      { standardId: "ipc-7351", applicability: "maybe" },
    ],
  },
  {
    id: "medical",
    name: "Medical electrical",
    notes:
      "Higher risk. DesignProof gives limited, assistive suggestions here. Involve your regulatory lead before you rely on any of them.",
    higherRisk: true,
    typicalStandards: [
      { standardId: "iec-60601-1", applicability: "applicable" },
      { standardId: "ce-emc", applicability: "maybe" },
      { standardId: "fcc-part-15", applicability: "maybe" },
      { standardId: "rohs", applicability: "applicable" },
      { standardId: "reach", applicability: "applicable" },
      { standardId: "weee", applicability: "applicable" },
      { standardId: "ul-94", applicability: "maybe" },
      { standardId: "ip-rating", applicability: "maybe" },
      { standardId: "ipc-2221", applicability: "applicable" },
      { standardId: "ipc-a-610", applicability: "applicable" },
    ],
  },
  {
    id: "generic",
    name: "Generic or unspecified",
    notes: "Use this until you know the product family. Most rows start as Maybe.",
    typicalStandards: [
      { standardId: "ce-lvd", applicability: "maybe" },
      { standardId: "ce-emc", applicability: "maybe" },
      { standardId: "fcc-part-15", applicability: "maybe" },
      { standardId: "rohs", applicability: "maybe" },
      { standardId: "reach", applicability: "maybe" },
      { standardId: "weee", applicability: "maybe" },
      { standardId: "ul-94", applicability: "maybe" },
      { standardId: "ip-rating", applicability: "maybe" },
      { standardId: "ipc-2221", applicability: "maybe" },
      { standardId: "ipc-a-610", applicability: "maybe" },
    ],
  },
];

export const findCategory = (id: ProductCategoryId) =>
  productCategories.find((c) => c.id === id) ?? productCategories[productCategories.length - 1]!;

interface ClauseTemplate {
  clause: string | null;
  title: string;
  checkPrompt: string;
  /** Evaluation catalogue ids this clause feeds. */
  evaluations?: string[];
}

/** Short clause IDs, titles and prompts only. Verify each against the official text. */
export const clauseTemplates: Record<string, ClauseTemplate[]> = {
  "iec-62368-1": [
    {
      clause: "cl. 5.4",
      title: "Insulation requirements",
      checkPrompt: "Confirm clearance and creepage for each working voltage and pollution degree.",
    },
    {
      clause: "cl. 5.4.9",
      title: "Electric strength test",
      checkPrompt: "Confirm the test voltage for each insulation grade.",
      evaluations: ["ev-dielectric"],
    },
    {
      clause: "cl. 6",
      title: "Electrically-caused fire",
      checkPrompt:
        "Classify each circuit's power source and decide where a fire enclosure is needed.",
    },
    {
      clause: "Annex B",
      title: "Normal, abnormal and single fault conditions",
      checkPrompt: "List the single faults you will simulate, and the expected result of each.",
      evaluations: ["ev-abnormal"],
    },
  ],
  "iec-60335-1": [
    {
      clause: "cl. 11",
      title: "Heating",
      checkPrompt: "Confirm part and surface temperatures at rated load in the worst-case ambient.",
      evaluations: ["ev-temperature"],
    },
    {
      clause: "cl. 13",
      title: "Leakage current and electric strength at operating temperature",
      checkPrompt: "Plan leakage and electric strength measurements with the appliance hot.",
      evaluations: ["ev-leakage", "ev-dielectric"],
    },
    {
      clause: "cl. 19",
      title: "Abnormal operation",
      checkPrompt:
        "List the abnormal conditions to apply, such as locked motors and failed controls.",
      evaluations: ["ev-abnormal"],
    },
    {
      clause: "cl. 29",
      title: "Clearances, creepage distances and solid insulation",
      checkPrompt: "Confirm clearance and creepage for each working voltage and pollution degree.",
    },
  ],
  "iec-60601-1": [
    {
      clause: "cl. 4.2",
      title: "Risk management process",
      checkPrompt:
        "Link each design decision to the risk management file. Ask your regulatory lead.",
    },
    {
      clause: "cl. 8.7",
      title: "Leakage currents and patient auxiliary currents",
      checkPrompt: "Plan touch and patient leakage measurements for each applied part type.",
      evaluations: ["ev-leakage"],
    },
    {
      clause: "cl. 8.9",
      title: "Creepage distances and air clearances",
      checkPrompt:
        "Confirm the means of protection (MOOP or MOPP) and the spacing for each barrier.",
      evaluations: ["ev-dielectric"],
    },
    {
      clause: "cl. 11.1",
      title: "Excessive temperatures",
      checkPrompt: "Confirm surface temperatures of applied parts and touchable surfaces.",
      evaluations: ["ev-temperature"],
    },
  ],
  "iec-61010-1": [
    {
      clause: "cl. 4.4",
      title: "Testing in single fault condition",
      checkPrompt: "List the single faults to apply, including output short circuits.",
      evaluations: ["ev-abnormal"],
    },
    {
      clause: "cl. 5",
      title: "Marking and documentation",
      checkPrompt: "Confirm the rating label and the safety content of the manual.",
    },
    {
      clause: "cl. 6.7",
      title: "Insulation requirements",
      checkPrompt:
        "Confirm clearance and creepage for each circuit's working voltage, overvoltage category and pollution degree.",
    },
    {
      clause: "cl. 6.8",
      title: "Procedure for voltage tests",
      checkPrompt: "Confirm the test voltage for each insulation between circuits.",
      evaluations: ["ev-dielectric"],
    },
    {
      clause: "cl. 10",
      title: "Equipment temperature limits and resistance to heat",
      checkPrompt: "Confirm part and surface temperatures at full load in the worst-case ambient.",
      evaluations: ["ev-temperature"],
    },
  ],
  "ul-62368-1": [
    {
      clause: "cl. 5.4",
      title: "Insulation requirements",
      checkPrompt:
        "Confirm clearance and creepage, including US and Canadian national differences.",
    },
    {
      clause: null,
      title: "US and Canadian national differences",
      checkPrompt: "Read the national differences for your product before the safety review.",
    },
  ],
  "ul-94": [
    {
      clause: null,
      title: "Material flammability rating",
      checkPrompt:
        "Confirm the UL 94 rating and minimum thickness of each plastic part from its supplier.",
      evaluations: ["ev-flammability"],
    },
  ],
  "cispr-32": [
    {
      clause: "Annex A",
      title: "Emission requirements, Class A and Class B",
      checkPrompt:
        "Decide Class A or Class B, then confirm radiated and conducted emission margins.",
      evaluations: ["ev-radiated", "ev-conducted"],
    },
  ],
  "fcc-part-15": [
    {
      clause: "§15.107",
      title: "Conducted limits",
      checkPrompt: "Confirm conducted emissions on each AC power port, if the product has one.",
      evaluations: ["ev-conducted"],
    },
    {
      clause: "§15.109",
      title: "Radiated emission limits",
      checkPrompt: "Decide Class A or Class B, then confirm radiated emission margins.",
      evaluations: ["ev-radiated"],
    },
    {
      clause: "§15.19",
      title: "Labeling requirements",
      checkPrompt: "Confirm the label statement and where it sits on the product.",
    },
  ],
  "ce-lvd": [
    {
      clause: "Art. 1",
      title: "Scope",
      checkPrompt: "Confirm whether any rated voltage falls inside the directive's voltage range.",
    },
    {
      clause: "Annex I",
      title: "Safety objectives",
      checkPrompt: "Map each safety objective to a harmonized standard you apply.",
      evaluations: ["ev-dielectric"],
    },
  ],
  "ce-emc": [
    {
      clause: "Annex I",
      title: "Essential requirements",
      checkPrompt: "Pick the harmonized emission and immunity standards for this product.",
      evaluations: ["ev-radiated", "ev-conducted", "ev-esd"],
    },
    {
      clause: "Annex II",
      title: "Internal production control",
      checkPrompt: "Plan the technical documentation that supports the declaration.",
    },
  ],
  rohs: [
    {
      clause: "Annex II",
      title: "Restricted substances",
      checkPrompt:
        "Collect a substance declaration for every BOM line, including mechanical parts.",
      evaluations: ["ev-rohs"],
    },
    {
      clause: "Annex III",
      title: "Exemptions",
      checkPrompt: "List any exemption a part relies on, with its expiry date.",
    },
  ],
  reach: [
    {
      clause: "Art. 33",
      title: "Duty to communicate information on substances in articles",
      checkPrompt:
        "Confirm no Candidate List substance is above 0.1 % w/w in any article, or prepare the information.",
      evaluations: ["ev-reach"],
    },
  ],
  weee: [
    {
      clause: "Art. 14(4)",
      title: "Marking of equipment",
      checkPrompt: "Confirm the crossed-out wheeled bin symbol is on the product or its label.",
      evaluations: ["ev-weee"],
    },
  ],
  "ip-rating": [
    {
      clause: null,
      title: "Degree of protection",
      checkPrompt: "Choose the IP code from the installation environment, then plan both tests.",
      evaluations: ["ev-ip"],
    },
  ],
  "ipc-2221": [
    {
      clause: "cl. 6.3",
      title: "Electrical clearance",
      checkPrompt: "Confirm conductor spacing for each voltage on outer and inner layers.",
    },
  ],
  "ipc-2152": [
    {
      clause: null,
      title: "Conductor current capacity",
      checkPrompt: "Size high-current traces for the temperature rise you allow.",
    },
  ],
  "ipc-7351": [
    {
      clause: null,
      title: "Land pattern density level",
      checkPrompt: "Pick one density level for the board and draw every footprint to it.",
    },
  ],
  "ipc-a-610": [
    {
      clause: null,
      title: "Product class",
      checkPrompt: "State the product class (1, 2 or 3) on the assembly drawing.",
      evaluations: ["ev-workmanship"],
    },
  ],
};

/** A clause check as stored. Links to findings and evaluations are filled in at read time. */
export function clauseChecksFor(standardId: string): ClauseCheck[] {
  return (clauseTemplates[standardId] ?? []).map((t) => ({
    clause: t.clause,
    title: t.title,
    checkPrompt: t.checkPrompt,
    linkedFindingIds: [],
    linkedEvaluationIds: [],
  }));
}

/** "IEC 61010-1 cl. 6.7", or the designation alone when no clause is mapped. */
export const clauseRef = (designation: string, clause: string | null) =>
  clause ? `${designation} ${clause}` : designation;

function listWords(items: string[]) {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

/** The suggestion for one standard, from the category and the target markets. */
export function suggestApplicability(
  standard: StandardRef,
  categoryId: ProductCategoryId,
  targetMarkets: Market[],
): { applicability: Applicability; reason: string } {
  const category = findCategory(categoryId);
  if (standard.custom) {
    return { applicability: "maybe", reason: "Added by you. No clause is mapped yet." };
  }
  const typical = category.typicalStandards.find((t) => t.standardId === standard.id);
  if (!typical) {
    return {
      applicability: "not_applicable",
      reason: `Not typical for ${category.name.toLowerCase()}. Mark it Applicable if your product needs it.`,
    };
  }
  const known: Market[] = targetMarkets.filter((m) => m !== "other");
  if (standard.markets) {
    if (!known.length) {
      return {
        applicability: "maybe",
        reason: `Applies in ${listWords(standard.markets.map(marketLabel))}. Target markets are not decided yet.`,
      };
    }
    if (!known.some((m) => standard.markets!.includes(m))) {
      return {
        applicability: "not_applicable",
        reason: `Applies in ${listWords(standard.markets.map(marketLabel))}, which is not a target market.`,
      };
    }
  }
  if (typical.applicability === "maybe") {
    return {
      applicability: "maybe",
      reason: maybeHint[standard.id] ?? "May apply. Decide with your test house.",
    };
  }
  return {
    applicability: "applicable",
    reason: `Typical for ${category.name.toLowerCase()}${
      standard.markets
        ? ` sold in ${listWords(standard.markets.filter((m) => known.includes(m)).map(marketLabel))}`
        : ""
    }.`,
  };
}

export function suggestStandardsMap(
  projectId: string,
  categoryId: ProductCategoryId,
  targetMarkets: Market[],
  refs: StandardRef[] = standards,
): StandardsMapRow[] {
  return refs.map((standard) => {
    const { applicability, reason } = suggestApplicability(standard, categoryId, targetMarkets);
    return {
      projectId,
      standardId: standard.id,
      applicability,
      suggested: applicability,
      reason,
      clauseChecks: clauseChecksFor(standard.id),
    };
  });
}

interface EvaluationTemplate {
  id: string;
  name: string;
  method: string;
  standardIds: string[];
}

export const evaluationCatalogue: EvaluationTemplate[] = [
  {
    id: "ev-dielectric",
    name: "Dielectric withstand",
    method: "Hi-pot test between isolated circuits and to accessible parts",
    standardIds: ["iec-61010-1", "iec-62368-1", "iec-60335-1", "iec-60601-1", "ce-lvd"],
  },
  {
    id: "ev-temperature",
    name: "Temperature rise",
    method: "Thermocouples on hot parts at full load in the worst-case ambient",
    standardIds: ["iec-61010-1", "iec-60335-1", "iec-60601-1"],
  },
  {
    id: "ev-abnormal",
    name: "Abnormal operation",
    method: "Apply each single fault in the fault list and record the result",
    standardIds: ["iec-61010-1", "iec-62368-1", "iec-60335-1"],
  },
  {
    id: "ev-leakage",
    name: "Leakage current",
    method: "Touch and patient leakage measurement",
    standardIds: ["iec-60601-1", "iec-60335-1"],
  },
  {
    id: "ev-radiated",
    name: "Radiated emissions",
    method: "Pre-scan in house, then a full scan at an accredited lab",
    standardIds: ["ce-emc", "fcc-part-15", "cispr-32"],
  },
  {
    id: "ev-conducted",
    name: "Conducted emissions",
    method: "LISN measurement on each power port",
    standardIds: ["ce-emc", "fcc-part-15", "cispr-32"],
  },
  {
    id: "ev-esd",
    name: "ESD immunity",
    method: "Contact and air discharge at touchable points (IEC 61000-4-2 method)",
    standardIds: ["ce-emc"],
  },
  {
    id: "ev-rohs",
    name: "RoHS declaration",
    method: "Collect supplier substance declarations for every BOM line",
    standardIds: ["rohs"],
  },
  {
    id: "ev-reach",
    name: "REACH SVHC check",
    method: "Collect Candidate List statements for every article",
    standardIds: ["reach"],
  },
  {
    id: "ev-weee",
    name: "WEEE marking check",
    method: "Check label artwork for the crossed-out wheeled bin",
    standardIds: ["weee"],
  },
  {
    id: "ev-flammability",
    name: "Enclosure flammability",
    method: "Collect the UL 94 rating and thickness of each plastic part",
    standardIds: ["ul-94"],
  },
  {
    id: "ev-ip",
    name: "IP ingress",
    method: "Dust and water tests for the claimed IP code",
    standardIds: ["ip-rating"],
  },
  {
    id: "ev-workmanship",
    name: "Workmanship inspection",
    method: "First-article inspection of the assembled board",
    standardIds: ["ipc-a-610"],
  },
];

/** Clause references for an evaluation, from the standards it links to. */
export function evaluationClauseRefs(
  evaluationId: string,
  standardIds: string[],
  refs = standards,
) {
  return standardIds.flatMap((id) => {
    const designation = refs.find((s) => s.id === id)?.designation;
    if (!designation) return [];
    return (clauseTemplates[id] ?? [])
      .filter((t) => t.evaluations?.includes(evaluationId))
      .map((t) => clauseRef(designation, t.clause));
  });
}

/** Needed if any linked standard is Applicable, Deferred if only Maybe, else Not needed. */
export function suggestEvaluation(
  standardIds: string[],
  map: StandardsMapRow[],
  refs: StandardRef[] = standards,
): { suggested: Suggestion; reason: string } {
  const rows = map.filter((r) => standardIds.includes(r.standardId));
  const names = (a: StandardsMapRow["applicability"]) =>
    rows
      .filter((r) => r.applicability === a)
      .map((r) => refs.find((s) => s.id === r.standardId)?.designation ?? r.standardId);
  const applicable = names("applicable");
  if (applicable.length) {
    return {
      suggested: "needed",
      reason: `${listWords(applicable)} ${applicable.length === 1 ? "is" : "are"} marked Applicable.`,
    };
  }
  const maybe = names("maybe");
  if (maybe.length) {
    return {
      suggested: "deferred",
      reason: `${listWords(maybe)} ${maybe.length === 1 ? "is" : "are"} marked Maybe. Decide once the standards map is settled.`,
    };
  }
  return {
    suggested: "not_needed",
    reason: "No linked standard is marked Applicable for this project.",
  };
}

export function suggestEvaluations(
  projectId: string,
  map: StandardsMapRow[],
  owner: string,
  refs: StandardRef[] = standards,
): EvaluationItem[] {
  return evaluationCatalogue.map((t) => {
    const { suggested, reason } = suggestEvaluation(t.standardIds, map, refs);
    return {
      id: `${projectId}:${t.id}`,
      projectId,
      name: t.name,
      method: t.method,
      suggested,
      decided: "pending",
      reason,
      overrideReason: null,
      standardIds: t.standardIds,
      clauseRefs: evaluationClauseRefs(t.id, t.standardIds, refs),
      owner,
      status: "not_started",
    };
  });
}

/** The catalogue id inside a project-scoped evaluation id ("p1:ev-esd" → "ev-esd"). */
export const evaluationTemplateId = (id: string) => id.slice(id.lastIndexOf(":") + 1);
