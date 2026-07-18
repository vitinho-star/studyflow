"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createNote, deleteNote } from "@/server/actions/notes";

type Note = {
  id: string;
  body: string;
  createdAt: Date;
};

export function NoteList({
  contentId,
  notes,
}: {
  contentId: string;
  notes: Note[];
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;

    setLoading(true);
    await createNote({ body, contentId });
    setBody("");
    setLoading(false);
    router.refresh();
  }

  async function handleDelete(noteId: string) {
    const confirmed = confirm("Excluir esta anotação?");
    if (!confirmed) return;

    await deleteNote(noteId);
    router.refresh();
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="mb-4">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Escreva uma anotação sobre este conteúdo..."
          rows={3}
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm mb-2"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 text-white rounded px-4 py-1.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Salvando..." : "Adicionar anotação"}
        </button>
      </form>

      <div className="space-y-3">
        {notes.length === 0 && (
          <p className="text-slate-500 text-sm">
            Nenhuma anotação ainda.
          </p>
        )}

        {notes.map((note) => (
          <div
            key={note.id}
            className="bg-white border border-slate-200 rounded-lg p-4"
          >
            <p className="text-sm text-slate-700 whitespace-pre-wrap">
              {note.body}
            </p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-slate-400">
                {new Date(note.createdAt).toLocaleString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <button
                onClick={() => handleDelete(note.id)}
                className="text-slate-300 hover:text-red-600 text-xs"
              >
                remover
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}