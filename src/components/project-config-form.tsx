"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProjectConfig, generateProjectRoadmap } from "@/lib/actions";

const DOSAGE_FORMS = ["tablet", "capsule", "injectable", "API", "other"];
const MODALITIES = ["small molecule", "biologic", "sterile fill-finish"];
const SENDING_SITE_TYPES = ["pharma sponsor", "CDMO", "internal site"];
const TARGET_MARKETS = ["EU", "US", "Canada", "China", "Japan", "RoW"];
const TRANSFER_TYPES = ["lab-to-pilot", "pilot-to-commercial", "site-to-site", "CDMO-to-CDMO"];

interface Project {
  id: string;
  productName: string;
  dosageForm: string;
  modality: string;
  sendingSiteType: string;
  targetMarkets: string;
  transferType: string;
  batchSizeRange: string;
  hasExistingDossier: boolean;
  numProcessSteps: number;
}

export function ProjectConfigForm({ project }: { project: Project }) {
  const [isPending, startTransition] = useTransition();
  const [isGenerating, startGenTransition] = useTransition();
  const selectedMarkets = JSON.parse(project.targetMarkets || "[]") as string[];

  async function handleSave(formData: FormData) {
    startTransition(async () => {
      await updateProjectConfig(project.id, formData);
    });
  }

  async function handleGenerate() {
    startGenTransition(async () => {
      await generateProjectRoadmap(project.id);
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Project Configuration</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs">Product Name</Label>
              <Input name="productName" defaultValue={project.productName} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Dosage Form</Label>
              <select name="dosageForm" defaultValue={project.dosageForm} className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
                <option value="">Select...</option>
                {DOSAGE_FORMS.map((df) => (
                  <option key={df} value={df}>{df}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Modality</Label>
              <select name="modality" defaultValue={project.modality} className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
                <option value="">Select...</option>
                {MODALITIES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Sending Site Type</Label>
              <select name="sendingSiteType" defaultValue={project.sendingSiteType} className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
                <option value="">Select...</option>
                {SENDING_SITE_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Transfer Type</Label>
              <select name="transferType" defaultValue={project.transferType} className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
                <option value="">Select...</option>
                {TRANSFER_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Batch Size Range</Label>
              <Input name="batchSizeRange" defaultValue={project.batchSizeRange} placeholder="e.g., 50-100 kg" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Number of Process Steps</Label>
              <Input name="numProcessSteps" type="number" defaultValue={project.numProcessSteps || ""} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Has Existing Regulatory Dossier</Label>
              <select name="hasExistingDossier" defaultValue={project.hasExistingDossier ? "yes" : "no"} className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            <div>
              <Label className="text-xs">Target Markets</Label>
              <select name="targetMarkets" multiple defaultValue={selectedMarkets} className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1 text-sm h-24">
                {TARGET_MARKETS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <p className="text-xs text-zinc-400 mt-1">Ctrl/Cmd+click for multiple</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button type="submit" variant="outline" disabled={isPending}>
              {isPending ? "Saving..." : "Save Configuration"}
            </Button>
            <Button type="button" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? "Generating..." : "Generate Roadmap"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
