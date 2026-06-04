export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { TopNav } from "@/components/top-nav";
import Link from "next/link";

export default async function ReportsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { riskScore: "desc" },
    include: {
      _count: { select: { generatedDocuments: true, findings: true, gapItems: true } },
    },
  });

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="max-w-[1200px] mx-auto px-6 py-8">
        <h1 className="text-xl font-bold mb-6">Reports & Documents</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}/documents`}
              className="rounded-xl border border-border/60 bg-card p-5 hover:border-primary/40 transition-colors"
            >
              <h3 className="font-semibold text-sm text-foreground">{project.name}</h3>
              <div className="text-xs text-muted-foreground mt-2 space-y-0.5">
                <div>{project._count.generatedDocuments} generated documents</div>
                <div>{project._count.findings} findings</div>
                <div>{project._count.gapItems} gap items</div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
