"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Data Package", href: "data-package", description: "Gap Analyzer" },
  { label: "Roadmap", href: "roadmap", description: "Transfer Planner" },
  { label: "Documents", href: "documents", description: "Doc Creator" },
];

export function ProjectSidebar({ projectId, projectName }: { projectId: string; projectName: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-60 border-r border-border/60 bg-card/50 min-h-[calc(100vh-57px)] p-4">
      <div className="mb-6">
        <Link href="/" className="text-xs text-muted-foreground hover:text-primary transition-colors">
          ← All Transfers
        </Link>
        <h2 className="text-sm font-semibold mt-2 truncate text-foreground">{projectName}</h2>
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => {
          const href = `/projects/${projectId}/${item.href}`;
          const isActive = pathname === href;
          return (
            <Link
              key={item.href}
              href={href}
              className={cn(
                "block px-3 py-2 rounded-md text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <div>{item.label}</div>
              <div className="text-[10px] text-muted-foreground/70">{item.description}</div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
