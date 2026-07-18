"use client";

import { useState } from "react";
import { updateStoppedNote } from "@/server/actions/contents";

export function StoppedNoteBox({
  contentId,
  initialValue,
}: {
  contentId: string;
  initialValue: string;
}) {
  const [value, setValue] = useState(initialValue);
  const [saved, setSaved] = useState(true);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await updateStoppedNote(contentId, value);
    setSaving(false);
    setSaved(true);
  }

  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setSaved(false);
        }}
        placeholder="Ex: Parei no exemplo 3 da página 42, antes dos exercícios de fixação..."
        rows={3}
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
      />
      <div className="flex items-center gap-3 mt-2">
        <button
          onClick={handleSave}
          disabled={saving || saved}
          className="bg-indigo-600 text-white rounded px-4 py-1.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-40"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
        {saved && (
          <span className="text-xs text-slate-400">Tudo salvo</span>
        )}
      </div>
    </div>
  );
}