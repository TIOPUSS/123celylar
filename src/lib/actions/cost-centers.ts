"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createCostCenter(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Nome é obrigatório");

  const cc = await prisma.costCenter.create({
    data: {
      name,
      description: String(formData.get("description") || "") || null,
      color: String(formData.get("color") || "#3b82f6"),
      type: String(formData.get("type") || "misto"),
      hasMaintenance: formData.get("hasMaintenance") === "on",
      hasStock: formData.get("hasStock") === "on",
      hasAssets: formData.get("hasAssets") === "on",
      hasTasks: formData.get("hasTasks") === "on",
    },
  });

  revalidatePath("/", "layout");
  redirect(`/cost-centers/${cc.id}`);
}

export async function updateCostCenter(id: string, formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Nome é obrigatório");

  await prisma.costCenter.update({
    where: { id },
    data: {
      name,
      description: String(formData.get("description") || "") || null,
      color: String(formData.get("color") || "#3b82f6"),
      type: String(formData.get("type") || "misto"),
      hasMaintenance: formData.get("hasMaintenance") === "on",
      hasStock: formData.get("hasStock") === "on",
      hasAssets: formData.get("hasAssets") === "on",
      hasTasks: formData.get("hasTasks") === "on",
    },
  });

  revalidatePath("/", "layout");
  redirect(`/cost-centers/${id}`);
}

export async function deleteCostCenter(id: string) {
  await prisma.costCenter.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/cost-centers");
}
