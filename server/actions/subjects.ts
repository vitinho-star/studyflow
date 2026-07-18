"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const subjectSchema = z.object({
  name: z.string().min(2, "Nome muito curto"),
  objectiveId: z.string(),
});

type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function createSubject(formData: {
  name: string;
  objectiveId: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = subjectSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const objective = await prisma.objective.findUnique({
    where: { id: parsed.data.objectiveId },
  });

  if (!objective || objective.userId !== session.user.id) {
    return { success: false, error: "Objetivo não encontrado" };
  }

  await prisma.subject.create({
    data: {
      name: parsed.data.name,
      objectiveId: parsed.data.objectiveId,
    },
  });

  revalidatePath(`/dashboard/objectives/${parsed.data.objectiveId}`);

  return { success: true };
}

export async function deleteSubject(
  subjectId: string
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const subject = await prisma.subject.findUnique({
    where: { id: subjectId },
    include: { objective: true },
  });

  if (!subject || subject.objective.userId !== session.user.id) {
    return { success: false, error: "Disciplina não encontrada" };
  }

  await prisma.subject.delete({ where: { id: subjectId } });

  revalidatePath(`/dashboard/objectives/${subject.objectiveId}`);

  return { success: true };
}