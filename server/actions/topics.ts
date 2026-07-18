"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const topicSchema = z.object({
  title: z.string().min(1, "Título vazio"),
  contentId: z.string(),
});

type ActionResult =
  | { success: true }
  | { success: false; error: string };

async function assertContentOwnership(contentId: string, userId: string) {
  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: { subject: { include: { objective: true } }, topics: true },
  });

  if (!content || content.subject.objective.userId !== userId) {
    return null;
  }
  return content;
}

// Recalcula e SUGERE um status novo com base nos tópicos concluídos.
// Só aplica automaticamente se o status atual "fizer sentido" mudar -
// por exemplo, não reverte um CONCLUIDO manual só porque desmarcou 1 tópico,
// a não ser que TODOS fiquem desmarcados (aí volta pra NAO_INICIADO).
async function suggestStatusUpdate(contentId: string) {
  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: { topics: true },
  });

  if (!content || content.topics.length === 0) return;

  const total = content.topics.length;
  const completed = content.topics.filter((t) => t.isCompleted).length;

  let suggested: "NAO_INICIADO" | "ESTUDANDO" | "CONCLUIDO";
  if (completed === 0) {
    suggested = "NAO_INICIADO";
  } else if (completed === total) {
    suggested = "CONCLUIDO";
  } else {
    suggested = "ESTUDANDO";
  }

  // Não sobrescreve REVISAO automaticamente - essa é uma escolha
  // deliberada do usuário que queremos respeitar.
  if (content.status === "REVISAO") return;

  if (content.status !== suggested) {
    await prisma.content.update({
      where: { id: contentId },
      data: { status: suggested },
    });
  }
}

export async function createTopic(formData: {
  title: string;
  contentId: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = topicSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const content = await assertContentOwnership(
    parsed.data.contentId,
    session.user.id
  );
  if (!content) {
    return { success: false, error: "Conteúdo não encontrado" };
  }

  const nextOrder = content.topics.length;

  await prisma.topic.create({
    data: {
      title: parsed.data.title,
      contentId: parsed.data.contentId,
      order: nextOrder,
    },
  });

  revalidatePath(`/dashboard/contents/${parsed.data.contentId}`);

  return { success: true };
}

export async function toggleTopic(topicId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { content: { include: { subject: { include: { objective: true } } } } },
  });

  if (!topic || topic.content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Tópico não encontrado" };
  }

  await prisma.topic.update({
    where: { id: topicId },
    data: { isCompleted: !topic.isCompleted },
  });

  await suggestStatusUpdate(topic.contentId);

  revalidatePath(`/dashboard/contents/${topic.contentId}`);
  revalidatePath(`/dashboard/subjects/${topic.content.subjectId}`);

  return { success: true };
}

export async function deleteTopic(topicId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { content: { include: { subject: { include: { objective: true } } } } },
  });

  if (!topic || topic.content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Tópico não encontrado" };
  }

  const contentId = topic.contentId;

  await prisma.topic.delete({ where: { id: topicId } });
  await suggestStatusUpdate(contentId);

  revalidatePath(`/dashboard/contents/${contentId}`);

  return { success: true };
}