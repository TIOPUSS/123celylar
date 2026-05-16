"use server";

import { prisma } from "@/lib/db";
import { parseDateInput } from "@/lib/format";
import { revalidatePath } from "next/cache";

function num(v: FormDataEntryValue | null): number | null {
  if (v == null || v === "") return null;
  const cleaned = String(v).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return isNaN(n) ? null : n;
}

function int(v: FormDataEntryValue | null): number | null {
  if (v == null || v === "") return null;
  const n = parseInt(String(v));
  return isNaN(n) ? null : n;
}

export async function saveAsset(formData: FormData) {
  const id = (formData.get("id") as string) || null;
  const costCenterId = String(formData.get("costCenterId"));

  const data: any = {
    costCenterId,
    name: String(formData.get("name") || "").trim(),
    type: String(formData.get("type") || "imovel"),
    purchasePrice: num(formData.get("purchasePrice")) ?? 0,
    marketValue: num(formData.get("marketValue")) ?? 0,
    purchaseDate: parseDateInput(formData.get("purchaseDate") as string),
    installmentAmount: num(formData.get("installmentAmount")),
    installmentsTotal: int(formData.get("installmentsTotal")),
    installmentsPaid: int(formData.get("installmentsPaid")),
    hasBalloon: formData.get("hasBalloon") === "on",
    balloonAmount: num(formData.get("balloonAmount")),
    balloonDate: parseDateInput(formData.get("balloonDate") as string),
    notes: String(formData.get("notes") || "") || null,
  };

  if (!data.name) throw new Error("Nome é obrigatório");

  if (id) {
    await prisma.asset.update({ where: { id }, data });
  } else {
    await prisma.asset.create({ data });
  }

  revalidatePath(`/cost-centers/${costCenterId}`);
}

export async function deleteAsset(id: string) {
  const asset = await prisma.asset.delete({ where: { id } });
  revalidatePath(`/cost-centers/${asset.costCenterId}`);
}
