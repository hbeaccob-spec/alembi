export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { GapAnalysisPanel } from "@/components/gap-analysis-panel";
import { FileUploadForm } from "@/components/file-upload-form";
import { FindingCard } from "@/components/finding-card";
import { RiskFilterBar } from "@/components/risk-filter-bar";

export default async function GapAnalysisPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ filter?: string }>;
}) {
  const { projectId } = await params;
  const { filter } = await searchParams;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      files: { orderBy: { uploadedAt: "desc" } },
      gapItems: { orderBy: [{ rpn: "desc" }] },
      findings: { orderBy: { riskLevel: "asc" } },
    },
  });
  if (!project) notFound();

  // All projects for sidebar context switcher
  const allProjects = await prisma.project.findMany({
    orderBy: { riskScore: "desc" },
    select: { id: true, name: true, sendingSite: true, receivingSite: true, modality: true, description: true, riskScore: true },
  });

  const highFindings = project.findings.filter((f) => f.riskLevel === "High");
  const medFindings = project.findings.filter((f) => f.riskLevel === "Medium");
  const lowFindings = project.findings.filter((f) => f.riskLevel === "Low");

  const activeFilter = filter || "all";
  const filteredFindings =
    activeFilter === "high" ? highFindings :
    activeFilter === "medium" ? medFindings :
    activeFilter === "low" ? lowFindings :
    // Sort: High first, then Medium, then Low
    [...highFindings, ...medFindings, ...lowFindings];

  return (
    <div className="min-h-screen">
      <TopNav projectContext={project.name} />
      <div className="flex">
        {/* Left sidebar */}
        <aside className="w-72 border-r border-border/60 bg-card/50 min-h-[calc(100vh-57px)] p-5 flex-shrink-0">
          {/* Transfer context */}
          <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-3">Transfer Context</div>
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-3.5 mb-6">
            <div className="font-semibold text-sm text-foreground">{project.productName} {project.description}</div>
            <div className="text-xs text-muted-foreground mt-1">{project.sendingSite} → {project.receivingSite}</div>
            {project.batchSizeRange && (
              <div className="text-xs text-muted-foreground">{project.batchSizeRange}</div>
            )}
            <div className="text-xs text-muted-foreground">{project.modality} / {project.productName}</div>
          </div>

          {/* Data package */}
          <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Data Package — {project.files.length} Documents
          </div>
          <div className="space-y-2 mb-6">
            {project.files.map((file) => (
              <div key={file.id} className="flex items-center justify-between py-1.5">
                <div className="text-xs text-foreground/80 truncate flex-1 mr-2">{file.fileName}</div>
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1.5 py-0 shrink-0 ${
                    file.parseStatus === "done"
                      ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
                      : file.parseStatus === "incomplete"
                      ? "border-amber-500/40 text-amber-400 bg-amber-500/10"
                      : file.parseStatus === "error"
                      ? "border-red-500/40 text-red-400 bg-red-500/10"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {file.parseStatus === "done" ? "Parsed" : file.parseStatus === "incomplete" ? "Incomplete" : file.parseStatus}
                </Badge>
              </div>
            ))}
          </div>

          <FileUploadForm projectId={projectId} />

          {/* Project switcher */}
          <div className="mt-6 pt-6 border-t border-border/40">
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-3">Other Projects</div>
            <div className="space-y-1">
              {allProjects.filter((p) => p.id !== projectId).map((p) => (
                <Link
                  key={p.id}
                  href={`/gap-analysis/${p.id}`}
                  className="block px-2 py-1.5 rounded text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors truncate"
                >
                  {p.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 max-w-4xl">
          <div className="mb-6">
            <h1 className="text-xl font-bold">Gap Analysis — {project.findings.length} findings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Detected across {project.files.filter((f) => f.parseStatus === "done").length} documents · Risk score {project.riskScore}/100
            </p>
          </div>

          {/* Risk filter pills */}
          <RiskFilterBar
            projectId={projectId}
            activeFilter={activeFilter}
            highCount={highFindings.length}
            mediumCount={medFindings.length}
            lowCount={lowFindings.length}
          />

          {/* Gap analysis runner (for projects without findings yet) */}
          {project.findings.length === 0 && (
            <div className="mb-6">
              <GapAnalysisPanel
                projectId={projectId}
                hasFiles={project.files.filter((f) => f.parseStatus === "done").length > 0}
                hasGaps={project.gapItems.length > 0}
              />
            </div>
          )}

          {/* Findings */}
          <div className="space-y-4 mt-6">
            {filteredFindings.map((finding) => (
              <FindingCard key={finding.id} finding={finding} projectId={projectId} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
