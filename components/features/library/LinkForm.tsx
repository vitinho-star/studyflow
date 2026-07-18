"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createLinkItem } from "@/server/actions/library";

export function LinkForm({ contentId }: { contentId?: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState<"LINK" | "RESUMO">("LINK");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await createLinkItem({ title, url, type, contentId });

    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setTitle("");
    setUrl("");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-lg p-4 space-y-3"
    >
      <p className="text-xs font-medium text-slate-500 uppercase">
        Adicionar link ou resumo
      </p>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Titulo"
        required
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
      />
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://..."
        required
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
      />
      <select
        value={type}
        onChange={(e) => setType(e.target.value as "LINK" | "RESUMO")}
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
      >
        <option value="LINK">Link</option>
        <option value="RESUMO">Resumo</option>
      </select>
      <button
        type="submit"
        disabled={loading}
        className="bg-slate-800 text-white rounded px-4 py-2 text-sm font-medium hover:bg-slate-900 disabled:opacity-50 w-full"
      >
        {loading ? "Salvando..." : "Adicionar"}
      </button>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  );
}