"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateDocument } from "@/lib/actions";

interface Operation {
  stepName: string;
  equipment: string;
  keyParameters: string;
  inProcessControls: string;
}

export function BatchRecordForm({ projectId }: { projectId: string }) {
  const [operations, setOperations] = useState<Operation[]>([
    { stepName: "", equipment: "", keyParameters: "", inProcessControls: "" },
  ]);
  const [isPending, startTransition] = useTransition();

  function addOperation() {
    if (operations.length < 20) {
      setOperations([...operations, { stepName: "", equipment: "", keyParameters: "", inProcessControls: "" }]);
    }
  }

  function removeOperation(index: number) {
    setOperations(operations.filter((_, i) => i !== index));
  }

  function updateOperation(index: number, field: keyof Operation, value: string) {
    const updated = [...operations];
    updated[index][field] = value;
    setOperations(updated);
  }

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await generateDocument(projectId, "BatchRecordShell", {
        productName: formData.get("productName"),
        batchSize: formData.get("batchSize"),
        operations,
      });
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs">Product Name</Label>
          <Input name="productName" required className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Batch Size</Label>
          <Input name="batchSize" required className="mt-1" placeholder="e.g., 100 kg" />
        </div>
      </div>

      <div>
        <Label className="text-xs">Unit Operations ({operations.length}/20)</Label>
        {operations.map((op, i) => (
          <div key={i} className="border rounded-md p-3 mt-2 space-y-2 bg-zinc-50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500">Step {i + 1}</span>
              {operations.length > 1 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => removeOperation(i)} className="text-xs text-red-500 h-6">
                  Remove
                </Button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Step name" value={op.stepName} onChange={(e) => updateOperation(i, "stepName", e.target.value)} />
              <Input placeholder="Equipment" value={op.equipment} onChange={(e) => updateOperation(i, "equipment", e.target.value)} />
            </div>
            <Textarea placeholder="Key parameters (e.g., temp: 25°C, speed: 200 RPM)" value={op.keyParameters} onChange={(e) => updateOperation(i, "keyParameters", e.target.value)} rows={2} />
            <Textarea placeholder="In-process controls (e.g., blend uniformity, hardness)" value={op.inProcessControls} onChange={(e) => updateOperation(i, "inProcessControls", e.target.value)} rows={2} />
          </div>
        ))}
        {operations.length < 20 && (
          <Button type="button" variant="ghost" size="sm" onClick={addOperation} className="mt-2 text-xs">
            + Add Step
          </Button>
        )}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Generating..." : "Generate Batch Record Shell"}
      </Button>
    </form>
  );
}
