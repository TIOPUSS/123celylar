import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import { deleteTask, moveTask } from "@/lib/actions/tasks";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: { cc?: string };
}) {
  const where: any = {};
  if (searchParams.cc) where.costCenterId = searchParams.cc;

  const [tasks, costCenters] = await Promise.all([
    prisma.task.findMany({ where, include: { costCenter: true } }),
    prisma.costCenter.findMany({ where: { hasTasks: true }, orderBy: { name: "asc" } }),
  ]);

  const cols = [
    { key: "todo", label: "📋 A fazer", color: "#94a3b8" },
    { key: "doing", label: "🔄 Em andamento", color: "#3b82f6" },
    { key: "done", label: "✅ Concluído", color: "#22c55e" },
  ];

  return (
    <>
      <PageHeader
        title="Tarefas"
        subtitle="Quadro estilo Trello — organize checklists por centro de custo"
        actions={
          <Link href="/tasks/new" className="btn btn-primary">
            + Nova tarefa
          </Link>
        }
      />

      <div className="card mb-4">
        <form className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <label>Filtrar por centro</label>
            <select name="cc" defaultValue={searchParams.cc || ""}>
              <option value="">Todos</option>
              {costCenters.map((cc) => (
                <option key={cc.id} value={cc.id}>{cc.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Filtrar</button>
          {searchParams.cc && <Link href="/tasks" className="btn">Limpar</Link>}
        </form>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {cols.map((col) => {
          const items = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="card min-h-[400px]">
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-border">
                <h3 className="font-semibold text-sm" style={{ color: col.color }}>{col.label}</h3>
                <span className="badge badge-muted">{items.length}</span>
              </div>
              {items.length === 0 ? (
                <p className="text-xs text-muted text-center py-8">Vazio</p>
              ) : (
                <div className="space-y-2">
                  {items.map((t) => (
                    <div key={t.id} className="bg-panel2 rounded-lg p-3 border border-border">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <div className="font-medium text-sm flex-1">{t.title}</div>
                        <span className={`badge ${t.priority === "high" ? "badge-danger" : t.priority === "low" ? "badge-muted" : "badge-info"}`}>
                          {t.priority}
                        </span>
                      </div>
                      {t.description && <p className="text-xs text-muted line-clamp-2 mb-2">{t.description}</p>}
                      <div className="flex items-center gap-2 text-xs text-muted mb-2">
                        <span className="w-2 h-2 rounded-full" style={{ background: t.costCenter.color }} />
                        {t.costCenter.name}
                        {t.module !== "geral" && <span>· {t.module}</span>}
                        {t.dueDate && <span>· 📅 {fmtDate(t.dueDate)}</span>}
                      </div>
                      <div className="flex gap-1">
                        {col.key !== "todo" && (
                          <form action={moveTask.bind(null, t.id, col.key === "doing" ? "todo" : "doing")}>
                            <button className="btn btn-ghost text-xs px-2">←</button>
                          </form>
                        )}
                        {col.key !== "done" && (
                          <form action={moveTask.bind(null, t.id, col.key === "todo" ? "doing" : "done")}>
                            <button className="btn btn-ghost text-xs px-2">→</button>
                          </form>
                        )}
                        <div className="flex-1" />
                        <Link href={`/tasks/${t.id}/edit`} className="btn btn-ghost text-xs px-2">✎</Link>
                        <form action={deleteTask.bind(null, t.id)}>
                          <ConfirmButton message="Excluir tarefa?" className="btn btn-ghost text-xs px-2 text-danger">
                            ✕
                          </ConfirmButton>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
