import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmtDate, daysUntil } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import { deleteDocument } from "@/lib/actions/documents";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const documents = await prisma.document.findMany({
    include: { costCenter: true },
    orderBy: [{ expiresAt: "asc" }, { name: "asc" }],
  });

  const overdue = documents.filter((d) => {
    const days = daysUntil(d.expiresAt);
    return days !== null && days < 0;
  }).length;
  const soon = documents.filter((d) => {
    const days = daysUntil(d.expiresAt);
    return days !== null && days >= 0 && days <= (d.reminderDays || 30);
  }).length;

  return (
    <>
      <PageHeader
        title="Documentos"
        subtitle="Seguros, vistorias, contratos. Receba alertas quando o vencimento se aproximar."
        actions={
          <Link href="/documents/new" className="btn btn-primary">
            + Novo documento
          </Link>
        }
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card">
          <div className="text-xs text-muted uppercase">Total</div>
          <div className="text-lg font-bold">{documents.length}</div>
        </div>
        <div className="card">
          <div className="text-xs text-muted uppercase">A vencer</div>
          <div className="text-lg font-bold text-warning">{soon}</div>
        </div>
        <div className="card">
          <div className="text-xs text-muted uppercase">Vencidos</div>
          <div className="text-lg font-bold text-danger">{overdue}</div>
        </div>
      </div>

      <div className="card">
        {documents.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-4xl mb-3">📄</div>
            <p className="text-sm text-muted mb-4">Nenhum documento cadastrado.</p>
            <Link href="/documents/new" className="btn btn-primary inline-flex">Criar primeiro</Link>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Documento</th>
                <th>Categoria</th>
                <th>Centro</th>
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
                    <td>
                      {d.costCenter ? (
                        <Link href={`/cost-centers/${d.costCenterId}`} className="inline-flex items-center gap-1.5 text-xs hover:text-accent2">
                          <span className="w-2 h-2 rounded-full" style={{ background: d.costCenter.color }} />
                          {d.costCenter.name}
                        </Link>
                      ) : (
                        <span className="text-muted text-xs">geral</span>
                      )}
                    </td>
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
                        <a
                          href={d.fileUrl}
                          target="_blank"
                          rel="noopener"
                          className="text-accent2 hover:underline text-xs"
                        >
                          ↓ baixar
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
    </>
  );
}
