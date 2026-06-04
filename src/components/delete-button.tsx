"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteFile, deleteDocument } from "@/lib/actions";

export function DeleteButton({
  id,
  projectId,
  type,
}: {
  id: string;
  projectId: string;
  type: "file" | "document";
}) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      if (type === "file") {
        await deleteFile(id, projectId);
      } else {
        await deleteDocument(id, projectId);
      }
    });
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending} className="text-xs text-zinc-400 hover:text-red-600">
      {isPending ? "..." : "Delete"}
    </Button>
  );
}
