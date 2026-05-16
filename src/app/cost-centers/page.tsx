import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtMoney } from "@/lib/format";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";

export default async function CostCentersPage() {
  const list = await prisma.costCenter.findMany({
    include: {
      _count: { select: { transactions: true, documents: true, assets: true, tasks: true } },
      transactions: { select: { kind: true, amount: true } },
    },
    orderBy: { name: "asc" },
  });

  const enriched = list.map((cc) => {
    const expense = cc.transactions
      .filter((t) => t.kind === "expense")
      .reduce((s, t) => s + t.amount, 0);
    const revenue = cc.transactions
      .filter((t) => t.kind === "revenue")
      .reduce((s, t) => s + t.amount, 0);
    return { ...cc, expense, revenue };
  });

  return (
    <>
      <PageHeader
        title="Centros de Custo"
        subtitle="Barco, FL, Black, Lacerda PF... Cada centro tem fluxo financeiro próprio e módulos opcionais."
        actions={
          <Link href="/cost-centers/new" className="btn btn-primary">
            + Novo centro de custo
          </Link>
        }
      />

      {enriched.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-4xl mb-3">🏷️</div>
          <h3 className="text-lg font-semibold mb-2">Nenhum centro de custo</h3>
          <p className="text-sm text-muted mb-4">
            Crie o primeiro: pense em cada barco, empresa, imóvel ou área que você quer controlar.
          </p>
          <Link href="/cost-centers/new" className="btn btn-primary inline-flex">
            Criar primeiro
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enriched.map((cc) => (
            <Link
              key={cc.id}
              href={`/cost-centers/${cc.id}`}
              className="card hover:border-accent transition-colors group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ background: cc.color }}
                  />
                  <h3 className="font-semibold truncate group-hover:text-accent2">{cc.name}</h3>
                </div>
                <span className="badge badge-info shrink-0">{cc.type}</span>
              </div>
              {cc.description && (
                <p className="text-xs text-muted mb-3 line-clamp-2">{cc.description}</p>
              )}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-muted">Receita</div>
                  <div className="text-success font-semibold">{fmtMoney(cc.revenue)}</div>
                </div>
                <div>
                  <div className="text-muted">Despesa</div>
                  <div className="text-danger font-semibold">{fmtMoney(cc.expense)}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-border">
                {cc.hasMaintenance && <span className="badge badge-muted">🔧 manut.</span>}
                {cc.hasStock && <span className="badge badge-muted">📦 estoque</span>}
                {cc.hasAssets && <span className="badge badge-muted">🏠 ativos</span>}
                {cc.hasTasks && <span className="badge badge-muted">✅ tarefas</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
