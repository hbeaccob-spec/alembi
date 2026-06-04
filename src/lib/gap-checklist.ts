export interface ChecklistItem {
  category: string;
  item: string;
  severity: number;
  detectability: number;
  keywords: string[];
  quantitativeMarkers: string[];
}

export const GAP_CHECKLIST: ChecklistItem[] = [
  // Process
  {
    category: "Process",
    item: "Process flow diagram",
    severity: 4,
    detectability: 3,
    keywords: ["process flow", "flow diagram", "flow chart", "PFD", "block diagram"],
    quantitativeMarkers: ["unit operation", "step sequence"],
  },
  {
    category: "Process",
    item: "Unit operations list",
    severity: 5,
    detectability: 3,
    keywords: ["unit operation", "granulation", "blending", "compression", "coating", "drying", "milling", "filtration", "crystallization", "mixing"],
    quantitativeMarkers: ["parameter", "duration", "temperature", "speed"],
  },
  {
    category: "Process",
    item: "CPP ranges",
    severity: 5,
    detectability: 5,
    keywords: ["critical process parameter", "CPP", "parameter range", "operating range", "proven acceptable range", "PAR"],
    quantitativeMarkers: ["range", "min", "max", "target", "±", "NMT", "NLT"],
  },
  {
    category: "Process",
    item: "Batch size",
    severity: 3,
    detectability: 2,
    keywords: ["batch size", "lot size", "batch quantity", "kg per batch", "units per batch"],
    quantitativeMarkers: ["kg", "L", "units", "tablets", "capsules"],
  },
  {
    category: "Process",
    item: "In-process controls (IPC)",
    severity: 5,
    detectability: 4,
    keywords: ["in-process control", "IPC", "in process test", "intermediate test", "blend uniformity", "hardness", "friability", "weight variation", "dissolution"],
    quantitativeMarkers: ["limit", "specification", "acceptance criteria", "NMT", "NLT"],
  },
  // Analytical
  {
    category: "Analytical",
    item: "HPLC/GC method descriptions",
    severity: 4,
    detectability: 4,
    keywords: ["HPLC", "GC", "chromatographic method", "column", "mobile phase", "detector", "gradient", "isocratic"],
    quantitativeMarkers: ["flow rate", "wavelength", "injection volume", "column temperature", "run time"],
  },
  {
    category: "Analytical",
    item: "Method validation reports",
    severity: 5,
    detectability: 5,
    keywords: ["method validation", "validation report", "ICH Q2", "specificity", "linearity", "accuracy", "precision", "robustness"],
    quantitativeMarkers: ["r²", "RSD", "%recovery", "LOD", "LOQ", "acceptance criteria"],
  },
  {
    category: "Analytical",
    item: "IPC methods",
    severity: 4,
    detectability: 3,
    keywords: ["IPC method", "in-process analytical", "blend uniformity method", "content uniformity", "dissolution method"],
    quantitativeMarkers: ["specification", "limit", "method"],
  },
  {
    category: "Analytical",
    item: "Release specifications",
    severity: 5,
    detectability: 4,
    keywords: ["release specification", "finished product specification", "drug product specification", "certificate of analysis", "CoA"],
    quantitativeMarkers: ["limit", "NMT", "NLT", "%", "specification"],
  },
  // Equipment
  {
    category: "Equipment",
    item: "Equipment list with volume/capacity",
    severity: 4,
    detectability: 3,
    keywords: ["equipment list", "equipment", "reactor", "vessel", "mixer", "granulator", "tablet press", "coater", "dryer"],
    quantitativeMarkers: ["volume", "capacity", "liter", "L", "kg", "RPM"],
  },
  {
    category: "Equipment",
    item: "Material of construction",
    severity: 3,
    detectability: 3,
    keywords: ["material of construction", "MOC", "stainless steel", "316L", "304", "PTFE", "glass-lined", "hastelloy"],
    quantitativeMarkers: ["SS316", "SS304", "grade"],
  },
  {
    category: "Equipment",
    item: "Agitator type",
    severity: 2,
    detectability: 2,
    keywords: ["agitator", "impeller", "stirrer", "anchor", "rushton", "pitched blade", "marine propeller"],
    quantitativeMarkers: ["RPM", "tip speed", "diameter"],
  },
  // Regulatory
  {
    category: "Regulatory",
    item: "CTD module 3.2.P or 3.2.S sections",
    severity: 5,
    detectability: 5,
    keywords: ["CTD", "3.2.P", "3.2.S", "module 3", "quality overall summary", "drug product", "drug substance", "common technical document"],
    quantitativeMarkers: ["section", "module"],
  },
  {
    category: "Regulatory",
    item: "Registered markets",
    severity: 4,
    detectability: 3,
    keywords: ["registered market", "marketing authorization", "approval", "FDA approved", "EMA", "PMDA", "NMPA", "Health Canada"],
    quantitativeMarkers: ["country", "market", "approval number"],
  },
  {
    category: "Regulatory",
    item: "Variation history",
    severity: 3,
    detectability: 3,
    keywords: ["variation", "supplement", "amendment", "post-approval change", "SUPAC", "type II variation"],
    quantitativeMarkers: ["date", "type", "approval"],
  },
  // Materials
  {
    category: "Materials",
    item: "Raw material specifications",
    severity: 4,
    detectability: 4,
    keywords: ["raw material", "starting material", "excipient", "API specification", "material specification"],
    quantitativeMarkers: ["specification", "limit", "test", "grade"],
  },
  {
    category: "Materials",
    item: "Supplier names",
    severity: 2,
    detectability: 2,
    keywords: ["supplier", "vendor", "manufacturer", "source", "qualified supplier"],
    quantitativeMarkers: ["name", "site", "address"],
  },
  {
    category: "Materials",
    item: "Pharmacopoeial grade",
    severity: 3,
    detectability: 3,
    keywords: ["pharmacopoeia", "USP", "EP", "BP", "JP", "compendial", "monograph"],
    quantitativeMarkers: ["grade", "monograph", "reference standard"],
  },
  // Cleaning
  {
    category: "Cleaning",
    item: "Cleaning procedure",
    severity: 4,
    detectability: 4,
    keywords: ["cleaning procedure", "cleaning SOP", "CIP", "cleaning validation", "wash", "rinse"],
    quantitativeMarkers: ["step", "agent", "concentration", "temperature", "duration"],
  },
  {
    category: "Cleaning",
    item: "Acceptance criteria",
    severity: 4,
    detectability: 4,
    keywords: ["cleaning acceptance", "residue limit", "MACO", "10 ppm", "swab", "rinse sample", "visual inspection"],
    quantitativeMarkers: ["limit", "ppm", "μg/cm²", "MACO"],
  },
  {
    category: "Cleaning",
    item: "Hold times",
    severity: 3,
    detectability: 3,
    keywords: ["hold time", "dirty hold", "clean hold", "equipment hold"],
    quantitativeMarkers: ["hours", "days", "time"],
  },
];

export function calculateRPN(severity: number, detectability: number): { rpn: number; riskLevel: string } {
  const rpn = severity * detectability;
  let riskLevel: string;
  if (rpn <= 8) riskLevel = "Low";
  else if (rpn <= 16) riskLevel = "Medium";
  else riskLevel = "High";
  return { rpn, riskLevel };
}
