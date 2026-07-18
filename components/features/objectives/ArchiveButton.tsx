"use client";

import { useRouter } from "next/navigation";
import { archiveObjective } from "@/server/actions/objectives";

export function ArchiveButton({ objectiveId }: { objectiveId: string }) {
  const router = useRouter();

  async function handleArchive() {
    const confirmed = confirm("Arquivar este objetivo?");
    if (!confirmed) return;

    await archiveObjective(objectiveId);
    router.refresh();
  }

  return (
    <button
      onClick={handleArchive}
      className="text-slate-400 hover:text-red-600 text-sm"
    >
      Arquivar
    </button>
  );
}