"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

function num(v: FormDataEntryValue | null): number {
  if (v == null || v === "") return 0;
  const cleaned = String(v).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

export async function saveStockItem(formData: FormData) {
  const id = (formData.get("id") as string) || null;
  const costCenterId = String(formData.get("costCenterId"));

  const data = {
    costCenterId,
    name: String(formData.get("name") || "").trim(),
    quantity: num(formData.get("quantity")),
    unit: String(formData.get("unit") || "un"),
    minQuantity: num(formData.get("minQuantity")),
    location: String(formData.get("location") || "") || null,
    notes: String(formData.get("notes") || "") || null,
  };

  if (!data.name) throw new Error("Nome é obrigatório");

  if (id) {
    await prisma.stockItem.update({ where: { id }, data });
  } else {
    await prisma.stockItem.create({ data });
  }

  revalidatePath(`/cost-centers/${costCenterId}`);
}

export async function deleteStockItem(id: string) {
  const item = await prisma.stockItem.delete({ where: { id } });
  revalidatePath(`/cost-centers/${item.costCenterId}`);
}
