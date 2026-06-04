export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import Link from "next/link";
import { TopNav } from "@/components/top-nav";
import { Badge } from "@/components/ui/badge";
import { CreateProjectDialog } from "@/components/create-project-dialog";

function StatusDot({ status }: { status: string }) {
  const cls =
    status === "Active" ? "status-dot-active" :
    status === "In review" ? "status-dot-review" :
    status === "Pending docs" ? "status-dot-pending" :
    status === "On hold" ? "status-dot-hold" :
    "status-dot-completed";
  return <span className={`status-dot ${cls}`} />;
}

function RiskBar({ score }: { score: number }) {
  const cls = score >= 60 ? "risk-bar-high" : score >= 35 ? "risk-bar-medium" : "risk-bar-low";
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${cls}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-sm font-medium text-foreground tabular-nums">{score}</span>
    </div>
  );
}

export default async function HomePage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { gapItems: true } },
      gapItems: { where: { status: { not: "Present" } } },
    },
  });

  const activeCount = projects.filter((p) => p.status !== "Completed").length;
  const highRisk = projects.filter((p) => p.riskScore >= 60).length;
  const openGaps = projects.reduce((sum, p) => sum + p.gapItems.length, 0);

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="max-w-[1400px] mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Transfer Pipeline</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Q3 2026 — {activeCount} active transfers
            </p>
          </div>
          <CreateProjectDialog />
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl border border-border/60 bg-card px-5 py-4">
            <div className="text-3xl font-bold text-foreground">{activeCount}</div>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mt-1">Active Transfers</div>
          </div>
          <div className="rounded-xl border border-border/60 bg-card px-5 py-4">
            <div className="text-3xl font-bold text-red-400">{highRisk}</div>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mt-1">High Risk</div>
          </div>
          <div className="rounded-xl border border-border/60 bg-card px-5 py-4">
            <div className="text-3xl font-bold text-amber-400">{openGaps}</div>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mt-1">Open Gaps</div>
          </div>
          <div className="rounded-xl border border-border/60 bg-card px-5 py-4">
            <div className="text-3xl font-bold text-emerald-400">−38%</div>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mt-1">Planning Time Saved</div>
          </div>
        </div>

        {/* Project table */}
        <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/60">
                <th className="text-left px-5 py-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Project</th>
                <th className="text-left px-5 py-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Modality</th>
                <th className="text-left px-5 py-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Risk Score</th>
                <th className="text-left px-5 py-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Gaps</th>
                <th className="text-left px-5 py-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Stage</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => {
                const gapCount = project.gapItems.length;
                return (
                  <tr key={project.id} className="border-b border-border/30 hover:bg-muted/30 transition-colors group">
                    <td className="px-5 py-4">
                      <Link href={`/gap-analysis/${project.id}`} className="block">
                        <div className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                          {project.name}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {project.sendingSite} → {project.receivingSite}
                        </div>
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">{project.modality}</td>
                    <td className="px-5 py-4">
                      <RiskBar score={project.riskScore} />
                    </td>
                    <td className="px-5 py-4">
                      {gapCount > 0 ? (
                        <Badge
                          variant="outline"
                          className={`text-xs font-medium ${
                            gapCount >= 5 ? "border-red-500/40 text-red-400 bg-red-500/10" :
                            gapCount >= 2 ? "border-amber-500/40 text-amber-400 bg-amber-500/10" :
                            "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
                          }`}
                        >
                          {gapCount} gaps
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs border-emerald-500/40 text-emerald-400 bg-emerald-500/10">
                          0 gaps
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <StatusDot status={project.status} />
                        <span>{project.status}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">{project.stage}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
