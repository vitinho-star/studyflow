import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { TaskForm } from "@/components/features/tasks/TaskForm";
import { TaskList } from "@/components/features/tasks/TaskList";

export default async function TasksPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const [tasks, subjects] = await Promise.all([
    prisma.task.findMany({
      where: { userId },
      include: { subject: true },
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    }),
    prisma.subject.findMany({
      where: { objective: { userId } },
      include: { objective: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Tarefas</h1>

      <TaskForm subjects={subjects} />

      <div className="mt-8">
        <TaskList tasks={tasks} />
      </div>
    </div>
  );
}