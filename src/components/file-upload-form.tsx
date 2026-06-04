"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { uploadFiles } from "@/lib/actions";

const DOCUMENT_TYPES = [
  "Master Batch Record (MBR)",
  "Regulatory Dossier",
  "Process Description",
  "Analytical Methods",
  "Equipment List",
  "Specifications",
  "Cleaning Procedure",
  "Stability Protocol",
  "Other",
];

export function FileUploadForm({ projectId }: { projectId: string }) {
  const [documentType, setDocumentType] = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    formData.set("documentType", documentType);
    startTransition(async () => {
      await uploadFiles(projectId, formData);
    });
  }

  return (
    <form action={handleSubmit} className="space-y-3">
      <div>
        <Label className="text-[11px] text-muted-foreground uppercase tracking-wider">Upload Document</Label>
        <Input
          name="files"
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv"
          className="mt-1.5 text-xs h-8"
        />
      </div>
      <div>
        <Select value={documentType} onValueChange={setDocumentType}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Document type..." />
          </SelectTrigger>
          <SelectContent>
            {DOCUMENT_TYPES.map((dt) => (
              <SelectItem key={dt} value={dt}>{dt}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={isPending || !documentType} size="sm" className="w-full text-xs h-8">
        {isPending ? "Uploading..." : "Upload & Parse"}
      </Button>
    </form>
  );
}
