export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { TopNav } from "@/components/top-nav";

export default async function GapAnalysisIndex() {
  // Redirect to first project with gaps
  const project = await prisma.project.findFirst({
    where: { gapItems: { some: {} } },
    orderBy: { riskScore: "desc" },
  });

  if (project) {
    redirect(`/gap-analysis/${project.id}`);
  }

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <h1 className="text-xl font-bold">Gap Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">No projects with gap analysis data found.</p>
      </main>
    </div>
  );
}
