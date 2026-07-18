"use client";

import { useRouter } from "next/navigation";
import { toggleTaskStatus, deleteTask } from "@/server/actions/tasks";

type Task = {
  id: string;
  title: string;
  dueDate: Date | null;
  priority: "BAIXA" | "MEDIA" | "ALTA";
  status: "PENDENTE" | "EM_ANDAMENTO" | "CONCLUIDA";
  subject: { name: string } | null;
};

const PRIORITY_COLORS: Record<string, string> = {
  BAIXA: "bg-slate-100 text-slate-600",
  MEDIA: "bg-amber-100 text-amber-700",
  ALTA: "bg-red-100 text-red-700",
};

const PRIORITY_LABELS: Record<string, string> = {
  BAIXA: "Baixa",
  MEDIA: "Média",
  ALTA: "Alta",
};

export function TaskList({ tasks }: { tasks: Task[] }) {
  const router = useRouter();

  async function handleToggle(taskId: string) {
    await toggleTaskStatus(taskId);
    router.refresh();
  }

  async function handleDelete(taskId: string) {
    const confirmed = confirm("Excluir esta tarefa?");
    if (!confirmed) return;

    await deleteTask(taskId);
    router.refresh();
  }

  if (tasks.length === 0) {
    return (
      <p className="text-slate-500 text-sm">
        Nenhuma tarefa ainda. Crie a primeira acima!
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => {
        const isDone = task.status === "CONCLUIDA";
        const isLate =
          !isDone && task.dueDate && new Date(task.dueDate) < new Date();

        return (
          <div
            key={task.id}
            className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-4 py-3"
          >
            <input
              type="checkbox"
              checked={isDone}
              onChange={() => handleToggle(task.id)}
              className="w-4 h-4 accent-indigo-600"
            />

            <div className="flex-1 min-w-0">
              <p
                className={`text-sm font-medium ${
                  isDone ? "line-through text-slate-400" : "text-slate-800"
                }`}
              >
                {task.title}
              </p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {task.subject && (
                  <span className="text-xs text-slate-500">
                    {task.subject.name}
                  </span>
                )}
                {task.dueDate && (
                  <span
                    className={`text-xs ${
                      isLate ? "text-red-600 font-medium" : "text-slate-400"
                    }`}
                  >
                    {isLate ? "Atrasada: " : "Prazo: "}
                    {new Date(task.dueDate).toLocaleDateString("pt-BR")}
                  </span>
                )}
              </div>
            </div>

            <span
              className={`text-xs font-medium px-2 py-1 rounded-full ${PRIORITY_COLORS[task.priority]}`}
            >
              {PRIORITY_LABELS[task.priority]}
            </span>

            <button
              onClick={() => handleDelete(task.id)}
              className="text-slate-300 hover:text-red-600 text-xs"
            >
              remover
            </button>
          </div>
        );
      })}
    </div>
  );
}