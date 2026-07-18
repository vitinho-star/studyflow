"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createContent } from "@/server/actions/contents";

export function ContentForm({ subjectId }: { subjectId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await createContent({ title, subjectId });

    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setTitle("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Ex: Funções, Geometria Plana..."
        required
        className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "Criando..." : "+ Novo"}
      </button>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
    </form>
  );
}