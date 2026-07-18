import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProgressBar } from "@/components/features/stats/ProgressBar";

const STATUS_LABELS: Record<string, string> = {
  NAO_INICIADO: "Nao iniciado",
  ESTUDANDO: "Estudando",
  REVISAO: "Revisao",
  CONCLUIDO: "Concluido",
};

const STATUS_COLORS: Record<string, string> = {
  NAO_INICIADO: "bg-slate-400",
  ESTUDANDO: "bg-blue-500",
  REVISAO: "bg-amber-500",
  CONCLUIDO: "bg-green-500",
};

export default async function StatsPage() {
  const session = await auth();
  const userId = session!.user!.id;

  // Progresso por objetivo: total de conteudos vs concluidos
  const objectives = await prisma.objective.findMany({
    where: { userId, isActive: true },
    include: {
      subjects: {
        include: {
          contents: {
            select: { status: true },
          },
        },
      },
    },
  });

  const objectiveStats = objectives.map((objective) => {
    const allContents = objective.subjects.flatMap((s) => s.contents);
    const completed = allContents.filter(
      (c) => c.status === "CONCLUIDO"
    ).length;
    return {
      id: objective.id,
      title: objective.title,
      total: allContents.length,
      completed,
    };
  });

  // Contagem de conteudos por status (visao geral, todos objetivos juntos)
  const contentsByStatus = await prisma.content.groupBy({
    by: ["status"],
    where: { subject: { objective: { userId } } },
    _count: true,
  });

  const totalContents = contentsByStatus.reduce(
    (sum, group) => sum + group._count,
    0
  );

  // Tarefas: concluidas vs total
  const totalTasks = await prisma.task.count({ where: { userId } });
  const completedTasks = await prisma.task.count({
    where: { userId, status: "CONCLUIDA" },
  });

  // Revisoes: cumpridas vs total
  const totalReviews = await prisma.review.count({
    where: { content: { subject: { objective: { userId } } } },
  });
  const completedReviews = await prisma.review.count({
    where: {
      content: { subject: { objective: { userId } } },
      isCompleted: true,
    },
  });

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">
        Estatisticas
      </h1>

      <div className="space-y-8">
        <section>
          <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
            Progresso por objetivo
          </h2>
          {objectiveStats.length === 0 ? (
            <p className="text-slate-500 text-sm">
              Nenhum objetivo ativo ainda.
            </p>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
              {objectiveStats.map((obj) => (
                <ProgressBar
                  key={obj.id}
                  label={obj.title}
                  current={obj.completed}
                  total={obj.total}
                />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
            Conteudos por status
          </h2>
          <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
            {Object.keys(STATUS_LABELS).map((statusKey) => {
              const group = contentsByStatus.find(
                (g) => g.status === statusKey
              );
              const count = group?._count ?? 0;
              return (
                <ProgressBar
                  key={statusKey}
                  label={STATUS_LABELS[statusKey]}
                  current={count}
                  total={totalContents}
                  colorClass={STATUS_COLORS[statusKey]}
                />
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
            Tarefas
          </h2>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <ProgressBar
              label="Concluidas"
              current={completedTasks}
              total={totalTasks}
              colorClass="bg-purple-500"
            />
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
            Revisoes
          </h2>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <ProgressBar
              label="Cumpridas"
              current={completedReviews}
              total={totalReviews}
              colorClass="bg-green-500"
            />
          </div>
        </section>
      </div>
    </div>
  );
}