import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SubjectForm } from "@/components/features/subjects/SubjectForm";
import { DeleteSubjectButton } from "@/components/features/subjects/DeleteSubjectButton";

export default async function ObjectiveDetailPage({
  params,
}: {
  params: Promise<{ objectiveId: string }>;
}) {
  const { objectiveId } = await params;
  const session = await auth();

  const objective = await prisma.objective.findUnique({
    where: { id: objectiveId },
    include: {
      subjects: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!objective || objective.userId !== session!.user!.id) {
    notFound();
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">
        {objective.title}
      </h1>
      <p className="text-slate-500 mb-6">Disciplinas deste objetivo</p>

      <SubjectForm objectiveId={objective.id} />

      <div className="mt-8 space-y-3">
        {objective.subjects.length === 0 && (
          <p className="text-slate-500 text-sm">
            Nenhuma disciplina ainda. Crie a primeira acima!
          </p>
        )}

        {objective.subjects.map((subject) => (
          <div
            key={subject.id}
            className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4"
          >
            <Link
              href={`/dashboard/subjects/${subject.id}`}
              className="font-medium text-slate-800 hover:text-indigo-600"
            >
              {subject.name}
            </Link>
            <DeleteSubjectButton subjectId={subject.id} />
          </div>
        ))}
      </div>
    </div>
  );
}