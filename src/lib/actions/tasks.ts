"use server";

import { prisma } from "@/lib/db";
import { parseDateInput } from "@/lib/format";
import { revalidatePath } from "next/cache";

export async function saveTask(formData: FormData) {
  const id = (formData.get("id") as string) || null;
  const data = {
    costCenterId: String(formData.get("costCenterId")),
    title: String(formData.get("title") || "").trim(),
    description: String(formData.get("description") || "") || null,
    status: String(formData.get("status") || "todo"),
    priority: String(formData.get("priority") || "normal"),
    module: String(formData.get("module") || "geral"),
    dueDate: parseDateInput(formData.get("dueDate") as string),
  };

  if (!data.title) throw new Error("Título é obrigatório");
  if (!data.costCenterId) throw new Error("Centro de custo é obrigatório");

  if (id) {
    await prisma.task.update({ where: { id }, data });
  } else {
    await prisma.task.create({ data });
  }

  revalidatePath("/tasks");
  revalidatePath(`/cost-centers/${data.costCenterId}`);
}

export async function moveTask(id: string, status: string) {
  const task = await prisma.task.update({ where: { id }, data: { status } });
  revalidatePath("/tasks");
  revalidatePath(`/cost-centers/${task.costCenterId}`);
}

export async function deleteTask(id: string) {
  const task = await prisma.task.delete({ where: { id } });
  revalidatePath("/tasks");
  revalidatePath(`/cost-centers/${task.costCenterId}`);
}
