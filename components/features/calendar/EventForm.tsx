"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/server/actions/events";

export function EventForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"PROVA" | "TRABALHO" | "REVISAO" | "OUTRO">(
    "PROVA"
  );
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await createEvent({ title, type, date });

    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setTitle("");
    setDate("");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-lg p-4 space-y-3"
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Ex: Prova de Matemática"
        required
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
      />

      <div className="grid grid-cols-2 gap-3">
        <select
          value={type}
          onChange={(e) =>
            setType(e.target.value as "PROVA" | "TRABALHO" | "REVISAO" | "OUTRO")
          }
          className="border border-slate-300 rounded px-3 py-2 text-sm"
        >
          <option value="PROVA">Prova</option>
          <option value="TRABALHO">Trabalho</option>
          <option value="REVISAO">Revisão</option>
          <option value="OUTRO">Outro</option>
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="border border-slate-300 rounded px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 w-full"
      >
        {loading ? "Criando..." : "+ Adicionar ao calendário"}
      </button>

      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  );
}