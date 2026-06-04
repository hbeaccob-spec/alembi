"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { callClaude } from "@/lib/anthropic";
import { GAP_CHECKLIST, calculateRPN } from "@/lib/gap-checklist";
import { generateRoadmap, type RoadmapInputs } from "@/lib/roadmap-config";

// ──────── Projects ────────

export async function createProject(formData: FormData) {
  const name = formData.get("name") as string;
  if (!name) throw new Error("Project name is required");

  const project = await prisma.project.create({
    data: { name },
  });

  redirect(`/projects/${project.id}/data-package`);
}

export async function updateProjectConfig(projectId: string, formData: FormData) {
  const data = {
    productName: formData.get("productName") as string,
    dosageForm: formData.get("dosageForm") as string,
    modality: formData.get("modality") as string,
    sendingSiteType: formData.get("sendingSiteType") as string,
    targetMarkets: JSON.stringify(formData.getAll("targetMarkets")),
    transferType: formData.get("transferType") as string,
    batchSizeRange: formData.get("batchSizeRange") as string,
    hasExistingDossier: formData.get("hasExistingDossier") === "yes",
    numProcessSteps: parseInt(formData.get("numProcessSteps") as string) || 0,
  };

  await prisma.project.update({ where: { id: projectId }, data });
  revalidatePath(`/projects/${projectId}/roadmap`);
}

// ──────── File Upload ────────

export async function uploadFiles(projectId: string, formData: FormData) {
  const files = formData.getAll("files") as File[];
  const documentType = formData.get("documentType") as string;

  for (const file of files) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop()?.toLowerCase() || "";

    let fileType = ext;
    if (["doc", "docx"].includes(ext)) fileType = "docx";
    if (["xls", "xlsx"].includes(ext)) fileType = "xlsx";

    // Store file metadata
    const dbFile = await prisma.dataPackageFile.create({
      data: {
        projectId,
        fileName: file.name,
        fileType,
        documentType,
        parseStatus: "parsing",
      },
    });

    // Extract text
    try {
      let extractedText = "";

      if (fileType === "pdf") {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const pdfParse = require("pdf-parse");
        const result = await pdfParse(buffer);
        extractedText = result.text;
      } else if (fileType === "docx") {
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({ buffer });
        extractedText = result.value;
      } else if (fileType === "xlsx") {
        const XLSX = await import("xlsx");
        const workbook = XLSX.read(buffer, { type: "buffer" });
        const texts: string[] = [];
        for (const sheetName of workbook.SheetNames) {
          const sheet = workbook.Sheets[sheetName];
          texts.push(XLSX.utils.sheet_to_csv(sheet));
        }
        extractedText = texts.join("\n\n");
      } else if (fileType === "csv") {
        extractedText = buffer.toString("utf-8");
      } else {
        extractedText = buffer.toString("utf-8");
      }

      // Run structured extraction via Claude
      let extractedData = "{}";
      if (extractedText.length > 0) {
        try {
          extractedData = await callClaude(
            `You are a pharmaceutical document parser. Extract structured data from the document text. Return ONLY valid JSON with these fields (use empty arrays if not found):
{
  "processSteps": ["step1", "step2"],
  "cpps": ["parameter1: range"],
  "cqas": ["attribute1: specification"],
  "equipmentRefs": ["equipment1"],
  "rawMaterialRefs": ["material1"],
  "analyticalMethods": ["method1"],
  "regulatoryMarkets": ["EU", "US FDA"],
  "keyFindings": ["finding1"]
}`,
            `Document type: ${documentType}\nDocument name: ${file.name}\n\nExtracted text:\n${extractedText.slice(0, 12000)}`
          );
        } catch {
          extractedData = "{}";
        }
      }

      await prisma.dataPackageFile.update({
        where: { id: dbFile.id },
        data: {
          extractedText,
          extractedData,
          parseStatus: "done",
        },
      });
    } catch (error) {
      await prisma.dataPackageFile.update({
        where: { id: dbFile.id },
        data: {
          parseStatus: "error",
          parseError: error instanceof Error ? error.message : "Unknown error",
        },
      });
    }
  }

  revalidatePath(`/projects/${projectId}/data-package`);
}

