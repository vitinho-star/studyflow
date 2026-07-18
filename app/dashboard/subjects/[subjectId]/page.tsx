import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ContentForm } from "@/components/features/contents/ContentForm";

const STATUS_LABELS: Record<string, string> = {
  NAO_INICIADO: "Não iniciado",
  ESTUDANDO: "Estudando",
  REVISAO: "Revisão",
  CONCLUIDO: "Concluído",
};

const STATUS_COLORS: Record<string, string> = {
  NAO_INICIADO: "bg-slate-100 text-slate-600",
  ESTUDANDO: "bg-blue-100 text-blue-700",
  REVISAO: "bg-amber-100 text-amber-700",
  CONCLUIDO: "bg-green-100 text-green-700",
};

export default async function SubjectDetailPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;
  const session = await auth();

  const subject = await prisma.subject.findUnique({
    where: { id: subjectId },
    include: {
      objective: true,
      contents: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!subject || subject.objective.userId !== session!.user!.id) {
    notFound();
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link
        href={`/dashboard/objectives/${subject.objectiveId}`}
        className="text-sm text-slate-500 hover:text-indigo-600"
      >
        ← {subject.objective.title}
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mt-1 mb-1">
        {subject.name}
      </h1>
      <p className="text-slate-500 mb-6">Conteúdos desta disciplina</p>

      <ContentForm subjectId={subject.id} />

      <div className="mt-8 space-y-3">
        {subject.contents.length === 0 && (
          <p className="text-slate-500 text-sm">
            Nenhum conteúdo ainda. Crie o primeiro acima!
          </p>
        )}

        {subject.contents.map((content) => (
          <Link
            key={content.id}
            href={`/dashboard/contents/${content.id}`}
            className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4 hover:border-indigo-300"
          >
            <span className="font-medium text-slate-800">
              {content.title}
            </span>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[content.status]}`}
            >
              {STATUS_LABELS[content.status]}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}