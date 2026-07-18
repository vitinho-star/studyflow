"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateContentStatus } from "@/server/actions/contents";

const STATUSES = [
  { value: "NAO_INICIADO", label: "Não iniciado" },
  { value: "ESTUDANDO", label: "Estudando" },
  { value: "REVISAO", label: "Revisão" },
  { value: "CONCLUIDO", label: "Concluído" },
] as const;

export function StatusSelector({
  contentId,
  currentStatus,
}: {
  contentId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleChange(newStatus: (typeof STATUSES)[number]["value"]) {
    setLoading(true);

    await updateContentStatus(contentId, newStatus);

    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {STATUSES.map((s) => (
        <button
          key={s.value}
          onClick={() => handleChange(s.value)}
          disabled={loading}
          className={`text-sm px-3 py-1.5 rounded-full border transition ${
            currentStatus === s.value
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-white text-slate-600 border-slate-300 hover:border-indigo-300"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}