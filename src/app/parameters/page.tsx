export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { TopNav } from "@/components/top-nav";

export default async function ParametersIndex() {
  const project = await prisma.project.findFirst({
    where: { parameters: { some: {} } },
    orderBy: { riskScore: "desc" },
  });

  if (project) {
    redirect(`/parameters/${project.id}`);
  }

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <h1 className="text-xl font-bold">Parameters</h1>
        <p className="text-sm text-muted-foreground mt-1">No projects with parameter data found.</p>
      </main>
    </div>
  );
}
