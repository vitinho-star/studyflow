"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const eventSchema = z.object({
  title: z.string().min(2, "Título muito curto"),
  type: z.enum(["PROVA", "TRABALHO", "REVISAO", "OUTRO"]),
  date: z.string().min(1, "Data obrigatória"),
});

type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function createEvent(formData: {
  title: string;
  type: "PROVA" | "TRABALHO" | "REVISAO" | "OUTRO";
  date: string;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const parsed = eventSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  // Constrói a data no fuso local, evitando o problema de "voltar um dia"
  const [year, month, day] = parsed.data.date.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  await prisma.calendarEvent.create({
    data: {
      title: parsed.data.title,
      type: parsed.data.type,
      date,
      userId: session.user.id,
    },
  });

  revalidatePath("/dashboard/calendar");

  return { success: true };
}

export async function deleteEvent(eventId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Não autenticado" };
  }

  const event = await prisma.calendarEvent.findUnique({
    where: { id: eventId },
  });

  if (!event || event.userId !== session.user.id) {
    return { success: false, error: "Evento não encontrado" };
  }

  await prisma.calendarEvent.delete({ where: { id: eventId } });

  revalidatePath("/dashboard/calendar");

  return { success: true };
}