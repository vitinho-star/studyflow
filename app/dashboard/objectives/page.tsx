import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ObjectiveForm } from "@/components/features/objectives/ObjectiveForm";
import { ArchiveButton } from "@/components/features/objectives/ArchiveButton";

export default async function ObjectivesPage() {
  const session = await auth();

  const objectives = await prisma.objective.findMany({
    where: {
      userId: session!.user!.id,
      isActive: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">
        Meus Objetivos
      </h1>

      <ObjectiveForm />

      <div className="mt-8 space-y-3">
        {objectives.length === 0 && (
          <p className="text-slate-500 text-sm">
            Você ainda não tem nenhum objetivo. Crie o primeiro acima!
          </p>
        )}

        {objectives.map((objective) => (
          <div
            key={objective.id}
            className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4"
          >
            <Link
              href={`/dashboard/objectives/${objective.id}`}
              className="font-medium text-slate-800 hover:text-indigo-600"
            >
              {objective.title}
            </Link>
            <ArchiveButton objectiveId={objective.id} />
          </div>
        ))}
      </div>
    </div>
  );
}