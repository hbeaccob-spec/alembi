export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TransferMasterPlanForm } from "@/components/doc-forms/transfer-master-plan";
import { AnalyticalMethodForm } from "@/components/doc-forms/analytical-method";
import { BatchRecordForm } from "@/components/doc-forms/batch-record";
import { SOPForm } from "@/components/doc-forms/sop-form";
import { DeleteButton } from "@/components/delete-button";

export default async function DocumentsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      generatedDocuments: { orderBy: { generatedAt: "desc" } },
    },
  });
  if (!project) notFound();

  const docTypeLabels: Record<string, string> = {
    TransferMasterPlan: "Transfer Master Plan",
    AnalyticalMethodPackage: "Analytical Method Package",
    BatchRecordShell: "Batch Record Shell",
    SOPDraft: "SOP Draft",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Documentation Creator</h1>
        <p className="text-sm text-zinc-500">Generate structured draft documents for the execution phase</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs defaultValue="transfer-master-plan">
            <TabsList className="mb-4">
              <TabsTrigger value="transfer-master-plan">Transfer Master Plan</TabsTrigger>
              <TabsTrigger value="analytical-method">Analytical Method</TabsTrigger>
              <TabsTrigger value="batch-record">Batch Record Shell</TabsTrigger>
              <TabsTrigger value="sop">SOP Draft</TabsTrigger>
            </TabsList>
            <TabsContent value="transfer-master-plan">
              <TransferMasterPlanForm projectId={projectId} />
            </TabsContent>
            <TabsContent value="analytical-method">
              <AnalyticalMethodForm projectId={projectId} />
            </TabsContent>
            <TabsContent value="batch-record">
              <BatchRecordForm projectId={projectId} />
            </TabsContent>
            <TabsContent value="sop">
              <SOPForm projectId={projectId} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {project.generatedDocuments.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-zinc-700">Generated Documents ({project.generatedDocuments.length})</h2>
          {project.generatedDocuments.map((doc) => (
            <Card key={doc.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-sm font-medium">
                      {docTypeLabels[doc.documentType] || doc.documentType}
                    </CardTitle>
                    <Badge variant="outline" className="text-xs">
                      {doc.generatedAt.toLocaleString()}
                    </Badge>
                  </div>
                  <DeleteButton id={doc.id} projectId={projectId} type="document" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-4 text-xs font-medium text-amber-800">
                  DRAFT — Requires SME and QA review before use in a GxP context
                </div>
                <div
                  className="prose prose-sm max-w-none prose-table:border prose-td:border prose-td:px-2 prose-td:py-1 prose-th:border prose-th:px-2 prose-th:py-1 prose-th:bg-zinc-50"
                  dangerouslySetInnerHTML={{ __html: doc.content }}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
