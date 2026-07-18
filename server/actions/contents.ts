"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const contentSchema = z.object({
  title: z.string().min(2, "Título muito curto"),
  subjectId: z.string(),
});

const STATUS_VALUES = [
  "NAO_INICIADO",
  "ESTUDANDO",
  "REVISAO",
  "CONCLUIDO",
] as const;

type ActionResult =
  | { success: true }
  | { success: false; error: string };

// Confere se a disciplina informada pertence mesmo ao usuário logado,
// passando pelo Objetivo dela. Reutilizamos essa checagem em várias funções.
async function assertSubjectOwnership(subjectId: string, userId: string) {
  const subject = await prisma.subject.findUnique({
    where: { id: subjectId },
    include: { objective: true },
  });

  if (!subject || subject.objective.userId !== userId) {
    return null;
  }
  return subject;
}

export async function createContent(formData: {
  title: string;
  subjectId: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = contentSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const subject = await assertSubjectOwnership(
    parsed.data.subjectId,
    session.user.id
  );
  if (!subject) {
    return { success: false, error: "Disciplina não encontrada" };
  }

  await prisma.content.create({
    data: {
      title: parsed.data.title,
      subjectId: parsed.data.subjectId,
    },
  });

  revalidatePath(`/dashboard/subjects/${parsed.data.subjectId}`);

  return { success: true };
}

export async function updateContentStatus(
  contentId: string,
  status: (typeof STATUS_VALUES)[number]
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: { subject: { include: { objective: true } } },
  });

  if (!content || content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Conteúdo não encontrado" };
  }

  await prisma.content.update({
    where: { id: contentId },
    data: { status },
  });

  revalidatePath(`/dashboard/subjects/${content.subjectId}`);
  revalidatePath(`/dashboard/contents/${contentId}`);

  return { success: true };
}

export async function updateStoppedNote(
  contentId: string,
  stoppedNote: string
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: { subject: { include: { objective: true } } },
  });

  if (!content || content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Conteúdo não encontrado" };
  }

  await prisma.content.update({
    where: { id: contentId },
    data: { stoppedNote },
  });

  revalidatePath(`/dashboard/contents/${contentId}`);

  return { success: true };
}

export async function deleteContent(
  contentId: string
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: { subject: { include: { objective: true } } },
  });

  if (!content || content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Conteúdo não encontrado" };
  }

  await prisma.content.delete({ where: { id: contentId } });

  revalidatePath(`/dashboard/subjects/${content.subjectId}`);

  return { success: true };
}