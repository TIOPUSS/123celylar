"use server";

import { prisma } from "@/lib/db";
import { parseDateInput } from "@/lib/format";
import { revalidatePath } from "next/cache";

function parseAmount(value: FormDataEntryValue | null): number {
  if (!value) return 0;
  const cleaned = String(value).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

export async function saveTransaction(formData: FormData) {
  const id = (formData.get("id") as string) || null;
  const data = {
    costCenterId: String(formData.get("costCenterId")),
    kind: String(formData.get("kind") || "expense"),
    description: String(formData.get("description") || "").trim(),
    category: String(formData.get("category") || "") || null,
    amount: parseAmount(formData.get("amount")),
    dueDate: parseDateInput(formData.get("dueDate") as string) ?? new Date(),
    paidDate: parseDateInput(formData.get("paidDate") as string),
    status: String(formData.get("status") || "pending"),
    recurring: formData.get("recurring") === "on",
    notes: String(formData.get("notes") || "") || null,
  };

  if (!data.description) throw new Error("Descrição é obrigatória");
  if (!data.costCenterId) throw new Error("Centro de custo é obrigatório");

  if (data.paidDate && data.status === "pending") data.status = "paid";
  if (!data.paidDate && data.status === "paid") data.paidDate = new Date();

  if (id) {
    await prisma.transaction.update({ where: { id }, data });
  } else {
    await prisma.transaction.create({ data });
  }

  revalidatePath("/transactions");
  revalidatePath("/");
  revalidatePath(`/cost-centers/${data.costCenterId}`);
}

export async function markTransactionPaid(id: string) {
  const tx = await prisma.transaction.update({
    where: { id },
    data: { status: "paid", paidDate: new Date() },
  });
  revalidatePath("/transactions");
  revalidatePath("/");
  revalidatePath(`/cost-centers/${tx.costCenterId}`);
}

export async function deleteTransaction(id: string) {
  const tx = await prisma.transaction.delete({ where: { id } });
  revalidatePath("/transactions");
  revalidatePath("/");
  revalidatePath(`/cost-centers/${tx.costCenterId}`);
}
