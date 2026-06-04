"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateDocument } from "@/lib/actions";

export function AnalyticalMethodForm({ projectId }: { projectId: string }) {
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await generateDocument(projectId, "AnalyticalMethodPackage", {
        methodName: formData.get("methodName"),
        analyte: formData.get("analyte"),
        technique: formData.get("technique"),
        intendedUse: formData.get("intendedUse"),
        methodOrigin: formData.get("methodOrigin"),
        specLimits: formData.get("specLimits"),
        sendingEquipment: formData.get("sendingEquipment"),
        receivingEquipment: formData.get("receivingEquipment"),
      });
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs">Method Name</Label>
          <Input name="methodName" required className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Analyte</Label>
          <Input name="analyte" required className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Technique</Label>
          <select name="technique" className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
            <option value="HPLC">HPLC</option>
            <option value="GC">GC</option>
            <option value="Karl Fischer">Karl Fischer</option>
            <option value="UV-Vis">UV-Vis</option>
            <option value="ICP">ICP</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <Label className="text-xs">Intended Use</Label>
          <select name="intendedUse" className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
            <option value="release">Release</option>
            <option value="IPC">IPC</option>
            <option value="stability">Stability</option>
            <option value="raw material">Raw Material</option>
          </select>
        </div>
        <div>
          <Label className="text-xs">Method Origin</Label>
          <select name="methodOrigin" className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-2 text-sm">
            <option value="compendial">Compendial</option>
            <option value="in-house developed">In-house Developed</option>
            <option value="transferred">Transferred</option>
          </select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Specification Limits</Label>
        <Textarea name="specLimits" rows={2} className="mt-1" placeholder="e.g., Assay: 98.0% - 102.0%; Related substances: NMT 0.2% each" />
      </div>
      <div>
        <Label className="text-xs">Sending Site Equipment</Label>
        <Textarea name="sendingEquipment" rows={2} className="mt-1" placeholder="e.g., Agilent 1260 Infinity II, C18 column 250x4.6mm" />
      </div>
      <div>
        <Label className="text-xs">Receiving Site Equipment</Label>
        <Textarea name="receivingEquipment" rows={2} className="mt-1" placeholder="e.g., Waters Alliance e2695, C18 column 250x4.6mm" />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Generating..." : "Generate Analytical Method Package"}
      </Button>
    </form>
  );
}
