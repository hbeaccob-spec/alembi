export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProjectConfigForm } from "@/components/project-config-form";
import { GanttChart } from "@/components/gantt-chart";
import { ClientDataChecklist } from "@/components/client-data-checklist";

export default async function RoadmapPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      roadmapPhases: { orderBy: { phaseNumber: "asc" } },
      gapItems: { where: { status: "Missing" } },
    },
  });
  if (!project) notFound();

  const phases = project.roadmapPhases.filter((p) => !p.isSkipped);
  const totalWeeks = phases.length > 0
    ? Math.max(...phases.map((p) => p.startWeek + p.durationWeeks))
    : 0;

  const allFlags = phases.flatMap((p) => {
    const flags = JSON.parse(p.flags) as Array<{
      type: string;
      description: string;
      phaseAffected: string;
      recommendedAction: string;
    }>;
    return flags;
  });

  // Add dependency flags
  const dependencyFlags = [
    {
      type: "Dependency",
      description: "Phase 3 (Analytical Method Transfer) must complete before Phase 7 (Validation Batches) can start",
      phaseAffected: "Phase 7",
      recommendedAction: "Prioritize analytical method transfer to avoid critical path delay",
    },
    {
      type: "Dependency",
      description: "Phase 4 (Process Familiarization) must complete before Phase 5 (Engineering Batches)",
      phaseAffected: "Phase 5",
      recommendedAction: "Ensure lab-scale runs are scheduled early",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Transfer Roadmap Planner</h1>
        <p className="text-sm text-zinc-500">Configure project parameters and generate execution roadmap</p>
      </div>

      <ProjectConfigForm project={project} />

      {phases.length > 0 && (
        <>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">Execution Roadmap</CardTitle>
                <span className="text-xs text-zinc-400">
                  Total estimated duration: {totalWeeks} weeks ({Math.round(totalWeeks / 4.3)} months)
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <GanttChart phases={phases.map((p) => ({
                name: `P${p.phaseNumber}: ${p.phaseName}`,
                startWeek: p.startWeek,
                durationWeeks: p.durationWeeks,
                isCriticalPath: p.isCriticalPath,
                phaseNumber: p.phaseNumber,
                dependencies: JSON.parse(p.dependencies) as number[],
              }))} totalWeeks={totalWeeks} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Phase Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Phase</TableHead>
                    <TableHead>Start</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>End</TableHead>
                    <TableHead>Critical Path</TableHead>
                    <TableHead>Activities</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {phases.map((phase) => (
                    <TableRow key={phase.id}>
                      <TableCell className="font-medium text-sm">
                        P{phase.phaseNumber}: {phase.phaseName}
                      </TableCell>
                      <TableCell className="text-sm">Week {phase.startWeek}</TableCell>
                      <TableCell className="text-sm">{phase.durationWeeks} weeks</TableCell>
                      <TableCell className="text-sm">Week {phase.startWeek + phase.durationWeeks}</TableCell>
                      <TableCell>
                        {phase.isCriticalPath && (
                          <Badge variant="destructive" className="text-xs">Critical</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-500">
                        {(JSON.parse(phase.activities) as string[]).join("; ")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {(allFlags.length > 0 || dependencyFlags.length > 0) && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Flags & Dependencies</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Phase Affected</TableHead>
                      <TableHead>Recommended Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...dependencyFlags, ...allFlags].map((flag, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              flag.type === "Risk"
                                ? "border-red-300 text-red-700 text-xs"
                                : flag.type === "Decision Gate"
                                ? "border-amber-300 text-amber-700 text-xs"
                                : "border-blue-300 text-blue-700 text-xs"
                            }
                          >
                            {flag.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{flag.description}</TableCell>
                        <TableCell className="text-sm">{flag.phaseAffected}</TableCell>
                        <TableCell className="text-sm text-zinc-600">{flag.recommendedAction}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <ClientDataChecklist
            missingGapItems={project.gapItems.map((g) => g.item)}
          />
        </>
      )}
    </div>
  );
}
