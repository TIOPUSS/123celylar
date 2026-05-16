"use server";

import { prisma } from "@/lib/db";
import { parseDateInput } from "@/lib/format";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

async function persistFile(file: File): Promise<{ fileUrl: string; fileName: string } | null> {
  if (!file || file.size === 0) return null;
  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.name) || "";
  const base = path.basename(file.name, ext).replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 60);
  const stamp = Date.now().toString(36);
  const fileName = `${base}_${stamp}${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, fileName), buf);
  return { fileUrl: `/uploads/${fileName}`, fileName: file.name };
}

export async function saveDocument(formData: FormData) {
  const id = (formData.get("id") as string) || null;
  const costCenterId = String(formData.get("costCenterId") || "") || null;
  const file = formData.get("file") as File | null;
  const uploaded = file && file.size > 0 ? await persistFile(file) : null;

  const data: any = {
    costCenterId: costCenterId || null,
    name: String(formData.get("name") || "").trim(),
    category: String(formData.get("category") || "") || null,
    issueDate: parseDateInput(formData.get("issueDate") as string),
    expiresAt: parseDateInput(formData.get("expiresAt") as string),
    reminderDays: parseInt(String(formData.get("reminderDays") || "30")) || 30,
    notifyEmail: String(formData.get("notifyEmail") || "") || null,
    notes: String(formData.get("notes") || "") || null,
  };

  if (uploaded) {
    data.fileUrl = uploaded.fileUrl;
    data.fileName = uploaded.fileName;
  }

  if (!data.name) throw new Error("Nome do documento é obrigatório");

  if (id) {
    await prisma.document.update({ where: { id }, data });
  } else {
    await prisma.document.create({ data });
  }

  revalidatePath("/documents");
  revalidatePath("/");
  if (costCenterId) revalidatePath(`/cost-centers/${costCenterId}`);
}

export async function deleteDocument(id: string) {
  const doc = await prisma.document.delete({ where: { id } });
  revalidatePath("/documents");
  if (doc.costCenterId) revalidatePath(`/cost-centers/${doc.costCenterId}`);
}
