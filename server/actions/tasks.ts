"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const taskSchema = z.object({
  title: z.string().min(2, "Título muito curto"),
  dueDate: z.string().optional(),
  priority: z.enum(["BAIXA", "MEDIA", "ALTA"]),
  subjectId: z.string().optional(),
});

type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function createTask(formData: {
  title: string;
  dueDate?: string;
  priority: "BAIXA" | "MEDIA" | "ALTA";
  subjectId?: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = taskSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  // Se veio um subjectId, confirma que pertence ao usuário antes de vincular
  if (parsed.data.subjectId) {
    const subject = await prisma.subject.findUnique({
      where: { id: parsed.data.subjectId },
      include: { objective: true },
    });
    if (!subject || subject.objective.userId !== session.user.id) {
      return { success: false, error: "Disciplina inválida" };
    }
  }

  await prisma.task.create({
    data: {
      title: parsed.data.title,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      priority: parsed.data.priority,
      subjectId: parsed.data.subjectId || null,
      userId: session.user.id,
    },
  });

  revalidatePath("/dashboard/tasks");

  return { success: true };
}

export async function toggleTaskStatus(taskId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || task.userId !== session.user.id) {
    return { success: false, error: "Tarefa não encontrada" };
  }

  const newStatus = task.status === "CONCLUIDA" ? "PENDENTE" : "CONCLUIDA";

  await prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
  });

  revalidatePath("/dashboard/tasks");

  return { success: true };
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || task.userId !== session.user.id) {
    return { success: false, error: "Tarefa não encontrada" };
  }

  await prisma.task.delete({ where: { id: taskId } });

  revalidatePath("/dashboard/tasks");

  return { success: true };
}