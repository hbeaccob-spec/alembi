"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateDocument } from "@/lib/actions";

interface Contact {
  name: string;
  role: string;
  email: string;
}

export function TransferMasterPlanForm({ projectId }: { projectId: string }) {
  const [contacts, setContacts] = useState<Contact[]>([{ name: "", role: "", email: "" }]);
  const [isPending, startTransition] = useTransition();

  function addContact() {
    if (contacts.length < 5) {
      setContacts([...contacts, { name: "", role: "", email: "" }]);
    }
  }

  function updateContact(index: number, field: keyof Contact, value: string) {
    const updated = [...contacts];
    updated[index][field] = value;
    setContacts(updated);
  }

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await generateDocument(projectId, "TransferMasterPlan", {
        projectName: formData.get("projectName"),
        product: formData.get("product"),
        modality: formData.get("modality"),
        sendingSite: formData.get("sendingSite"),
        receivingSite: formData.get("receivingSite"),
        contacts,
        scope: formData.get("scope"),
        assumptions: formData.get("assumptions"),
        outOfScope: formData.get("outOfScope"),
      });
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs">Project Name</Label>
          <Input name="projectName" required className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Product</Label>
          <Input name="product" required className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Modality</Label>
          <Input name="modality" className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Sending Site</Label>
          <Input name="sendingSite" required className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Receiving Site</Label>
          <Input name="receivingSite" required className="mt-1" />
        </div>
      </div>

      <div>
        <Label className="text-xs">Key Contacts (up to 5)</Label>
        {contacts.map((c, i) => (
          <div key={i} className="grid grid-cols-3 gap-2 mt-2">
            <Input placeholder="Name" value={c.name} onChange={(e) => updateContact(i, "name", e.target.value)} />
            <Input placeholder="Role" value={c.role} onChange={(e) => updateContact(i, "role", e.target.value)} />
            <Input placeholder="Email" value={c.email} onChange={(e) => updateContact(i, "email", e.target.value)} />
          </div>
        ))}
        {contacts.length < 5 && (
          <Button type="button" variant="ghost" size="sm" onClick={addContact} className="mt-2 text-xs">
            + Add Contact
          </Button>
        )}
      </div>

      <div>
        <Label className="text-xs">Scope Statement</Label>
        <Textarea name="scope" rows={3} className="mt-1" />
      </div>
      <div>
        <Label className="text-xs">Key Assumptions</Label>
        <Textarea name="assumptions" rows={3} className="mt-1" />
      </div>
      <div>
        <Label className="text-xs">Out of Scope</Label>
        <Textarea name="outOfScope" rows={3} className="mt-1" />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Generating..." : "Generate Transfer Master Plan"}
      </Button>
    </form>
  );
}
