export interface PhaseConfig {
  phaseNumber: number;
  name: string;
  description: string;
  baseDurationMin: number;
  baseDurationMax: number;
  activities: string[];
  dependencies: number[];
  skipCondition?: (inputs: RoadmapInputs) => boolean;
  durationAdjust?: (inputs: RoadmapInputs) => [number, number];
  flagGenerator?: (inputs: RoadmapInputs) => RoadmapFlag[];
}

export interface RoadmapFlag {
  type: "Dependency" | "Decision Gate" | "Risk";
  description: string;
  phaseAffected: string;
  recommendedAction: string;
}

export interface RoadmapInputs {
  dosageForm: string;
  modality: string;
  sendingSiteType: string;
  numProcessSteps: number;
  targetMarkets: string[];
  batchSizeRange: string;
  hasExistingDossier: boolean;
  transferType: string;
}

export const PHASE_CONFIGS: PhaseConfig[] = [
  {
    phaseNumber: 1,
    name: "Document Collection & Gap Analysis",
    description: "Collect and assess the incoming data package for completeness",
    baseDurationMin: 2,
    baseDurationMax: 4,
    activities: [
      "Request data package from sending site",
      "Upload and parse documents",
      "Run gap analysis against completeness checklist",
      "Issue data request list to client",
    ],
    dependencies: [],
  },
  {
    phaseNumber: 2,
    name: "Feasibility & Equipment Fit",
    description: "Evaluate equipment compatibility and regulatory pathway",
    baseDurationMin: 3,
    baseDurationMax: 6,
    activities: [
      "Equipment comparison (sending vs receiving site)",
      "Analytical method inventory",
      "Regulatory pathway assessment",
      "OEB/OEL review (if applicable)",
    ],
    dependencies: [1],
    durationAdjust: (inputs) => {
      if (inputs.modality === "biologic" || inputs.modality === "sterile fill-finish") {
        return [4, 8];
      }
      return [3, 6];
    },
  },
  {
    phaseNumber: 3,
    name: "Analytical Method Transfer",
    description: "Transfer and validate analytical methods at the receiving site",
    baseDurationMin: 4,
    baseDurationMax: 12,
    activities: [
      "Method familiarization runs",
      "Method validation (ICH Q2(R2) protocol)",
      "Comparative testing",
      "Analytical transfer report",
    ],
    dependencies: [2],
    durationAdjust: (inputs) => {
      if (inputs.numProcessSteps > 10) return [6, 16];
      return [4, 12];
    },
  },
  {
    phaseNumber: 4,
    name: "Process Familiarization",
    description: "Reproduce the process at lab scale and calculate scale-up factors",
    baseDurationMin: 4,
    baseDurationMax: 8,
    activities: [
      "Lab-scale reproduction runs",
      "Parameter bracketing",
      "Scale-up factor calculations",
    ],
    dependencies: [2],
    skipCondition: (inputs) =>
      inputs.transferType === "site-to-site",
    durationAdjust: (inputs) => {
      if (inputs.modality === "biologic") return [6, 12];
      return [4, 8];
    },
  },
  {
    phaseNumber: 5,
    name: "Engineering Batches",
    description: "Execute engineering runs at manufacturing scale",
    baseDurationMin: 4,
    baseDurationMax: 16,
    activities: [
      "1-3 engineering runs at manufacturing scale",
      "Deviation review",
      "Process adjustment",
    ],
    dependencies: [4],
    durationAdjust: (inputs) => {
      if (inputs.modality === "biologic") return [8, 20];
      return [4, 16];
    },
  },
  {
    phaseNumber: 6,
    name: "Cleaning Validation",
    description: "Validate cleaning procedures for the transferred product",
    baseDurationMin: 4,
    baseDurationMax: 8,
    activities: [
      "Worst-case product selection",
      "Cleaning validation protocol",
      "Cleaning validation execution",
      "Cleaning validation report",
    ],
    dependencies: [5],
    flagGenerator: () => [
      {
        type: "Dependency",
        description: "Cleaning validation cannot start until at least one engineering batch is complete",
        phaseAffected: "Phase 6: Cleaning Validation",
        recommendedAction: "Schedule cleaning validation to overlap with later engineering batches",
      },
    ],
  },
  {
    phaseNumber: 7,
    name: "Validation Batches / PPQ",
    description: "Execute process validation or process performance qualification batches",
    baseDurationMin: 8,
    baseDurationMax: 16,
    activities: [
      "3 validation batches (or PPQ runs per FDA guidance)",
      "Batch record review",
      "OOS investigation (if needed)",
    ],
    dependencies: [3, 5],
    flagGenerator: () => [
      {
        type: "Dependency",
        description: "Analytical method transfer must complete before validation batches can start",
        phaseAffected: "Phase 7: Validation Batches / PPQ",
        recommendedAction: "Prioritize analytical method transfer to avoid critical path delay",
      },
    ],
  },
  {
    phaseNumber: 8,
    name: "Regulatory Submission",
    description: "Prepare and submit regulatory variations for target markets",
    baseDurationMin: 8,
    baseDurationMax: 24,
    activities: [
      "Variation dossier preparation",
      "CTD module updates",
      "Agency submission",
      "Response to queries",
    ],
    dependencies: [7],
    durationAdjust: (inputs) => {
      let min = 8;
      let max = 24;
      if (inputs.targetMarkets.includes("China")) {
        min = 48;
        max = 96;
      } else if (inputs.targetMarkets.includes("US") || inputs.targetMarkets.includes("Canada")) {
        min = 24;
        max = 48;
      } else if (inputs.targetMarkets.includes("EU")) {
        min = 8;
        max = 24;
      }
      if (!inputs.hasExistingDossier) {
        min += 4;
        max += 8;
      }
      return [min, max];
    },
    flagGenerator: (inputs) => {
      const flags: RoadmapFlag[] = [];
      if (inputs.targetMarkets.includes("China")) {
        flags.push({
          type: "Risk",
          description: "China NMPA registration is a high-risk duration driver (12-24 months typical)",
          phaseAffected: "Phase 8: Regulatory Submission",
          recommendedAction: "Initiate China regulatory strategy early; consider parallel submission tracks",
        });
      }
      if (!inputs.hasExistingDossier) {
        flags.push({
          type: "Decision Gate",
          description: "No existing regulatory dossier — additional 4-8 weeks needed for CTD compilation",
          phaseAffected: "Phase 8: Regulatory Submission",
          recommendedAction: "Confirm regulatory strategy and target dossier format before Phase 7 completion",
        });
      }
      return flags;
    },
  },
];

