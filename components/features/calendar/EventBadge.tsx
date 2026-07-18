"use client";

import { useRouter } from "next/navigation";
import { deleteEvent } from "@/server/actions/events";

const TYPE_COLORS: Record<string, string> = {
  PROVA: "bg-red-100 text-red-700",
  TRABALHO: "bg-blue-100 text-blue-700",
  REVISAO: "bg-amber-100 text-amber-700",
  OUTRO: "bg-slate-200 text-slate-700",
};

export function EventBadge({
  id,
  title,
  type,
}: {
  id: string;
  title: string;
  type: string;
}) {
  const router = useRouter();

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    await deleteEvent(id);
    router.refresh();
  }

  return (
    <div
      className={`group flex items-center justify-between text-[11px] px-1.5 py-0.5 rounded ${TYPE_COLORS[type]}`}
      title={title}
    >
      <span className="truncate">{title}</span>
      <button
        onClick={handleDelete}
        className="opacity-0 group-hover:opacity-100 ml-1 shrink-0"
      >
        ×
      </button>
    </div>
  );
}