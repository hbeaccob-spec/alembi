import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface Finding {
  id: string;
  processArea: string;
  stepReference: string;
  title: string;
  description: string;
  riskLevel: string;
  suggestedAction: string;
  sourceFile: string;
  sourceDetail: string;
}

export function FindingCard({ finding, projectId }: { finding: Finding; projectId: string }) {
  const riskColor =
    finding.riskLevel === "High"
      ? "border-red-500/40 text-red-400 bg-red-500/10"
      : finding.riskLevel === "Medium"
      ? "border-amber-500/40 text-amber-400 bg-amber-500/10"
      : "border-emerald-500/40 text-emerald-400 bg-emerald-500/10";

  const headerLabel = [finding.processArea, finding.stepReference].filter(Boolean).join(" — ").toUpperCase();

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
          {headerLabel}
        </span>
        <Badge variant="outline" className={`text-xs font-medium ${riskColor}`}>
          {finding.riskLevel}
        </Badge>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-[15px] text-foreground mb-2 leading-snug">
        {finding.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
        {finding.description}
      </p>

      {/* Source reference */}
      {finding.sourceFile && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>{finding.sourceFile}</span>
          {finding.sourceDetail && (
            <>
              <span className="text-border">·</span>
              <span>{finding.sourceDetail}</span>
            </>
          )}
        </div>
      )}

      {/* Suggested action */}
      {finding.suggestedAction && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3">
          <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-1.5">
            Suggested Action
          </div>
          <p className="text-sm text-foreground/80 leading-relaxed">
            {finding.suggestedAction}
          </p>
        </div>
      )}

      {/* Link to parameters if it has a step reference */}
      {finding.stepReference && (
        <div className="mt-3">
          <Link
            href={`/parameters/${projectId}?step=${encodeURIComponent(finding.processArea + " " + finding.stepReference)}`}
            className="text-xs text-primary hover:underline"
          >
            View parameters →
          </Link>
        </div>
      )}
    </div>
  );
}
