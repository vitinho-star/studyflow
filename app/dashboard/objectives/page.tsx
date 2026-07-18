import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();

  const objectives = await prisma.objective.findMany({
    where: {
      userId: session!.user!.id,
      isActive: true,
    },
    include: {
      // conta quantas disciplinas cada objetivo tem, sem precisar
      // carregar todas elas - mais leve pra essa visão resumida
      _count: {
        select: { subjects: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">
        Olá, {session?.user?.name?.split(" ")[0]} 👋
      </h1>
      <p className="text-slate-500 mb-8">
        Aqui está a visão geral dos seus estudos.
      </p>

      {objectives.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-center">
          <p className="text-slate-500 mb-4">
            Você ainda não tem nenhum objetivo cadastrado.
          </p>
          <Link
            href="/dashboard/objectives"
            className="text-indigo-600 font-medium hover:underline"
          >
            Criar meu primeiro objetivo →
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {objectives.map((objective) => (
            <Link
              key={objective.id}
              href={`/dashboard/objectives`}
              className="bg-white border border-slate-200 rounded-lg p-5 hover:border-indigo-300 hover:shadow-sm transition"
            >
              <h2 className="font-semibold text-slate-800 mb-1">
                {objective.title}
              </h2>
              <p className="text-sm text-slate-500">
                {objective._count.subjects}{" "}
                {objective._count.subjects === 1
                  ? "disciplina"
                  : "disciplinas"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}