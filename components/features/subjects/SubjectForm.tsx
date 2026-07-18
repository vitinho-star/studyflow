"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSubject } from "@/server/actions/subjects";

export function SubjectForm({ objectiveId }: { objectiveId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await createSubject({ name, objectiveId });

    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setName("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ex: Matemática, Redação..."
        required
        className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "Criando..." : "+ Nova"}
      </button>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
    </form>
  );
}