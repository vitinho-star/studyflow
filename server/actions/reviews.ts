"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const reviewSchema = z.object({
  scheduledDate: z.string().min(1, "Data obrigatória"),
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

export async function createReview(formData: {
  scheduledDate: string;
  contentId: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = reviewSchema.safeParse(formData);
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

// Constrói a data manualmente no fuso local, em vez de deixar o
  // JavaScript interpretar "2026-07-19" como meia-noite em UTC
  // (o que causaria a data "voltar um dia" no fuso do Brasil).
  const [year, month, day] = parsed.data.scheduledDate.split("-").map(Number);
  const scheduledDate = new Date(year, month - 1, day);

  await prisma.review.create({
    data: {
      scheduledDate,
      contentId: parsed.data.contentId,
    },
  });
  revalidatePath(`/dashboard/contents/${parsed.data.contentId}`);
  revalidatePath("/dashboard/reviews");

  return { success: true };
}

export async function toggleReviewCompleted(
  reviewId: string
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { content: { include: { subject: { include: { objective: true } } } } },
  });

  if (!review || review.content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Revisão não encontrada" };
  }

  await prisma.review.update({
    where: { id: reviewId },
    data: { isCompleted: !review.isCompleted },
  });

  revalidatePath(`/dashboard/contents/${review.contentId}`);
  revalidatePath("/dashboard/reviews");

  return { success: true };
}

export async function deleteReview(reviewId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { content: { include: { subject: { include: { objective: true } } } } },
  });

  if (!review || review.content.subject.objective.userId !== session.user.id) {
    return { success: false, error: "Revisão não encontrada" };
  }

  const contentId = review.contentId;

  await prisma.review.delete({ where: { id: reviewId } });

  revalidatePath(`/dashboard/contents/${contentId}`);
  revalidatePath("/dashboard/reviews");

  return { success: true };
}