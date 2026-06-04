"use client";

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

const BASELINE_ITEMS = [
  { item: "Signed tech transfer agreement", requiredByPhase: "Phase 1", priority: "Critical" },
  { item: "Latest Master Batch Record", requiredByPhase: "Phase 1", priority: "Critical" },
  { item: "Regulatory dossier (CTD 3.2.P/3.2.S)", requiredByPhase: "Phase 1", priority: "Critical" },
  { item: "Process validation report", requiredByPhase: "Phase 2", priority: "Critical" },
  { item: "Analytical method validation reports", requiredByPhase: "Phase 3", priority: "Critical" },
  { item: "Stability data summary", requiredByPhase: "Phase 2", priority: "Important" },
  { item: "Equipment qualification records (IQ/OQ)", requiredByPhase: "Phase 2", priority: "Important" },
  { item: "Cleaning validation report", requiredByPhase: "Phase 6", priority: "Important" },
  { item: "List of critical raw material suppliers with CoAs", requiredByPhase: "Phase 2", priority: "Important" },
  { item: "Product-specific impurity profile", requiredByPhase: "Phase 3", priority: "Important" },
];

export function ClientDataChecklist({ missingGapItems }: { missingGapItems: string[] }) {
  const additionalItems = missingGapItems.map((item) => ({
    item: `[Gap] ${item}`,
    requiredByPhase: "Phase 1",
    priority: "Critical" as const,
  }));

  const allItems = [...BASELINE_ITEMS, ...additionalItems];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Client Data Request Checklist ({allItems.length} items)</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Required By Phase</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allItems.map((item, i) => (
              <TableRow key={i}>
                <TableCell className="text-sm">{item.item}</TableCell>
                <TableCell className="text-sm">{item.requiredByPhase}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      item.priority === "Critical"
                        ? "border-red-300 text-red-700 text-xs"
                        : item.priority === "Important"
                        ? "border-amber-300 text-amber-700 text-xs"
                        : "border-zinc-300 text-zinc-600 text-xs"
                    }
                  >
                    {item.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">Not received</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
