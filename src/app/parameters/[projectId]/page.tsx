export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { Badge } from "@/components/ui/badge";

export default async function ParametersPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      parameters: true,
      findings: true,
      files: { where: { parseStatus: "done" } },
    },
  });
  if (!project) notFound();

  // Group parameters by processStep
  const grouped = new Map<string, typeof project.parameters>();
  for (const param of project.parameters) {
    const key = param.processStep || "General";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(param);
  }

  const stepEntries = Array.from(grouped.entries());
  const requiresAction = project.parameters.filter((p) => p.status === "Requires action").length;
  const totalParams = project.parameters.length;

  // Build recommendations from findings that have step references
  const recommendations = project.findings
    .filter((f) => f.suggestedAction)
    .slice(0, 3)
    .map((f, i) => ({
      number: i + 1,
      text: f.suggestedAction,
    }));

  // Confidence score
  const identicalCount = project.parameters.filter((p) => p.status === "Identical").length;
  const confidence = totalParams > 0 ? Math.round((identicalCount / totalParams) * 100) : 0;

  return (
    <div className="min-h-screen">
      <TopNav projectContext={`${project.name} · ${stepEntries.length > 0 ? stepEntries[0][0] : ""} · Unither`} />

      <main className="max-w-[1200px] mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">
            CPP / CQA Parameter Detail
            {stepEntries.length > 0 && (
              <span className="text-muted-foreground font-normal"> — {stepEntries[0][0]}</span>
            )}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {totalParams} parameters analysed · {requiresAction} require action before engineering batch
          </p>
        </div>

        {/* Parameter cards grid */}
        {stepEntries.map(([step, params]) => (
          <div key={step} className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {params.map((param) => (
                <ParameterCard key={param.id} param={param} />
              ))}
            </div>
          </div>
        ))}

        {/* Recommendations section */}
        {recommendations.length > 0 && (
          <div className="rounded-xl border border-border/60 bg-card p-6 mt-8">
            <h2 className="font-semibold text-sm mb-4">
              Alembi recommendations — {recommendations.length} actions before engineering batch
            </h2>
            <div className="space-y-4">
              {recommendations.map((rec) => (
                <div key={rec.number} className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0 mt-0.5">
                    {rec.number}
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">{rec.text}</p>
                </div>
              ))}
            </div>

            {/* Confidence bar */}
            <div className="mt-6 pt-4 border-t border-border/40 flex items-center gap-4">
              <span className="text-xs text-muted-foreground">Recommendation confidence</span>
              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${confidence}%` }}
                />
              </div>
              <span className="text-sm font-medium text-foreground">{confidence}%</span>
              <span className="text-xs text-muted-foreground">Based on {project.files.length} documents</span>
              <span className="text-xs text-amber-400 ml-2">Human review required</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function ParameterCard({ param }: { param: { parameterName: string; parameterType: string; sendingValue: string; sendingScale: string; receivingValue: string; receivingScale: string; status: string; notes: string } }) {
  const typeColor = param.parameterType === "CPP"
    ? "bg-primary/15 text-primary border-primary/30"
    : "bg-blue-500/15 text-blue-400 border-blue-500/30";

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
          Critical {param.parameterType === "CPP" ? "Process Parameter" : "Quality Attribute"}
        </div>
        <Badge variant="outline" className={`text-[10px] font-bold ${typeColor}`}>
          {param.parameterType}
        </Badge>
      </div>

      {/* Parameter name */}
      <h3 className="font-semibold text-sm text-foreground mb-4">{param.parameterName}</h3>

      {/* Comparison row */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{param.sendingScale}</div>
          <div className="text-sm font-mono text-foreground">{param.sendingValue || "—"}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{param.receivingScale}</div>
          <div className={`text-sm font-mono ${param.status === "Not specified" ? "text-red-400" : param.status === "Identical" ? "text-emerald-400" : "text-amber-400"}`}>
            {param.receivingValue || "Not specified"}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border/40 pt-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{param.notes}</p>
      </div>
    </div>
  );
}
