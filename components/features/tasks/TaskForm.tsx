"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTask } from "@/server/actions/tasks";

type Subject = {
  id: string;
  name: string;
  objective: { title: string };
};

export function TaskForm({ subjects }: { subjects: Subject[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<"BAIXA" | "MEDIA" | "ALTA">("MEDIA");
  const [subjectId, setSubjectId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await createTask({
      title,
      dueDate: dueDate || undefined,
      priority,
      subjectId: subjectId || undefined,
    });

    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setTitle("");
    setDueDate("");
    setPriority("MEDIA");
    setSubjectId("");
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
        placeholder="Ex: Resolver lista de exercícios 3"
        required
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Prazo</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Prioridade
          </label>
          <select
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value as "BAIXA" | "MEDIA" | "ALTA")
            }
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          >
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Média</option>
            <option value="ALTA">Alta</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-500 mb-1">
          Disciplina (opcional)
        </label>
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
        >
          <option value="">Tarefa avulsa (nenhuma disciplina)</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.objective.title} → {subject.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 w-full"
      >
        {loading ? "Criando..." : "+ Criar tarefa"}
      </button>

      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  );
}