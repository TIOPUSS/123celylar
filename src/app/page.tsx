import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtMoney, fmtDate, daysUntil } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import ParetoChart from "@/components/charts/ParetoChart";
import PiePareto from "@/components/charts/PiePareto";
import TrendChart from "@/components/charts/TrendChart";

export const dynamic = "force-dynamic";

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
}

export default async function Dashboard() {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [costCenters, txMonth, txAll6m, pendingTx, docs, assets] = await Promise.all([
    prisma.costCenter.findMany({ orderBy: { name: "asc" } }),
    prisma.transaction.findMany({
      where: { dueDate: { gte: monthStart, lte: monthEnd } },
      include: { costCenter: true },
    }),
    prisma.transaction.findMany({
      where: { dueDate: { gte: sixMonthsAgo } },
    }),
    prisma.transaction.findMany({
      where: { status: "pending" },
      include: { costCenter: true },
      orderBy: { dueDate: "asc" },
      take: 8,
    }),
    prisma.document.findMany({
      where: { expiresAt: { not: null } },
      include: { costCenter: true },
      orderBy: { expiresAt: "asc" },
    }),
    prisma.asset.findMany({ include: { costCenter: true } }),
  ]);

  // Pareto despesas por centro de custo (mês corrente)
  const byCenter = new Map<string, { name: string; color: string; value: number }>();
  for (const cc of costCenters) byCenter.set(cc.id, { name: cc.name, color: cc.color, value: 0 });
  let totalDespesaMes = 0;
  let totalReceitaMes = 0;
  for (const t of txMonth) {
    if (t.kind === "expense") {
      totalDespesaMes += t.amount;
      const cur = byCenter.get(t.costCenterId);
      if (cur) cur.value += t.amount;
    } else {
      totalReceitaMes += t.amount;
    }
  }
  const pareto = [...byCenter.values()]
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);
  const totalPareto = pareto.reduce((s, d) => s + d.value, 0);
  let cum = 0;
  const paretoData = pareto.map((d) => {
    cum += d.value;
    return { ...d, cumulativePct: totalPareto > 0 ? (cum / totalPareto) * 100 : 0 };
  });

  // Pie - distribuição total (despesa + receita do mês por centro)
  const pieData = costCenters
    .map((cc) => {
      const v = txMonth
        .filter((t) => t.costCenterId === cc.id)
        .reduce((s, t) => s + t.amount, 0);
      return { name: cc.name, value: v, color: cc.color };
    })
    .filter((d) => d.value > 0);

  // Tendência últimos 6 meses
  const trend: { label: string; despesa: number; receita: number; key: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
    trend.push({ label, despesa: 0, receita: 0, key: `${d.getFullYear()}-${d.getMonth()}` });
  }
  for (const t of txAll6m) {
    const dd = new Date(t.dueDate);
    const k = `${dd.getFullYear()}-${dd.getMonth()}`;
    const bucket = trend.find((x) => x.key === k);
    if (bucket) {
      if (t.kind === "expense") bucket.despesa += t.amount;
      else bucket.receita += t.amount;
    }
  }

  // Documentos vencendo (próx 60 dias ou vencidos)
  const docsAlert = docs
    .map((d) => ({ ...d, days: daysUntil(d.expiresAt) }))
    .filter((d) => d.days !== null && d.days! <= 60)
    .sort((a, b) => (a.days ?? 999) - (b.days ?? 999))
    .slice(0, 8);

  // Patrimônio total
  const patrimonioCompra = assets.reduce((s, a) => s + (a.purchasePrice || 0), 0);
  const patrimonioMercado = assets.reduce((s, a) => s + (a.marketValue || 0), 0);
  const valorizacao = patrimonioCompra > 0 ? ((patrimonioMercado - patrimonioCompra) / patrimonioCompra) * 100 : 0;

  // Contas vencidas
  const overdue = pendingTx.filter((t) => {
    const d = daysUntil(t.dueDate);
    return d !== null && d < 0;
  });

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Visão geral · ${now.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}`}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Despesas do mês"
          value={fmtMoney(totalDespesaMes)}
          accent="#ef4444"
          hint={`${txMonth.filter((t) => t.kind === "expense").length} lançamentos`}
        />
        <KpiCard
          label="Receitas do mês"
          value={fmtMoney(totalReceitaMes)}
          accent="#22c55e"
          hint={`${txMonth.filter((t) => t.kind === "revenue").length} lançamentos`}
        />
        <KpiCard
          label="Saldo do mês"
          value={fmtMoney(totalReceitaMes - totalDespesaMes)}
          accent={totalReceitaMes - totalDespesaMes >= 0 ? "#22c55e" : "#ef4444"}
        />
        <KpiCard
          label="Patrimônio (mercado)"
          value={fmtMoney(patrimonioMercado)}
          accent="#3b82f6"
          hint={
            patrimonioCompra > 0
              ? `${valorizacao >= 0 ? "+" : ""}${valorizacao.toFixed(1)}% vs compra`
              : `${assets.length} ativos`
          }
        />
      </div>

      {/* Alertas */}
      {(overdue.length > 0 || docsAlert.some((d) => (d.days ?? 0) < 0)) && (
        <div className="card border-danger/40 bg-danger/5 mb-6">
          <div className="flex items-start gap-3">
            <div className="text-2xl">⚠️</div>
            <div className="flex-1">
              <div className="font-semibold text-danger mb-1">Alertas</div>
              {overdue.length > 0 && (
                <div className="text-sm">
                  <span className="font-medium">{overdue.length}</span> conta(s) vencida(s) —{" "}
                  <Link href="/transactions?status=overdue" className="text-accent2 hover:underline">
                    ver lançamentos
                  </Link>
                </div>
              )}
              {docsAlert.filter((d) => (d.days ?? 0) < 0).length > 0 && (
                <div className="text-sm">
                  <span className="font-medium">
                    {docsAlert.filter((d) => (d.days ?? 0) < 0).length}
                  </span>{" "}
                  documento(s) vencido(s) —{" "}
                  <Link href="/documents" className="text-accent2 hover:underline">
                    ver documentos
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">Pareto · Despesas do mês</h2>
              <p className="text-xs text-muted">Centros de custo ordenados por gasto</p>
            </div>
          </div>
          <ParetoChart data={paretoData} />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">Distribuição · Mês</h2>
              <p className="text-xs text-muted">Movimentação por centro de custo</p>
            </div>
          </div>
          <PiePareto data={pieData} />
        </div>
      </div>

      <div className="card mb-6">
        <div className="mb-3">
          <h2 className="font-semibold">Tendência · 6 meses</h2>
          <p className="text-xs text-muted">Evolução de receitas e despesas</p>
        </div>
        <TrendChart data={trend.map(({ key, ...rest }) => rest)} />
      </div>

      {/* Listas */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Contas a vencer</h2>
            <Link href="/transactions" className="text-xs text-accent2 hover:underline">
              ver todas →
            </Link>
          </div>
          {pendingTx.length === 0 ? (
            <p className="text-sm text-muted py-6 text-center">Nenhuma conta pendente.</p>
          ) : (
            <div className="divide-y divide-border -mx-2">
              {pendingTx.map((t) => {
                const days = daysUntil(t.dueDate);
                const isOverdue = days !== null && days < 0;
                return (
                  <Link
                    key={t.id}
                    href={`/transactions?edit=${t.id}`}
                    className="flex items-center justify-between gap-3 px-2 py-3 hover:bg-panel2/40 rounded"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{t.description}</div>
                      <div className="text-xs text-muted flex items-center gap-2 mt-0.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: t.costCenter.color }}
                        />
                        {t.costCenter.name} · {fmtDate(t.dueDate)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`font-semibold text-sm ${
                          t.kind === "expense" ? "text-danger" : "text-success"
                        }`}
                      >
                        {t.kind === "expense" ? "-" : "+"}
                        {fmtMoney(t.amount)}
                      </div>
                      <span
                        className={`badge ${
                          isOverdue ? "badge-danger" : days && days <= 7 ? "badge-warning" : "badge-muted"
                        } mt-0.5`}
                      >
                        {isOverdue ? `${Math.abs(days!)}d atraso` : days === 0 ? "hoje" : `em ${days}d`}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Documentos vencendo</h2>
            <Link href="/documents" className="text-xs text-accent2 hover:underline">
              ver todos →
            </Link>
          </div>
          {docsAlert.length === 0 ? (
            <p className="text-sm text-muted py-6 text-center">Nenhum vencimento próximo.</p>
          ) : (
            <div className="divide-y divide-border -mx-2">
              {docsAlert.map((d) => {
                const isOverdue = (d.days ?? 0) < 0;
                const isSoon = (d.days ?? 999) <= (d.reminderDays || 30);
                return (
                  <div key={d.id} className="px-2 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{d.name}</div>
                      <div className="text-xs text-muted">
                        {d.costCenter?.name || "Geral"} · vence {fmtDate(d.expiresAt)}
                      </div>
                    </div>
                    <span
                      className={`badge ${
                        isOverdue ? "badge-danger" : isSoon ? "badge-warning" : "badge-muted"
                      }`}
                    >
                      {isOverdue ? `${Math.abs(d.days!)}d vencido` : `${d.days}d`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {costCenters.length === 0 && (
        <div className="card mt-6 text-center py-10">
          <div className="text-4xl mb-3">🚀</div>
          <h3 className="text-lg font-semibold mb-2">Bem-vindo!</h3>
          <p className="text-sm text-muted mb-4">
            Comece criando seu primeiro centro de custo (Barco, FL, Black...)
          </p>
          <Link href="/cost-centers" className="btn btn-primary inline-flex">
            Criar centro de custo
          </Link>
        </div>
      )}
    </>
  );
}

function KpiCard({
  label,
  value,
  accent,
  hint,
}: {
  label: string;
  value: string;
  accent: string;
  hint?: string;
}) {
  return (
    <div className="card relative overflow-hidden">
      <div
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ background: accent }}
        aria-hidden
      />
      <div className="text-xs text-muted uppercase tracking-wider mb-1">{label}</div>
      <div className="text-xl font-bold" style={{ color: accent }}>
        {value}
      </div>
      {hint && <div className="text-xs text-muted mt-1">{hint}</div>}
    </div>
  );
}