export async function deleteFile(fileId: string, projectId: string) {
  await prisma.dataPackageFile.delete({ where: { id: fileId } });
  revalidatePath(`/projects/${projectId}/data-package`);
}

// ──────── Gap Analysis ────────

export async function runGapAnalysis(projectId: string) {
  // Delete existing gap items
  await prisma.gapItem.deleteMany({ where: { projectId } });

  // Get all parsed files
  const files = await prisma.dataPackageFile.findMany({
    where: { projectId, parseStatus: "done" },
  });

  if (files.length === 0) {
    throw new Error("No parsed files available. Upload and parse files first.");
  }

  // Combine all extracted text
  const combinedText = files
    .map((f) => `[${f.documentType}] ${f.fileName}:\n${f.extractedText}`)
    .join("\n\n---\n\n");

  const textLower = combinedText.toLowerCase();

  // Analyze each checklist item
  const gapItems = GAP_CHECKLIST.map((item) => {
    const keywordHits = item.keywords.filter((kw) => textLower.includes(kw.toLowerCase()));
    const quantHits = item.quantitativeMarkers.filter((qm) => textLower.includes(qm.toLowerCase()));

    let status: string;
    if (keywordHits.length === 0) {
      status = "Missing";
    } else if (quantHits.length === 0) {
      status = "Partial";
    } else {
      status = "Present";
    }

    const { rpn, riskLevel } = calculateRPN(item.severity, item.detectability);

    return {
      projectId,
      category: item.category,
      item: item.item,
      status,
      severity: item.severity,
      detectability: item.detectability,
      rpn,
      riskLevel,
    };
  });

  // Batch create
  for (const gi of gapItems) {
    await prisma.gapItem.create({ data: gi });
  }

  revalidatePath(`/projects/${projectId}/data-package`);
}

// ──────── Roadmap ────────

export async function generateProjectRoadmap(projectId: string) {
  const project = await prisma.project.findUniqueOrThrow({ where: { id: projectId } });

  // Delete existing phases
  await prisma.roadmapPhase.deleteMany({ where: { projectId } });

  const inputs: RoadmapInputs = {
    dosageForm: project.dosageForm,
    modality: project.modality,
    sendingSiteType: project.sendingSiteType,
    numProcessSteps: project.numProcessSteps,
    targetMarkets: JSON.parse(project.targetMarkets) as string[],
    batchSizeRange: project.batchSizeRange,
    hasExistingDossier: project.hasExistingDossier,
    transferType: project.transferType,
  };

  const { phases } = generateRoadmap(inputs);

  for (const phase of phases) {
    await prisma.roadmapPhase.create({
      data: {
        projectId,
        phaseName: phase.name,
        phaseNumber: phase.phaseNumber,
        description: phase.description,
        startWeek: phase.startWeek,
        durationWeeks: phase.durationWeeks,
        isCriticalPath: phase.isCriticalPath,
        isSkipped: phase.isSkipped,
        activities: JSON.stringify(phase.activities),
        flags: JSON.stringify(phase.flags),
        dependencies: JSON.stringify(phase.dependencies),
      },
    });
  }

  revalidatePath(`/projects/${projectId}/roadmap`);
}

// ──────── Document Generation ────────

