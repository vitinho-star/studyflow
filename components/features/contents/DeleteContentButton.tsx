"use client";

import { useRouter } from "next/navigation";
import { deleteContent } from "@/server/actions/contents";

export function DeleteContentButton({ contentId, subjectId }: { contentId: string; subjectId: string }) {
  const router = useRouter();

  async function handleDelete() {
    const confirmed = confirm(
      "Excluir este conteúdo? Todos os tópicos e anotações dele também serão excluídos permanentemente."
    );
    if (!confirmed) return;

    await deleteContent(contentId);
    router.push(`/dashboard/subjects/${subjectId}`);
  }

  return (
    <button
      onClick={handleDelete}
      className="text-slate-400 hover:text-red-600 text-sm"
    >
      Excluir conteúdo
    </button>
  );
}