export function generateRoadmap(inputs: RoadmapInputs) {
  const phases: Array<{
    phaseNumber: number;
    name: string;
    description: string;
    startWeek: number;
    durationWeeks: number;
    isCriticalPath: boolean;
    isSkipped: boolean;
    activities: string[];
    flags: RoadmapFlag[];
    dependencies: number[];
  }> = [];

  // First pass: determine durations and skipping
  for (const config of PHASE_CONFIGS) {
    const isSkipped = config.skipCondition ? config.skipCondition(inputs) : false;
    let durationMin = config.baseDurationMin;
    let durationMax = config.baseDurationMax;
    if (config.durationAdjust && !isSkipped) {
      [durationMin, durationMax] = config.durationAdjust(inputs);
    }
    const duration = isSkipped ? 0 : Math.round((durationMin + durationMax) / 2);
    const flags = config.flagGenerator && !isSkipped ? config.flagGenerator(inputs) : [];

    phases.push({
      phaseNumber: config.phaseNumber,
      name: config.name,
      description: config.description,
      startWeek: 0,
      durationWeeks: duration,
      isCriticalPath: false,
      isSkipped,
      activities: config.activities,
      flags,
      dependencies: config.dependencies,
    });
  }

  // Second pass: calculate start weeks based on dependencies
  const phaseMap = new Map(phases.map((p) => [p.phaseNumber, p]));
  for (const phase of phases) {
    if (phase.isSkipped) continue;
    if (phase.dependencies.length === 0) {
      phase.startWeek = 0;
    } else {
      let maxEnd = 0;
      for (const depNum of phase.dependencies) {
        const dep = phaseMap.get(depNum);
        if (dep && !dep.isSkipped) {
          const depEnd = dep.startWeek + dep.durationWeeks;
          if (depEnd > maxEnd) maxEnd = depEnd;
        }
      }
      // Special case: Phase 5 depends on 4, but if 4 is skipped, depend on phase 2
      if (phase.phaseNumber === 5) {
        const p4 = phaseMap.get(4);
        if (p4 && p4.isSkipped) {
          const p2 = phaseMap.get(2);
          if (p2) maxEnd = Math.max(maxEnd, p2.startWeek + p2.durationWeeks);
        }
      }
      phase.startWeek = maxEnd;
    }
  }

  // Phase 6 can start after at least 1 engineering batch (halfway through phase 5)
  const p5 = phaseMap.get(5);
  const p6 = phaseMap.get(6);
  if (p5 && p6 && !p5.isSkipped && !p6.isSkipped) {
    p6.startWeek = p5.startWeek + Math.ceil(p5.durationWeeks / 2);
  }

  // Third pass: identify critical path (longest path to end)
  const totalEnd = Math.max(...phases.filter(p => !p.isSkipped).map(p => p.startWeek + p.durationWeeks));

  // Simple critical path: find the chain that determines total duration
  function markCriticalPath(phaseNum: number) {
    const phase = phaseMap.get(phaseNum);
    if (!phase || phase.isSkipped) return;
    phase.isCriticalPath = true;
    // Find which dependency ends latest (the one that constrained this phase)
    let latestDep = 0;
    let latestDepEnd = -1;
    for (const depNum of phase.dependencies) {
      const dep = phaseMap.get(depNum);
      if (dep && !dep.isSkipped) {
        const depEnd = dep.startWeek + dep.durationWeeks;
        if (depEnd > latestDepEnd) {
          latestDepEnd = depEnd;
          latestDep = depNum;
        }
      }
    }
    if (latestDep > 0) markCriticalPath(latestDep);
  }

  // Find the phase that ends at totalEnd
  const lastPhase = phases.find(p => !p.isSkipped && p.startWeek + p.durationWeeks === totalEnd);
  if (lastPhase) markCriticalPath(lastPhase.phaseNumber);

  return { phases, totalWeeks: totalEnd };
}