export async function generateDocument(projectId: string, documentType: string, inputs: Record<string, unknown>) {
  let systemPrompt = "";
  let userPrompt = "";

  switch (documentType) {
    case "TransferMasterPlan": {
      systemPrompt = `You are a pharmaceutical quality document writer. Generate a Transfer Master Plan introduction section. Use formal GxP language. Output clean HTML with proper headings, tables, and paragraphs. Mark the document as DRAFT.`;
      userPrompt = `Generate a Transfer Master Plan introduction section with these inputs:
Project: ${inputs.projectName}
Product: ${inputs.product}
Modality: ${inputs.modality}
Sending Site: ${inputs.sendingSite}
Receiving Site: ${inputs.receivingSite}
Key Contacts: ${JSON.stringify(inputs.contacts)}
Scope: ${inputs.scope}
Key Assumptions: ${inputs.assumptions}
Out of Scope: ${inputs.outOfScope}

Include these sections:
1. Purpose and Scope
2. Roles and Responsibilities (HTML table: Name, Role, Site, Responsibilities)
3. Key Assumptions
4. Out of Scope
5. Governing Documents and References (include ICH Q8, Q9, Q10, Q11, FDA 21 CFR 211, EU GMP Annex 15)

Output as clean HTML.`;
      break;
    }
    case "AnalyticalMethodPackage": {
      systemPrompt = `You are a pharmaceutical analytical scientist. Generate a draft analytical method transfer protocol. Use formal GxP language. Output clean HTML with headings, tables, and paragraphs. Mark as DRAFT.`;
      userPrompt = `Generate an analytical method transfer protocol:
Method: ${inputs.methodName}
Analyte: ${inputs.analyte}
Technique: ${inputs.technique}
Intended Use: ${inputs.intendedUse}
Method Origin: ${inputs.methodOrigin}
Specification Limits: ${inputs.specLimits}
Sending Site Equipment: ${inputs.sendingEquipment}
Receiving Site Equipment: ${inputs.receivingEquipment}

Include sections:
1. Method Description Summary
2. Equipment Comparison Table (sending vs receiving, with flag column for differences)
3. Acceptance Criteria for Transfer
4. Proposed Transfer Experiment Plan (system suitability, reproducibility runs, intermediate precision)
5. Documentation Required

Output as clean HTML.`;
      break;
    }
    case "BatchRecordShell": {
      systemPrompt = `You are a pharmaceutical batch record specialist. Generate a batch record shell document. Use formal GxP language. Output clean HTML with tables and structured fields. Mark as DRAFT.`;
      userPrompt = `Generate a batch record shell:
Product: ${inputs.productName}
Batch Size: ${inputs.batchSize}
Unit Operations: ${JSON.stringify(inputs.operations)}

Include:
- Header block: product, batch number placeholder, date, site, operator signature line
- For each unit operation: step number, step name, equipment, parameter table (parameter name, target, acceptable range, unit), IPC table (test, method, acceptance criterion, result field), exceptions/deviations field

Output as clean HTML.`;
      break;
    }
    case "SOPDraft": {
      systemPrompt = `You are a pharmaceutical SOP writer. Generate a Standard Operating Procedure document. Use formal GxP language. Output clean HTML. Mark as DRAFT.`;
      userPrompt = `Generate an SOP:
Title: ${inputs.sopTitle}
Purpose: ${inputs.purpose}
Scope: ${inputs.scope}
Procedure Steps: ${JSON.stringify(inputs.steps)}
Safety Precautions: ${inputs.safety}
References: ${inputs.references}

Include: header (title, document number placeholder, version, effective date placeholder, department, author), Purpose, Scope, Definitions, Responsibilities, Procedure (numbered steps), Safety Precautions, References, Revision History table.

Output as clean HTML.`;
      break;
    }
    default:
      throw new Error("Unknown document type");
  }

  let content: string;
  try {
    content = await callClaude(systemPrompt, userPrompt);
  } catch {
    content = `<div class="text-red-600">Failed to generate document. Please check your ANTHROPIC_API_KEY environment variable.</div>`;
  }

  await prisma.generatedDocument.create({
    data: {
      projectId,
      documentType,
      inputsUsed: JSON.stringify(inputs),
      content,
    },
  });

  revalidatePath(`/projects/${projectId}/documents`);
}

export async function deleteDocument(docId: string, projectId: string) {
  await prisma.generatedDocument.delete({ where: { id: docId } });
  revalidatePath(`/projects/${projectId}/documents`);
}

export async function deleteProject(projectId: string) {
  await prisma.project.delete({ where: { id: projectId } });
  redirect("/");
}
