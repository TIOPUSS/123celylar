import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { fmtMoney, fmtDate, daysUntil } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import { deleteCostCenter } from "@/lib/actions/cost-centers";
import { deleteTransaction, markTransactionPaid } from "@/lib/actions/transactions";
import { deleteAsset } from "@/lib/actions/assets";
import { deleteMaintenance } from "@/lib/actions/maintenance";
import { deleteStockItem } from "@/lib/actions/stock";
import { deleteTask, moveTask } from "@/lib/actions/tasks";
import { deleteDocument } from "@/lib/actions/documents";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

type Tab = "overview" | "transactions" | "tasks" | "maintenance" | "stock" | "assets" | "documents";

export default async function CostCenterDetail({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { tab?: string };
}) {
  const cc = await prisma.costCenter.findUnique({
    where: { id: params.id },
    include: {
      transactions: { orderBy: { dueDate: "desc" } },
      tasks: { orderBy: [{ status: "asc" }, { createdAt: "desc" }] },
      maintenances: { orderBy: { scheduledDate: "desc" } },
      stockItems: { orderBy: { name: "asc" } },
      assets: { orderBy: { name: "asc" } },
      documents: { orderBy: { expiresAt: "asc" } },
    },
  });

  if (!cc) notFound();

  const tab: Tab = (searchParams.tab as Tab) || "overview";

  const totalExpense = cc.transactions
    .filter((t) => t.kind === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const totalRevenue = cc.transactions
    .filter((t) => t.kind === "revenue")
    .reduce((s, t) => s + t.amount, 0);

  const pendingCount = cc.transactions.filter((t) => t.status === "pending").length;

  const tabs: { key: Tab; label: string; show: boolean; count?: number }[] = [
    { key: "overview", label: "📊 Visão geral", show: true },
    { key: "transactions", label: "💸 Lançamentos", show: true, count: cc.transactions.length },
    { key: "documents", label: "📄 Documentos", show: true, count: cc.documents.length },
    { key: "tasks", label: "✅ Tarefas", show: cc.hasTasks, count: cc.tasks.length },
    { key: "maintenance", label: "🔧 Manutenção", show: cc.hasMaintenance, count: cc.maintenances.length },
    { key: "stock", label: "📦 Estoque", show: cc.hasStock, count: cc.stockItems.length },
    { key: "assets", label: "🏠 Ativos", show: cc.hasAssets, count: cc.assets.length },
  ];

  return (
    <>
      <PageHeader
        title={cc.name}
        subtitle={cc.description || undefined}
        breadcrumbs={[{ label: "Centros de Custo", href: "/cost-centers" }, { label: cc.name }]}
        actions={
          <>
            <Link href={`/cost-centers/${cc.id}/edit`} className="btn">
              ⚙️ Editar
            </Link>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Kpi label="Receita total" value={fmtMoney(totalRevenue)} accent="#22c55e" />
        <Kpi label="Despesa total" value={fmtMoney(totalExpense)} accent="#ef4444" />
        <Kpi
          label="Saldo"
          value={fmtMoney(totalRevenue - totalExpense)}
          accent={totalRevenue - totalExpense >= 0 ? "#22c55e" : "#ef4444"}
        />
        <Kpi
          label="Pendentes"
          value={`${pendingCount}`}
          accent={pendingCount > 0 ? "#f59e0b" : "#94a3b8"}
          hint="lançamentos a vencer"
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-border mb-6">
        {tabs.filter((t) => t.show).map((t) => (
          <Link
            key={t.key}
            href={`/cost-centers/${cc.id}${t.key === "overview" ? "" : `?tab=${t.key}`}`}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? "border-accent text-accent2"
                : "border-transparent text-muted hover:text-slate-200"
            }`}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className="ml-1.5 badge badge-muted">{t.count}</span>
            )}
          </Link>
        ))}
      </div>

      {/* Content */}
      {tab === "overview" && <OverviewTab cc={cc} />}
      {tab === "transactions" && (
        <TransactionsTab transactions={cc.transactions} costCenterId={cc.id} />
      )}
      {tab === "documents" && <DocumentsTab documents={cc.documents} costCenterId={cc.id} />}
      {tab === "tasks" && cc.hasTasks && <TasksTab tasks={cc.tasks} costCenterId={cc.id} />}
      {tab === "maintenance" && cc.hasMaintenance && (
        <MaintenanceTab items={cc.maintenances} costCenterId={cc.id} />
      )}
      {tab === "stock" && cc.hasStock && <StockTab items={cc.stockItems} costCenterId={cc.id} />}
      {tab === "assets" && cc.hasAssets && <AssetsTab items={cc.assets} costCenterId={cc.id} />}

      <div className="mt-12 pt-6 border-t border-border">
        <details>
          <summary className="text-xs text-muted cursor-pointer hover:text-danger">
            Zona perigosa
          </summary>
          <form action={deleteCostCenter.bind(null, cc.id)} className="mt-3">
            <ConfirmButton message={`Excluir "${cc.name}" e TODOS os dados vinculados? Esta ação não pode ser desfeita.`}>
              🗑️ Excluir centro de custo
            </ConfirmButton>
          </form>
        </details>
      </div>
    </>
  );
}

function Kpi({ label, value, accent, hint }: { label: string; value: string; accent: string; hint?: string }) {
  return (
    <div className="card relative overflow-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accent }} />
      <div className="text-xs text-muted uppercase tracking-wider mb-1">{label}</div>
      <div className="text-lg font-bold" style={{ color: accent }}>{value}</div>
      {hint && <div className="text-xs text-muted mt-0.5">{hint}</div>}
    </div>
  );
}

function OverviewTab({ cc }: { cc: any }) {
  const next5 = cc.transactions
    .filter((t: any) => t.status === "pending")
    .sort((a: any, b: any) => +new Date(a.dueDate) - +new Date(b.dueDate))
    .slice(0, 5);

  const recentTasks = cc.tasks.filter((t: any) => t.status !== "done").slice(0, 5);

  const docsAlert = cc.documents
    .map((d: any) => ({ ...d, days: daysUntil(d.expiresAt) }))
    .filter((d: any) => d.days !== null && d.days <= 60)
    .slice(0, 5);

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card">
        <h3 className="font-semibold mb-3">Próximas contas</h3>
        {next5.length === 0 ? (
          <p className="text-sm text-muted py-4 text-center">Nada pendente.</p>
        ) : (
          <div className="space-y-2">
            {next5.map((t: any) => {
              const days = daysUntil(t.dueDate);
              return (
                <div key={t.id} className="flex justify-between items-center text-sm">
                  <span className="truncate">{t.description}</span>
                  <span className={t.kind === "expense" ? "text-danger" : "text-success"}>
                    {t.kind === "expense" ? "-" : "+"}{fmtMoney(t.amount)}{" "}
                    <span className="text-xs text-muted">({days}d)</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {cc.hasTasks && (
        <div className="card">
          <h3 className="font-semibold mb-3">Tarefas abertas</h3>
          {recentTasks.length === 0 ? (
            <p className="text-sm text-muted py-4 text-center">Nada pendente.</p>
          ) : (
            <div className="space-y-2">
              {recentTasks.map((t: any) => (
                <div key={t.id} className="flex justify-between items-center text-sm">
                  <span className="truncate">{t.title}</span>
                  <span className={`badge ${t.status === "doing" ? "badge-info" : "badge-muted"}`}>
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {docsAlert.length > 0 && (
        <div className="card lg:col-span-2 border-warning/40">
          <h3 className="font-semibold mb-3 text-warning">⚠️ Documentos atenção</h3>
          <div className="space-y-2">
            {docsAlert.map((d: any) => (
              <div key={d.id} className="flex justify-between items-center text-sm">
                <span>{d.name}</span>
                <span className={`badge ${d.days < 0 ? "badge-danger" : "badge-warning"}`}>
                  {d.days < 0 ? `vencido ${Math.abs(d.days)}d` : `${d.days}d`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TransactionsTab({ transactions, costCenterId }: { transactions: any[]; costCenterId: string }) {
  return (
    <div className="card">
      <div className="flex justify-between mb-4">
        <h3 className="font-semibold">Lançamentos</h3>
        <Link href={`/transactions/new?costCenterId=${costCenterId}`} className="btn btn-primary">
          + Novo lançamento
        </Link>
      </div>
      {transactions.length === 0 ? (
        <p className="text-sm text-muted py-6 text-center">Nenhum lançamento ainda.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Categoria</th>
              <th>Vencimento</th>
              <th>Valor</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id}>
                <td>{t.description}</td>
                <td className="text-muted">{t.category || "—"}</td>
                <td>{fmtDate(t.dueDate)}</td>
                <td className={t.kind === "expense" ? "text-danger font-semibold" : "text-success font-semibold"}>
                  {t.kind === "expense" ? "-" : "+"}{fmtMoney(t.amount)}
                </td>
                <td>
                  <StatusBadge status={t.status} dueDate={t.dueDate} />
                </td>
                <td className="text-right">
                  <div className="flex gap-1 justify-end">
                    {t.status !== "paid" && (
                      <form action={markTransactionPaid.bind(null, t.id)}>
                        <button type="submit" className="btn btn-ghost text-xs px-2" title="Marcar pago">
                          ✓
                        </button>
                      </form>
                    )}
                    <Link href={`/transactions/${t.id}/edit`} className="btn btn-ghost text-xs px-2">
                      ✎
                    </Link>
                    <form action={deleteTransaction.bind(null, t.id)}>
                      <ConfirmButton message="Excluir este lançamento?" className="btn btn-ghost text-xs px-2 text-danger">
                        ✕
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function StatusBadge({ status, dueDate }: { status: string; dueDate: Date }) {
  const days = daysUntil(dueDate);
  if (status === "paid") return <span className="badge badge-success">pago</span>;
  if (days !== null && days < 0) return <span className="badge badge-danger">vencido</span>;
  if (days !== null && days <= 7) return <span className="badge badge-warning">a vencer</span>;
  return <span className="badge badge-muted">pendente</span>;
}

function DocumentsTab({ documents, costCenterId }: { documents: any[]; costCenterId: string }) {
  return (
    <div className="card">
      <div className="flex justify-between mb-4">
        <h3 className="font-semibold">Documentos</h3>
        <Link href={`/documents/new?costCenterId=${costCenterId}`} className="btn btn-primary">
          + Novo documento
        </Link>
      </div>
      {documents.length === 0 ? (
        <p className="text-sm text-muted py-6 text-center">Nenhum documento.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Emissão</th>
              <th>Vencimento</th>
              <th>Status</th>
              <th>Arquivo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {documents.map((d) => {
              const days = daysUntil(d.expiresAt);
              const isOverdue = days !== null && days < 0;
              const isSoon = days !== null && days >= 0 && days <= (d.reminderDays || 30);
              return (
                <tr key={d.id}>
                  <td className="font-medium">{d.name}</td>
                  <td className="text-muted">{d.category || "—"}</td>
                  <td>{fmtDate(d.issueDate)}</td>
                  <td>{fmtDate(d.expiresAt)}</td>
                  <td>
                    {!d.expiresAt ? (
                      <span className="badge badge-muted">sem prazo</span>
                    ) : isOverdue ? (
                      <span className="badge badge-danger">vencido {Math.abs(days!)}d</span>
                    ) : isSoon ? (
                      <span className="badge badge-warning">{days}d</span>
                    ) : (
                      <span className="badge badge-success">{days}d</span>
                    )}
                  </td>
                  <td>
                    {d.fileUrl ? (
                      <a href={d.fileUrl} target="_blank" rel="noopener" className="text-accent2 hover:underline text-xs">
                        ↓ {d.fileName || "baixar"}
                      </a>
                    ) : (
                      <span className="text-muted text-xs">—</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Link href={`/documents/${d.id}/edit`} className="btn btn-ghost text-xs px-2">✎</Link>
                      <form action={deleteDocument.bind(null, d.id)}>
                        <ConfirmButton message="Excluir documento?" className="btn btn-ghost text-xs px-2 text-danger">
                          ✕
                        </ConfirmButton>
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
  );
}

function TasksTab({ tasks, costCenterId }: { tasks: any[]; costCenterId: string }) {
  const cols: { key: string; label: string }[] = [
    { key: "todo", label: "📋 A fazer" },
    { key: "doing", label: "🔄 Em andamento" },
    { key: "done", label: "✅ Concluído" },
  ];

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h3 className="font-semibold">Quadro de tarefas</h3>
        <Link href={`/tasks/new?costCenterId=${costCenterId}`} className="btn btn-primary">
          + Nova tarefa
        </Link>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {cols.map((col) => {
          const items = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="card min-h-[200px]">
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-border">
                <h4 className="font-semibold text-sm">{col.label}</h4>
                <span className="badge badge-muted">{items.length}</span>
              </div>
              {items.length === 0 ? (
                <p className="text-xs text-muted text-center py-6">Vazio</p>
              ) : (
                <div className="space-y-2">
                  {items.map((t) => (
                    <div key={t.id} className="bg-panel2 rounded-lg p-3 border border-border">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <div className="font-medium text-sm flex-1">{t.title}</div>
                        <span
                          className={`badge ${
                            t.priority === "high"
                              ? "badge-danger"
                              : t.priority === "low"
                              ? "badge-muted"
                              : "badge-info"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      {t.description && (
                        <p className="text-xs text-muted line-clamp-2 mb-2">{t.description}</p>
                      )}
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted">
                          {t.module !== "geral" && `🔖 ${t.module} · `}
                          {t.dueDate && `📅 ${fmtDate(t.dueDate)}`}
                        </span>
                        <div className="flex gap-1">
                          {col.key !== "todo" && (
                            <form action={moveTask.bind(null, t.id, col.key === "doing" ? "todo" : "doing")}>
                              <button className="btn btn-ghost text-xs px-1.5 py-0.5">←</button>
                            </form>
                          )}
                          {col.key !== "done" && (
                            <form action={moveTask.bind(null, t.id, col.key === "todo" ? "doing" : "done")}>
                              <button className="btn btn-ghost text-xs px-1.5 py-0.5">→</button>
                            </form>
                          )}
                          <Link href={`/tasks/${t.id}/edit`} className="btn btn-ghost text-xs px-1.5 py-0.5">
                            ✎
                          </Link>
                          <form action={deleteTask.bind(null, t.id)}>
                            <ConfirmButton message="Excluir tarefa?" className="btn btn-ghost text-xs px-1.5 py-0.5 text-danger">
                              ✕
                            </ConfirmButton>
                          </form>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MaintenanceTab({ items, costCenterId }: { items: any[]; costCenterId: string }) {
  const total = items.reduce((s, m) => s + (m.cost || 0), 0);
  return (
    <div className="card">
      <div className="flex justify-between mb-4">
        <h3 className="font-semibold">
          Manutenções <span className="text-muted text-sm font-normal">· total {fmtMoney(total)}</span>
        </h3>
        <Link href={`/cost-centers/${costCenterId}/maintenance/new`} className="btn btn-primary">
          + Nova manutenção
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted py-6 text-center">Nenhuma manutenção.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Programada</th>
              <th>Concluída</th>
              <th>Fornecedor</th>
              <th>Custo</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id}>
                <td className="font-medium">{m.title}</td>
                <td>{fmtDate(m.scheduledDate)}</td>
                <td>{fmtDate(m.completedDate)}</td>
                <td className="text-muted">{m.provider || "—"}</td>
                <td>{fmtMoney(m.cost)}</td>
                <td>
                  <span className={`badge ${m.status === "done" ? "badge-success" : m.status === "overdue" ? "badge-danger" : "badge-info"}`}>
                    {m.status}
                  </span>
                </td>
                <td className="text-right">
                  <div className="flex gap-1 justify-end">
                    <Link href={`/cost-centers/${costCenterId}/maintenance/${m.id}/edit`} className="btn btn-ghost text-xs px-2">
                      ✎
                    </Link>
                    <form action={deleteMaintenance.bind(null, m.id)}>
                      <ConfirmButton message="Excluir?" className="btn btn-ghost text-xs px-2 text-danger">
                        ✕
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function StockTab({ items, costCenterId }: { items: any[]; costCenterId: string }) {
  return (
    <div className="card">
      <div className="flex justify-between mb-4">
        <h3 className="font-semibold">Estoque</h3>
        <Link href={`/cost-centers/${costCenterId}/stock/new`} className="btn btn-primary">
          + Novo item
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted py-6 text-center">Nenhum item.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantidade</th>
              <th>Mínimo</th>
              <th>Localização</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const low = it.quantity <= it.minQuantity;
              return (
                <tr key={it.id}>
                  <td className="font-medium">{it.name}</td>
                  <td>{it.quantity} {it.unit}</td>
                  <td className="text-muted">{it.minQuantity} {it.unit}</td>
                  <td className="text-muted">{it.location || "—"}</td>
                  <td>
                    {low ? (
                      <span className="badge badge-danger">repor</span>
                    ) : (
                      <span className="badge badge-success">ok</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Link href={`/cost-centers/${costCenterId}/stock/${it.id}/edit`} className="btn btn-ghost text-xs px-2">
                        ✎
                      </Link>
                      <form action={deleteStockItem.bind(null, it.id)}>
                        <ConfirmButton message="Excluir?" className="btn btn-ghost text-xs px-2 text-danger">
                          ✕
                        </ConfirmButton>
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
  );
}

function AssetsTab({ items, costCenterId }: { items: any[]; costCenterId: string }) {
  const totalCompra = items.reduce((s, a) => s + (a.purchasePrice || 0), 0);
  const totalMercado = items.reduce((s, a) => s + (a.marketValue || 0), 0);
  const valorizacao = totalCompra > 0 ? ((totalMercado - totalCompra) / totalCompra) * 100 : 0;

  return (
    <>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Kpi label="Compra" value={fmtMoney(totalCompra)} accent="#94a3b8" />
        <Kpi label="Mercado" value={fmtMoney(totalMercado)} accent="#3b82f6" />
        <Kpi
          label="Valorização"
          value={`${valorizacao >= 0 ? "+" : ""}${valorizacao.toFixed(1)}%`}
          accent={valorizacao >= 0 ? "#22c55e" : "#ef4444"}
        />
      </div>
      <div className="card">
        <div className="flex justify-between mb-4">
          <h3 className="font-semibold">Ativos</h3>
          <Link href={`/cost-centers/${costCenterId}/assets/new`} className="btn btn-primary">
            + Novo ativo
          </Link>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-muted py-6 text-center">Nenhum ativo.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Compra</th>
                <th>Mercado</th>
                <th>Parcelas</th>
                <th>Balão</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => {
                const variation =
                  a.purchasePrice > 0
                    ? ((a.marketValue - a.purchasePrice) / a.purchasePrice) * 100
                    : 0;
                return (
                  <tr key={a.id}>
                    <td className="font-medium">{a.name}</td>
                    <td className="text-muted">{a.type}</td>
                    <td>{fmtMoney(a.purchasePrice)}</td>
                    <td>
                      {fmtMoney(a.marketValue)}{" "}
                      <span className={`text-xs ${variation >= 0 ? "text-success" : "text-danger"}`}>
                        ({variation >= 0 ? "+" : ""}{variation.toFixed(1)}%)
                      </span>
                    </td>
                    <td className="text-xs">
                      {a.installmentsTotal
                        ? `${a.installmentsPaid || 0}/${a.installmentsTotal} · ${fmtMoney(a.installmentAmount || 0)}`
                        : "—"}
                    </td>
                    <td className="text-xs">
                      {a.hasBalloon ? `${fmtMoney(a.balloonAmount || 0)} · ${fmtDate(a.balloonDate)}` : "—"}
                    </td>
                    <td className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Link href={`/cost-centers/${costCenterId}/assets/${a.id}/edit`} className="btn btn-ghost text-xs px-2">
                          ✎
                        </Link>
                        <form action={deleteAsset.bind(null, a.id)}>
                          <ConfirmButton message="Excluir ativo?" className="btn btn-ghost text-xs px-2 text-danger">
                            ✕
                          </ConfirmButton>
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
