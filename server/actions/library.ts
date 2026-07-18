"use server";

import { z } from "zod";
import { put, del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

type ActionResult =
  | { success: true }
  | { success: false; error: string };

const linkSchema = z.object({
  title: z.string().min(2, "Título muito curto"),
  url: z.string().url("Link inválido"),
  type: z.enum(["LINK", "RESUMO"]),
  contentId: z.string().optional(),
});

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

// Cria um item que é um LINK ou RESUMO (URL informada manualmente pelo usuário)
export async function createLinkItem(formData: {
  title: string;
  url: string;
  type: "LINK" | "RESUMO";
  contentId?: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = linkSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  if (parsed.data.contentId) {
    const content = await assertContentOwnership(
      parsed.data.contentId,
      session.user.id
    );
    if (!content) {
      return { success: false, error: "Conteúdo não encontrado" };
    }
  }

  await prisma.libraryItem.create({
    data: {
      title: parsed.data.title,
      url: parsed.data.url,
      type: parsed.data.type,
      contentId: parsed.data.contentId || null,
      userId: session.user.id,
    },
  });

  revalidatePath("/dashboard/library");
  if (parsed.data.contentId) {
    revalidatePath(`/dashboard/contents/${parsed.data.contentId}`);
  }

  return { success: true };
}

// Faz upload de um PDF de verdade pro Vercel Blob
export async function uploadPdfItem(
  formData: FormData
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const file = formData.get("file") as File | null;
  const title = formData.get("title") as string;
  const contentId = (formData.get("contentId") as string) || undefined;

  if (!file || file.size === 0) {
    return { success: false, error: "Nenhum arquivo selecionado" };
  }

  if (file.type !== "application/pdf") {
    return { success: false, error: "Apenas arquivos PDF são aceitos" };
  }

  if (!title || title.trim().length < 2) {
    return { success: false, error: "Título muito curto" };
  }

  if (contentId) {
    const content = await assertContentOwnership(contentId, session.user.id);
    if (!content) {
      return { success: false, error: "Conteúdo não encontrado" };
    }
  }

  // Faz o upload em si, pro armazenamento do Vercel Blob
  const blob = await put(`library/${session.user.id}/${file.name}`, file, {
    access: "public",
    addRandomSuffix: true, // evita conflito se dois arquivos tiverem o mesmo nome
  });

  await prisma.libraryItem.create({
    data: {
      title,
      url: blob.url,
      type: "PDF",
      contentId: contentId || null,
      userId: session.user.id,
    },
  });

  revalidatePath("/dashboard/library");
  if (contentId) {
    revalidatePath(`/dashboard/contents/${contentId}`);
  }

  return { success: true };
}

export async function deleteLibraryItem(
  itemId: string
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const item = await prisma.libraryItem.findUnique({ where: { id: itemId } });
  if (!item || item.userId !== session.user.id) {
    return { success: false, error: "Item não encontrado" };
  }

  // Se for um PDF (arquivo hospedado no Blob), apaga o arquivo de lá também -
  // senão ele ficaria "orfão", ocupando espaço sem nenhum registro apontando pra ele.
  if (item.type === "PDF" && item.url) {
    await del(item.url);
  }

  await prisma.libraryItem.delete({ where: { id: itemId } });

  revalidatePath("/dashboard/library");
  if (item.contentId) {
    revalidatePath(`/dashboard/contents/${item.contentId}`);
  }

  return { success: true };
}