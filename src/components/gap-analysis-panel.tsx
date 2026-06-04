"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { runGapAnalysis } from "@/lib/actions";

export function GapAnalysisPanel({
  projectId,
  hasFiles,
  hasGaps,
}: {
  projectId: string;
  hasFiles: boolean;
  hasGaps: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  function handleRun() {
    startTransition(async () => {
      await runGapAnalysis(projectId);
    });
  }

  return (
    <div className="flex items-center gap-4">
      <Button onClick={handleRun} disabled={isPending || !hasFiles} variant={hasGaps ? "outline" : "default"}>
        {isPending ? "Analyzing..." : hasGaps ? "Re-run Gap Analysis" : "Run Gap Analysis"}
      </Button>
      {!hasFiles && (
        <span className="text-xs text-zinc-400">Upload and parse at least one file first</span>
      )}
    </div>
  );
}
