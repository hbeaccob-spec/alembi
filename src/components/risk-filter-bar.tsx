"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export function RiskFilterBar({
  projectId,
  activeFilter,
  highCount,
  mediumCount,
  lowCount,
}: {
  projectId: string;
  activeFilter: string;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}) {
  const filters = [
    { key: "high", label: `High (${highCount})`, color: "border-red-500/40 text-red-400 bg-red-500/10", activeColor: "border-red-500 text-red-300 bg-red-500/20" },
    { key: "medium", label: `Medium (${mediumCount})`, color: "border-amber-500/40 text-amber-400 bg-amber-500/10", activeColor: "border-amber-500 text-amber-300 bg-amber-500/20" },
    { key: "low", label: `Low (${lowCount})`, color: "border-emerald-500/40 text-emerald-400 bg-emerald-500/10", activeColor: "border-emerald-500 text-emerald-300 bg-emerald-500/20" },
    { key: "all", label: "All", color: "border-border text-muted-foreground bg-transparent", activeColor: "border-foreground/30 text-foreground bg-muted" },
  ];

  return (
    <div className="flex items-center gap-2">
      {filters.map((f) => {
        const isActive = activeFilter === f.key;
        return (
          <Link
            key={f.key}
            href={`/gap-analysis/${projectId}${f.key === "all" ? "" : `?filter=${f.key}`}`}
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              isActive ? f.activeColor : f.color
            )}
          >
            {f.label}
          </Link>
        );
      })}
    </div>
  );
}
