"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const noteSchema = z.object({
  body: z.string().min(1, "Anotação vazia"),
  contentId: z.string(),
});

type ActionResult =
  | { success: true }
  | { success: false; error: string };

async function assertContentOwnership(contentId: string, userId: string) {
  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: { subject: { include: { objective: true } } },
  });

  if (!content || content.subject.objective.userId !== userId) {
    return null;
  }
  return content;
}

export async function createNote(formData: {
  body: string;
  contentId: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = noteSchema.safeParse(formData);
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

  await prisma.note.create({
    data: {
      body: parsed.data.body,
      contentId: parsed.data.contentId,
    },
  });

  revalidatePath(`/dashboard/contents/${parsed.data.contentId}`);

  return { success: true };
}

export async function deleteNote(noteId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: { content: { include: { subject: { include: { objective: true } } } } },
  });

  if (!note || note.content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Anotação não encontrada" };
  }

  const contentId = note.contentId;

  await prisma.note.delete({ where: { id: noteId } });

  revalidatePath(`/dashboard/contents/${contentId}`);

  return { success: true };
}