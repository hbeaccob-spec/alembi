export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { FileUploadForm } from "@/components/file-upload-form";
import { GapAnalysisPanel } from "@/components/gap-analysis-panel";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";

export default async function DataPackagePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      files: { orderBy: { uploadedAt: "desc" } },
      gapItems: { orderBy: [{ riskLevel: "desc" }, { rpn: "desc" }] },
    },
  });
  if (!project) notFound();

  const gapSummary = project.gapItems.length > 0
    ? {
        total: project.gapItems.length,
        present: project.gapItems.filter((g) => g.status === "Present").length,
        partial: project.gapItems.filter((g) => g.status === "Partial").length,
        missing: project.gapItems.filter((g) => g.status === "Missing").length,
        high: project.gapItems.filter((g) => g.riskLevel === "High").length,
        medium: project.gapItems.filter((g) => g.riskLevel === "Medium").length,
        low: project.gapItems.filter((g) => g.riskLevel === "Low").length,
        readiness: (() => {
          const totalWeight = project.gapItems.reduce((sum, g) => sum + g.severity, 0);
          const coveredWeight = project.gapItems
            .filter((g) => g.status === "Present" || g.status === "Partial")
            .reduce((sum, g) => sum + g.severity * (g.status === "Present" ? 1 : 0.5), 0);
          return totalWeight > 0 ? Math.round((coveredWeight / totalWeight) * 100) : 0;
        })(),
      }
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Data Package — Gap Analyzer & Risk Assessor</h1>
        <p className="text-sm text-zinc-500">Upload incoming data package files and run gap analysis</p>
      </div>

      <FileUploadForm projectId={projectId} />

      {project.files.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Uploaded Files ({project.files.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File Name</TableHead>
                  <TableHead>Document Type</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {project.files.map((file) => (
                  <TableRow key={file.id}>
                    <TableCell className="font-medium text-sm">{file.fileName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{file.documentType}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500 uppercase">{file.fileType}</TableCell>
                    <TableCell>
                      <Badge
                        variant={file.parseStatus === "done" ? "default" : file.parseStatus === "error" ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {file.parseStatus}
                      </Badge>
                      {file.parseStatus === "error" && (
                        <p className="text-xs text-red-500 mt-1">{file.parseError}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-400">
                      {file.uploadedAt.toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <DeleteButton id={file.id} projectId={projectId} type="file" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <GapAnalysisPanel
        projectId={projectId}
        hasFiles={project.files.filter((f) => f.parseStatus === "done").length > 0}
        hasGaps={project.gapItems.length > 0}
      />

      {gapSummary && (
        <>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Gap Analysis Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 rounded-md bg-zinc-50">
                  <div className="text-2xl font-bold">{gapSummary.readiness}%</div>
                  <div className="text-xs text-zinc-500">Transfer Readiness</div>
                </div>
                <div className="text-center p-3 rounded-md bg-green-50">
                  <div className="text-2xl font-bold text-green-700">{gapSummary.present}</div>
                  <div className="text-xs text-zinc-500">Present</div>
                </div>
                <div className="text-center p-3 rounded-md bg-amber-50">
                  <div className="text-2xl font-bold text-amber-700">{gapSummary.partial}</div>
                  <div className="text-xs text-zinc-500">Partial</div>
                </div>
                <div className="text-center p-3 rounded-md bg-red-50">
                  <div className="text-2xl font-bold text-red-700">{gapSummary.missing}</div>
                  <div className="text-xs text-zinc-500">Missing</div>
                </div>
              </div>
              <div className="flex gap-4 mt-4 text-xs">
                <span className="text-red-600 font-medium">{gapSummary.high} High Risk</span>
                <span className="text-amber-600 font-medium">{gapSummary.medium} Medium Risk</span>
                <span className="text-green-600 font-medium">{gapSummary.low} Low Risk</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Risk-Ranked Assessment ({project.gapItems.length} items)</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Severity</TableHead>
                    <TableHead className="text-right">Detectability</TableHead>
                    <TableHead className="text-right">RPN</TableHead>
                    <TableHead>Risk Level</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {project.gapItems.map((gap) => (
                    <TableRow key={gap.id}>
                      <TableCell className="text-xs font-medium">{gap.category}</TableCell>
                      <TableCell className="text-sm">{gap.item}</TableCell>
                      <TableCell>
                        <Badge
                          variant={gap.status === "Present" ? "default" : gap.status === "Partial" ? "secondary" : "destructive"}
                          className="text-xs"
                        >
                          {gap.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm">{gap.severity}</TableCell>
                      <TableCell className="text-right text-sm">{gap.detectability}</TableCell>
                      <TableCell className="text-right text-sm font-medium">{gap.rpn}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            gap.riskLevel === "High"
                              ? "border-red-300 text-red-700 text-xs"
                              : gap.riskLevel === "Medium"
                              ? "border-amber-300 text-amber-700 text-xs"
                              : "border-green-300 text-green-700 text-xs"
                          }
                        >
                          {gap.riskLevel}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
