"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateDocument } from "@/lib/actions";

export function SOPForm({ projectId }: { projectId: string }) {
  const [steps, setSteps] = useState<string[]>([""]);
  const [isPending, startTransition] = useTransition();

  function addStep() {
    if (steps.length < 30) setSteps([...steps, ""]);
  }

  function removeStep(index: number) {
    setSteps(steps.filter((_, i) => i !== index));
  }

  function updateStep(index: number, value: string) {
    const updated = [...steps];
    updated[index] = value;
    setSteps(updated);
  }

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await generateDocument(projectId, "SOPDraft", {
        sopTitle: formData.get("sopTitle"),
        purpose: formData.get("purpose"),
        scope: formData.get("scope"),
        steps: steps.filter((s) => s.trim()),
        safety: formData.get("safety"),
        references: formData.get("references"),
      });
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div>
        <Label className="text-xs">SOP Title</Label>
        <Input name="sopTitle" required className="mt-1" />
      </div>
      <div>
        <Label className="text-xs">Purpose</Label>
        <Textarea name="purpose" rows={2} className="mt-1" />
      </div>
      <div>
        <Label className="text-xs">Scope</Label>
        <Textarea name="scope" rows={2} className="mt-1" />
      </div>

      <div>
        <Label className="text-xs">Procedure Steps ({steps.length}/30)</Label>
        {steps.map((step, i) => (
          <div key={i} className="flex gap-2 mt-2">
            <span className="text-xs text-zinc-400 mt-2 w-6">{i + 1}.</span>
            <Textarea
              value={step}
              onChange={(e) => updateStep(i, e.target.value)}
              rows={2}
              placeholder={`Step ${i + 1} description...`}
              className="flex-1"
            />
            {steps.length > 1 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => removeStep(i)} className="text-xs text-red-500 h-8 mt-1">
                ×
              </Button>
            )}
          </div>
        ))}
        {steps.length < 30 && (
          <Button type="button" variant="ghost" size="sm" onClick={addStep} className="mt-2 text-xs">
            + Add Step
          </Button>
        )}
      </div>

      <div>
        <Label className="text-xs">Safety Precautions</Label>
        <Textarea name="safety" rows={2} className="mt-1" />
      </div>
      <div>
        <Label className="text-xs">References</Label>
        <Textarea name="references" rows={2} className="mt-1" placeholder="e.g., ICH Q7, FDA 21 CFR 211" />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Generating..." : "Generate SOP Draft"}
      </Button>
    </form>
  );
}
