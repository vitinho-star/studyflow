"use client";

import { useRouter } from "next/navigation";
import { deleteSubject } from "@/server/actions/subjects";

export function DeleteSubjectButton({ subjectId }: { subjectId: string }) {
  const router = useRouter();

  async function handleDelete() {
    const confirmed = confirm(
      "Excluir esta disciplina? Todos os conteúdos dentro dela também serão excluídos permanentemente."
    );
    if (!confirmed) return;

    await deleteSubject(subjectId);
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      className="text-slate-400 hover:text-red-600 text-sm"
    >
      Excluir
    </button>
  );
}