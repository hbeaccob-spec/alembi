-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "productName" TEXT NOT NULL DEFAULT '',
    "dosageForm" TEXT NOT NULL DEFAULT '',
    "modality" TEXT NOT NULL DEFAULT '',
    "sendingSiteType" TEXT NOT NULL DEFAULT '',
    "targetMarkets" TEXT NOT NULL DEFAULT '[]',
    "transferType" TEXT NOT NULL DEFAULT '',
    "batchSizeRange" TEXT NOT NULL DEFAULT '',
    "hasExistingDossier" BOOLEAN NOT NULL DEFAULT false,
    "numProcessSteps" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sendingSite" TEXT NOT NULL DEFAULT '',
    "receivingSite" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Active',
    "stage" TEXT NOT NULL DEFAULT 'Intake',
    "riskScore" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT NOT NULL DEFAULT ''
);

-- CreateTable
CREATE TABLE "DataPackageFile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "extractedText" TEXT NOT NULL DEFAULT '',
    "extractedData" TEXT NOT NULL DEFAULT '{}',
    "parseStatus" TEXT NOT NULL DEFAULT 'pending',
    "parseError" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "DataPackageFile_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GapItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "item" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "severity" INTEGER NOT NULL,
    "detectability" INTEGER NOT NULL,
    "rpn" INTEGER NOT NULL,
    "riskLevel" TEXT NOT NULL,
    CONSTRAINT "GapItem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Finding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "processArea" TEXT NOT NULL DEFAULT '',
    "stepReference" TEXT NOT NULL DEFAULT '',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "riskLevel" TEXT NOT NULL DEFAULT 'Medium',
    "suggestedAction" TEXT NOT NULL DEFAULT '',
    "sourceFile" TEXT NOT NULL DEFAULT '',
    "sourceDetail" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Finding_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Parameter" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "processStep" TEXT NOT NULL DEFAULT '',
    "parameterName" TEXT NOT NULL,
    "parameterType" TEXT NOT NULL DEFAULT 'CPP',
    "sendingValue" TEXT NOT NULL DEFAULT '',
    "sendingScale" TEXT NOT NULL DEFAULT '',
    "receivingValue" TEXT NOT NULL DEFAULT '',
    "receivingScale" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Requires action',
    "notes" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Parameter_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RoadmapPhase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "phaseName" TEXT NOT NULL,
    "phaseNumber" INTEGER NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "startWeek" INTEGER NOT NULL,
    "durationWeeks" INTEGER NOT NULL,
    "isCriticalPath" BOOLEAN NOT NULL DEFAULT false,
    "isSkipped" BOOLEAN NOT NULL DEFAULT false,
    "activities" TEXT NOT NULL DEFAULT '[]',
    "flags" TEXT NOT NULL DEFAULT '[]',
    "dependencies" TEXT NOT NULL DEFAULT '[]',
    CONSTRAINT "RoadmapPhase_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GeneratedDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "inputsUsed" TEXT NOT NULL DEFAULT '{}',
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "content" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "GeneratedDocument_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
