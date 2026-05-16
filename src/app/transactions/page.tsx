import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtMoney, fmtDate, daysUntil } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import { deleteTransaction, markTransactionPaid } from "@/lib/actions/transactions";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: { status?: string; kind?: string; cc?: string };
}) {
  const where: any = {};
  if (searchParams.status === "pending") where.status = "pending";
  if (searchParams.status === "paid") where.status = "paid";
  if (searchParams.status === "overdue") {
    where.status = "pending";
    where.dueDate = { lt: new Date(new Date().setHours(0, 0, 0, 0)) };
  }
  if (searchParams.kind === "expense" || searchParams.kind === "revenue") where.kind = searchParams.kind;
  if (searchParams.cc) where.costCenterId = searchParams.cc;

  const [transactions, costCenters] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { costCenter: true },
      orderBy: { dueDate: "desc" },
    }),
    prisma.costCenter.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalExp = transactions.filter((t) => t.kind === "expense").reduce((s, t) => s + t.amount, 0);
  const totalRev = transactions.filter((t) => t.kind === "revenue").reduce((s, t) => s + t.amount, 0);

  return (
    <>
      <PageHeader
        title="Lançamentos"
        subtitle="Contas a pagar, contas a receber e movimentações financeiras"
        actions={
          <Link href="/transactions/new" className="btn btn-primary">
            + Novo lançamento
          </Link>
        }
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card">
          <div className="text-xs text-muted uppercase">Receita filtrada</div>
          <div className="text-lg font-bold text-success">{fmtMoney(totalRev)}</div>
        </div>
        <div className="card">
          <div className="text-xs text-muted uppercase">Despesa filtrada</div>
          <div className="text-lg font-bold text-danger">{fmtMoney(totalExp)}</div>
        </div>
        <div className="card">
          <div className="text-xs text-muted uppercase">Saldo</div>
          <div className={`text-lg font-bold ${totalRev - totalExp >= 0 ? "text-success" : "text-danger"}`}>
            {fmtMoney(totalRev - totalExp)}
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <form className="grid sm:grid-cols-4 gap-3 items-end">
          <div>
            <label>Tipo</label>
            <select name="kind" defaultValue={searchParams.kind || ""}>
              <option value="">Todos</option>
              <option value="expense">Despesa</option>
              <option value="revenue">Receita</option>
            </select>
          </div>
          <div>
            <label>Status</label>
            <select name="status" defaultValue={searchParams.status || ""}>
              <option value="">Todos</option>
              <option value="pending">Pendente</option>
              <option value="paid">Pago</option>
              <option value="overdue">Vencido</option>
            </select>
          </div>
          <div>
            <label>Centro de custo</label>
            <select name="cc" defaultValue={searchParams.cc || ""}>
              <option value="">Todos</option>
              {costCenters.map((cc) => (
                <option key={cc.id} value={cc.id}>{cc.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary flex-1">Filtrar</button>
            <Link href="/transactions" className="btn">Limpar</Link>
          </div>
        </form>
      </div>

      <div className="card">
        {transactions.length === 0 ? (
          <p className="text-sm text-muted py-10 text-center">Nenhum lançamento encontrado.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Centro</th>
                <th>Categoria</th>
                <th>Vencimento</th>
                <th>Valor</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => {
                const days = daysUntil(t.dueDate);
                const isOverdue = t.status === "pending" && days !== null && days < 0;
                return (
                  <tr key={t.id}>
                    <td>{t.description}</td>
                    <td>
                      <Link
                        href={`/cost-centers/${t.costCenterId}`}
                        className="inline-flex items-center gap-1.5 text-xs hover:text-accent2"
                      >
                        <span className="w-2 h-2 rounded-full" style={{ background: t.costCenter.color }} />
                        {t.costCenter.name}
                      </Link>
                    </td>
                    <td className="text-muted">{t.category || "—"}</td>
                    <td>{fmtDate(t.dueDate)}</td>
                    <td className={`font-semibold ${t.kind === "expense" ? "text-danger" : "text-success"}`}>
                      {t.kind === "expense" ? "-" : "+"}{fmtMoney(t.amount)}
                    </td>
                    <td>
                      {t.status === "paid" ? (
                        <span className="badge badge-success">pago</span>
                      ) : isOverdue ? (
                        <span className="badge badge-danger">vencido {Math.abs(days!)}d</span>
                      ) : days !== null && days <= 7 ? (
                        <span className="badge badge-warning">{days}d</span>
                      ) : (
                        <span className="badge badge-muted">pendente</span>
                      )}
                    </td>
                    <td className="text-right">
                      <div className="flex gap-1 justify-end">
                        {t.status !== "paid" && (
                          <form action={markTransactionPaid.bind(null, t.id)}>
                            <button type="submit" className="btn btn-ghost text-xs px-2" title="Marcar pago">✓</button>
                          </form>
                        )}
                        <Link href={`/transactions/${t.id}/edit`} className="btn btn-ghost text-xs px-2">✎</Link>
                        <form action={deleteTransaction.bind(null, t.id)}>
                          <ConfirmButton message="Excluir?" className="btn btn-ghost text-xs px-2 text-danger">✕</ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
