import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";

async function getSetting(key: string): Promise<string> {
  const s = await prisma.setting.findUnique({ where: { key } });
  return s?.value ?? "";
}

async function saveSettings(formData: FormData) {
  "use server";
  const entries = ["alert_email"] as const;
  for (const key of entries) {
    const value = String(formData.get(key) || "");
    await prisma.setting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }
  revalidatePath("/settings");
}

export default async function SettingsPage() {
  const alertEmail = await getSetting("alert_email");

  return (
    <>
      <PageHeader title="Configurações" subtitle="Preferências globais do sistema" />
      <form action={saveSettings} className="card max-w-2xl space-y-4">
        <div>
          <label>E-mail padrão para alertas de vencimento</label>
          <input
            name="alert_email"
            type="email"
            defaultValue={alertEmail}
            placeholder="seu@email.com"
          />
          <p className="text-xs text-muted mt-1">
            Usado quando um documento não tem e-mail próprio configurado.
          </p>
        </div>

        <div className="pt-4 border-t border-border flex justify-end">
          <button type="submit" className="btn btn-primary">Salvar</button>
        </div>
      </form>

      <div className="card max-w-2xl mt-6">
        <h3 className="font-semibold mb-2">Sobre</h3>
        <p className="text-sm text-muted">
          Controle de Patrimônio · MVP. Centros de custo configuráveis, fluxo de caixa,
          documentos com alertas e quadro de tarefas estilo Trello.
        </p>
      </div>
    </>
  );
}
