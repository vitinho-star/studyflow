"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const objectiveSchema = z.object({
  title: z.string().min(2, "Título muito curto"),
});

type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function createObjective(formData: {
  title: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = objectiveSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  await prisma.objective.create({
    data: {
      title: parsed.data.title,
      userId: session.user.id,
    },
  });

  // Diz pro Next.js: "os dados dessa página mudaram, recarregue na próxima visita"
  revalidatePath("/dashboard/objectives");

  return { success: true };
}

export async function archiveObjective(
  objectiveId: string
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  // Verificamos que o objetivo pertence mesmo a esse usuário antes de mexer -
  // isso evita que alguém manipule o ID e arquive objetivo de outra pessoa.
  const objective = await prisma.objective.findUnique({
    where: { id: objectiveId },
  });

  if (!objective || objective.userId !== session.user.id) {
    return { success: false, error: "Objetivo não encontrado" };
  }

  await prisma.objective.update({
    where: { id: objectiveId },
    data: { isActive: false },
  });

  revalidatePath("/dashboard/objectives");

  return { success: true };
}