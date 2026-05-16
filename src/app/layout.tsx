import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import NavLink from "@/components/NavLink";

export const metadata: Metadata = {
  title: "Controle de Patrimônio",
  description: "Gestão de centros de custo, fluxo de caixa, documentos e ativos",
};

export const dynamic = "force-dynamic";

async function getCostCenters() {
  try {
    return await prisma.costCenter.findMany({ orderBy: { name: "asc" } });
  } catch {
    return [];
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const costCenters = await getCostCenters();

  return (
    <html lang="pt-BR">
      <body>
        <div className="flex min-h-screen">
          <aside className="w-64 shrink-0 bg-panel border-r border-border flex flex-col">
            <div className="px-5 py-4 border-b border-border">
              <Link href="/" className="block">
                <div className="text-lg font-bold leading-tight">Controle de</div>
                <div className="text-lg font-bold leading-tight text-accent">Patrimônio</div>
              </Link>
            </div>

            <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
              <NavLink href="/" label="Dashboard" icon="📊" />
              <NavLink href="/transactions" label="Lançamentos" icon="💸" />
              <NavLink href="/documents" label="Documentos" icon="📄" />
              <NavLink href="/tasks" label="Tarefas" icon="✅" />
              <NavLink href="/cost-centers" label="Centros de Custo" icon="🏷️" />

              <div className="mt-4 pt-3 border-t border-border">
                <div className="px-3 pb-2 text-[10px] uppercase tracking-wider text-muted font-semibold">
                  Centros de Custo
                </div>
                {costCenters.length === 0 && (
                  <div className="px-3 py-2 text-xs text-muted">
                    Nenhum cadastrado.
                    <Link href="/cost-centers" className="block text-accent2 mt-1">
                      Criar primeiro →
                    </Link>
                  </div>
                )}
                {costCenters.map((cc) => (
                  <NavLink
                    key={cc.id}
                    href={`/cost-centers/${cc.id}`}
                    label={cc.name}
                    color={cc.color}
                  />
                ))}
              </div>
            </nav>

            <div className="px-3 py-3 border-t border-border text-[11px] text-muted">
              <Link href="/settings" className="hover:text-accent2">⚙️ Configurações</Link>
            </div>
          </aside>

          <main className="flex-1 min-w-0 overflow-x-auto">
            <div className="p-6 max-w-[1400px] mx-auto">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
