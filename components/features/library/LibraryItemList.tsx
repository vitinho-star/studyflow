"use client";

import { useRouter } from "next/navigation";
import { deleteLibraryItem } from "@/server/actions/library";

type Item = {
  id: string;
  title: string;
  type: "PDF" | "LINK" | "RESUMO";
  url: string | null;
  content?: { title: string } | null;
};

const TYPE_LABELS: Record<string, string> = {
  PDF: "[PDF]",
  LINK: "[LINK]",
  RESUMO: "[RESUMO]",
};

export function LibraryItemList({ items }: { items: Item[] }) {
  const router = useRouter();

  async function handleDelete(itemId: string) {
    const confirmed = confirm("Excluir este item da biblioteca?");
    if (!confirmed) return;

    await deleteLibraryItem(itemId);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <p className="text-slate-500 text-sm">
        Nenhum item na biblioteca ainda.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-4 py-3"
        >
          <span className="text-xs font-mono text-slate-400">
            {TYPE_LABELS[item.type]}
          </span>

          <div className="flex-1 min-w-0">
            <a 
              href={item.url ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-slate-800 hover:text-indigo-600 truncate block"
            >
              {item.title}
            </a>
            {item.content ? (
              <p className="text-xs text-slate-400">{item.content.title}</p>
            ) : null}
          </div>

          <button
            onClick={() => handleDelete(item.id)}
            className="text-slate-300 hover:text-red-600 text-xs shrink-0"
          >
            remover
          </button>
        </div>
      ))}
    </div>
  );
}