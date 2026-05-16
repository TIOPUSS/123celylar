"use server";

import { prisma } from "@/lib/db";
import { parseDateInput } from "@/lib/format";
import { revalidatePath } from "next/cache";

function num(v: FormDataEntryValue | null): number {
  if (v == null || v === "") return 0;
  const cleaned = String(v).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

export async function saveMaintenance(formData: FormData) {
  const id = (formData.get("id") as string) || null;
  const costCenterId = String(formData.get("costCenterId"));

  const data = {
    costCenterId,
    title: String(formData.get("title") || "").trim(),
    description: String(formData.get("description") || "") || null,
    scheduledDate: parseDateInput(formData.get("scheduledDate") as string) ?? new Date(),
    completedDate: parseDateInput(formData.get("completedDate") as string),
    cost: num(formData.get("cost")),
    status: String(formData.get("status") || "scheduled"),
    provider: String(formData.get("provider") || "") || null,
  };

  if (!data.title) throw new Error("Título é obrigatório");

  if (data.completedDate && data.status === "scheduled") data.status = "done";

  if (id) {
    await prisma.maintenance.update({ where: { id }, data });
  } else {
    await prisma.maintenance.create({ data });
  }

  revalidatePath(`/cost-centers/${costCenterId}`);
}

export async function deleteMaintenance(id: string) {
  const m = await prisma.maintenance.delete({ where: { id } });
  revalidatePath(`/cost-centers/${m.costCenterId}`);
}
