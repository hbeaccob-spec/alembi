import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.finding.deleteMany();
  await prisma.parameter.deleteMany();
  await prisma.gapItem.deleteMany();
  await prisma.dataPackageFile.deleteMany();
  await prisma.roadmapPhase.deleteMany();
  await prisma.generatedDocument.deleteMany();
  await prisma.project.deleteMany();

  // === Project 1: mAb-14 ===
  const mab14 = await prisma.project.create({
    data: {
      name: "mAb-14 — Scale-up 200L→2000L",
      productName: "mAb-14",
      modality: "Biologic",
      dosageForm: "injectable",
      sendingSite: "Sanofi Opella",
      receivingSite: "Unither",
      transferType: "pilot-to-commercial",
      description: "Scale-up 200L→2000L",
      status: "In review",
      stage: "Gap analysis",
      riskScore: 78,
      numProcessSteps: 12,
      targetMarkets: JSON.stringify(["EU", "US"]),
      hasExistingDossier: true,
    },
  });

  // Files for mAb-14
  await prisma.dataPackageFile.createMany({
    data: [
      { projectId: mab14.id, fileName: "Process Description v3.pdf", fileType: "pdf", documentType: "Process Description", parseStatus: "done" },
      { projectId: mab14.id, fileName: "Batch records — 3 lots.xlsx", fileType: "xlsx", documentType: "Master Batch Record (MBR)", parseStatus: "done" },
      { projectId: mab14.id, fileName: "CPP_CQA_summary.docx", fileType: "docx", documentType: "Specifications", parseStatus: "incomplete" },
      { projectId: mab14.id, fileName: "Equipment specs — Amiens site.pdf", fileType: "pdf", documentType: "Equipment List", parseStatus: "done" },
    ],
  });

  // Gap items for mAb-14
  const mab14Gaps = [
    { category: "Process", item: "CPP ranges", status: "Missing", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
    { category: "Process", item: "Unit operations list", status: "Present", severity: 5, detectability: 3, rpn: 15, riskLevel: "Medium" },
    { category: "Process", item: "Process flow diagram", status: "Present", severity: 4, detectability: 3, rpn: 12, riskLevel: "Medium" },
    { category: "Analytical", item: "Method validation reports", status: "Missing", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
    { category: "Analytical", item: "Release specifications", status: "Partial", severity: 5, detectability: 4, rpn: 20, riskLevel: "High" },
    { category: "Equipment", item: "Equipment list with volume/capacity", status: "Present", severity: 4, detectability: 3, rpn: 12, riskLevel: "Medium" },
    { category: "Equipment", item: "Material of construction", status: "Missing", severity: 3, detectability: 3, rpn: 9, riskLevel: "Medium" },
    { category: "Regulatory", item: "CTD module 3.2.P or 3.2.S sections", status: "Partial", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
    { category: "Materials", item: "Raw material specifications", status: "Present", severity: 4, detectability: 4, rpn: 16, riskLevel: "Medium" },
    { category: "Cleaning", item: "Cleaning procedure", status: "Missing", severity: 4, detectability: 4, rpn: 16, riskLevel: "Medium" },
    { category: "Cleaning", item: "Acceptance criteria", status: "Missing", severity: 4, detectability: 4, rpn: 16, riskLevel: "Medium" },
    { category: "Cleaning", item: "Hold times", status: "Missing", severity: 3, detectability: 3, rpn: 9, riskLevel: "Medium" },
  ];
  for (const gap of mab14Gaps) {
    await prisma.gapItem.create({ data: { ...gap, projectId: mab14.id } });
  }

  // Findings for mAb-14
  await prisma.finding.createMany({
    data: [
      {
        projectId: mab14.id,
        processArea: "Fermentation",
        stepReference: "Step 3",
        title: "Dissolved oxygen setpoint undocumented for 2000L vessel",
        description: "Source batch records reference 30% DO saturation at 200L. No equivalent specification found for the 2000L bioreactor. Scale-up kLa difference likely requires re-characterization.",
        riskLevel: "High",
        suggestedAction: "Request DO control strategy documentation for 2000L vessel from sender. Flag as prerequisite before engineering batch planning.",
        sourceFile: "Batch records — 3 lots.xlsx",
        sourceDetail: "Row 47",
      },
      {
        projectId: mab14.id,
        processArea: "Downstream — Purification",
        stepReference: "",
        title: "Column resin capacity not specified for target batch size",
        description: "CPP_CQA summary file lists Protein A column resin as critical, but binding capacity values are absent. This blocks equipment selection and yield projection.",
        riskLevel: "High",
        suggestedAction: "Issue data request to Sanofi Opella process development team. Consider using historical Unither data for similar mAb as interim reference.",
        sourceFile: "CPP_CQA_summary.docx",
        sourceDetail: "Section 4.2 — missing field",
      },
      {
        projectId: mab14.id,
        processArea: "Formulation",
        stepReference: "Step 6",
        title: "Buffer pH range differs between process description and batch records",
        description: "Process description specifies pH 6.0 ± 0.2; 2 of 3 batch records logged pH 5.8 at step completion. Potential CQA impact on stability should be assessed before Unither site qualification.",
        riskLevel: "Medium",
        suggestedAction: "Clarify the approved pH range with sender. Review stability data at pH 5.8 vs 6.0.",
        sourceFile: "Process Description v3.pdf",
        sourceDetail: "Section 3.4",
      },
      {
        projectId: mab14.id,
        processArea: "Fermentation",
        stepReference: "Step 3",
        title: "Agitation speed range not scaled for 2000L vessel",
        description: "200L process uses 180-220 RPM. No tip speed equivalence calculation provided for the 2000L bioreactor impeller geometry.",
        riskLevel: "Medium",
        suggestedAction: "Calculate tip speed equivalence using impeller diameter ratio for both vessels to validate the proposed 90-130 RPM range at Unither.",
        sourceFile: "Batch records — 3 lots.xlsx",
        sourceDetail: "Row 52",
      },
      {
        projectId: mab14.id,
        processArea: "Downstream — Purification",
        stepReference: "Step 8",
        title: "UF/DF membrane area not specified for commercial scale",
        description: "Lab-scale TFF cassette specifications are present but no scale-up factor or target membrane area for 2000L batch size.",
        riskLevel: "Medium",
        suggestedAction: "Request membrane sizing calculations from sender. Verify linear scale-up feasibility.",
        sourceFile: "Equipment specs — Amiens site.pdf",
        sourceDetail: "Page 12",
      },
      {
        projectId: mab14.id,
        processArea: "Quality Control",
        stepReference: "",
        title: "Potency assay method reference incomplete",
        description: "Cell-based potency assay referenced but validation summary not included in data package.",
        riskLevel: "Low",
        suggestedAction: "Request method validation report for potency assay. Add to data request list.",
        sourceFile: "CPP_CQA_summary.docx",
        sourceDetail: "Section 6.1",
      },
      {
        projectId: mab14.id,
        processArea: "Fermentation",
        stepReference: "Step 2",
        title: "Seed train expansion ratios not documented",
        description: "Inoculum preparation steps are described but split ratios and passage criteria are missing from the process description.",
        riskLevel: "High",
        suggestedAction: "Request complete seed train protocol including cell density targets, viability criteria, and split ratios for each passage.",
        sourceFile: "Process Description v3.pdf",
        sourceDetail: "Section 2.1",
      },
    ],
  });

  // Parameters for mAb-14
  await prisma.parameter.createMany({
    data: [
      {
        projectId: mab14.id,
        processStep: "Fermentation step 3",
        parameterName: "Dissolved oxygen setpoint",
        parameterType: "CPP",
        sendingValue: "30% ± 5%",
        sendingScale: "Sender (200L)",
        receivingValue: "Not specified",
        receivingScale: "Unither (2000L)",
        status: "Requires action",
        notes: "kLa coefficient differs at scale. 2000L setpoint must be re-characterized prior to batch execution.",
      },
      {
        projectId: mab14.id,
        processStep: "Fermentation step 3",
        parameterName: "Agitation speed (rpm)",
        parameterType: "CPP",
        sendingValue: "180-220 rpm",
        sendingScale: "Sender (200L)",
        receivingValue: "90-130 rpm",
        receivingScale: "Unither (2000L)",
        status: "Requires action",
        notes: "Expected scale-adjusted range. Verify tip speed equivalence using impeller diameter ratio before confirming.",
      },
      {
        projectId: mab14.id,
        processStep: "Fermentation step 3",
        parameterName: "pH (fermentation)",
        parameterType: "CQA",
        sendingValue: "7.0 ± 0.1",
        sendingScale: "Sender (200L)",
        receivingValue: "6.93 (n=3)",
        receivingScale: "Unither (2000L)",
        status: "Requires action",
        notes: "Within spec but trending low. Monitor in first engineering batch; tighten control loop if drift observed.",
      },
      {
        projectId: mab14.id,
        processStep: "Fermentation step 3",
        parameterName: "Temperature setpoint",
        parameterType: "CPP",
        sendingValue: "37.0 °C ± 0.5",
        sendingScale: "Sender (200L)",
        receivingValue: "37.0 °C ± 0.5",
        receivingScale: "Unither (2000L)",
        status: "Identical",
        notes: "Identical specification confirmed across both scales. No action required.",
      },
    ],
  });

  // === Project 2: Enzyme-03 ===
  const enzyme03 = await prisma.project.create({
    data: {
      name: "Enzyme-03 — Site transfer",
      productName: "Enzyme-03",
      modality: "Biologic",
      dosageForm: "injectable",
      sendingSite: "Cooper Pharma",
      receivingSite: "Unither",
      transferType: "site-to-site",
      description: "Site transfer",
      status: "Active",
      stage: "Feasibility",
      riskScore: 52,
      numProcessSteps: 8,
      targetMarkets: JSON.stringify(["EU", "Canada"]),
      hasExistingDossier: true,
    },
  });

  await prisma.gapItem.createMany({
    data: [
      { projectId: enzyme03.id, category: "Process", item: "CPP ranges", status: "Partial", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
      { projectId: enzyme03.id, category: "Analytical", item: "Method validation reports", status: "Missing", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
      { projectId: enzyme03.id, category: "Equipment", item: "Equipment list with volume/capacity", status: "Present", severity: 4, detectability: 3, rpn: 12, riskLevel: "Medium" },
    ],
  });

  // === Project 3: Peptide-07 ===
  const peptide07 = await prisma.project.create({
    data: {
      name: "Peptide-07 — Analytical method",
      productName: "Peptide-07",
      modality: "Small mol.",
      dosageForm: "injectable",
      sendingSite: "Internal R&D",
      receivingSite: "Unither CMC",
      transferType: "lab-to-pilot",
      description: "Analytical method",
      status: "In review",
      stage: "Gap analysis",
      riskScore: 71,
      numProcessSteps: 6,
      targetMarkets: JSON.stringify(["US", "EU"]),
      hasExistingDossier: false,
    },
  });

  await prisma.gapItem.createMany({
    data: [
      { projectId: peptide07.id, category: "Analytical", item: "HPLC/GC method descriptions", status: "Partial", severity: 4, detectability: 4, rpn: 16, riskLevel: "Medium" },
      { projectId: peptide07.id, category: "Analytical", item: "Method validation reports", status: "Missing", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
      { projectId: peptide07.id, category: "Process", item: "CPP ranges", status: "Present", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
      { projectId: peptide07.id, category: "Regulatory", item: "CTD module 3.2.P or 3.2.S sections", status: "Missing", severity: 5, detectability: 5, rpn: 25, riskLevel: "High" },
    ],
  });

  // === Project 4: Biosimilar-02 ===
  await prisma.project.create({
    data: {
      name: "Biosimilar-02 — Scale-up",
      productName: "Biosimilar-02",
      modality: "Biologic",
      dosageForm: "injectable",
      sendingSite: "Delpharm",
      receivingSite: "Unither",
      transferType: "pilot-to-commercial",
      description: "Scale-up",
      status: "Active",
      stage: "Eng. batches",
      riskScore: 28,
      numProcessSteps: 10,
      targetMarkets: JSON.stringify(["EU"]),
      hasExistingDossier: true,
    },
  });

  // === Project 5: Ferment-11 ===
  const ferment11 = await prisma.project.create({
    data: {
      name: "Ferment-11 — Process dev.",
      productName: "Ferment-11",
      modality: "Biologic",
      dosageForm: "injectable",
      sendingSite: "Lonza",
      receivingSite: "Unither",
      transferType: "CDMO-to-CDMO",
      description: "Process dev.",
      status: "Pending docs",
      stage: "Intake",
      riskScore: 44,
      numProcessSteps: 9,
      targetMarkets: JSON.stringify(["EU", "US", "Japan"]),
      hasExistingDossier: true,
    },
  });

  await prisma.gapItem.createMany({
    data: [
      { projectId: ferment11.id, category: "Process", item: "Process flow diagram", status: "Missing", severity: 4, detectability: 3, rpn: 12, riskLevel: "Medium" },
      { projectId: ferment11.id, category: "Materials", item: "Raw material specifications", status: "Missing", severity: 4, detectability: 4, rpn: 16, riskLevel: "Medium" },
    ],
  });

  // === Project 6 (bonus): ADC-01 ===
  await prisma.project.create({
    data: {
      name: "ADC-01 — Conjugation transfer",
      productName: "ADC-01",
      modality: "Biologic",
      dosageForm: "injectable",
      sendingSite: "Novasep",
      receivingSite: "Unither",
      transferType: "site-to-site",
      description: "Conjugation transfer",
      status: "Active",
      stage: "Feasibility",
      riskScore: 61,
      numProcessSteps: 14,
      targetMarkets: JSON.stringify(["US"]),
      hasExistingDossier: false,
    },
  });

  console.log("Seed completed successfully");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
