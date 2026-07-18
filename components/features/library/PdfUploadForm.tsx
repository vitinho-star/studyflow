"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadPdfItem } from "@/server/actions/library";

export function PdfUploadForm({ contentId }: { contentId?: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    if (contentId) {
      formData.set("contentId", contentId);
    }

    const result = await uploadPdfItem(formData);

    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    formRef.current?.reset();
    router.refresh();
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-lg p-4 space-y-3"
    >
      <p className="text-xs font-medium text-slate-500 uppercase">
        Enviar PDF
      </p>
      <input
        type="text"
        name="title"
        placeholder="Título do documento"
        required
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
      />
      <input
        type="file"
        name="file"
        accept="application/pdf"
        required
        className="w-full text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 w-full"
      >
        {loading ? "Enviando..." : "Enviar PDF"}
      </button>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  );
}