"use client";

import Link from "next/link";
import { fmtDateInput } from "@/lib/format";

type Initial = {
  id?: string;
  title?: string;
  description?: string | null;
  scheduledDate?: Date | string;
  completedDate?: Date | string | null;
  cost?: number;
  status?: string;
  provider?: string | null;
};

export default function MaintenanceForm({
  initial,
  costCenterId,
  action,
}: {
  initial?: Initial;
  costCenterId: string;
  action: (formData: FormData) => Promise<void> | void;
}) {
  const i = initial ?? {};
  const today = fmtDateInput(new Date());

  return (
    <form action={action} className="space-y-4">
      {i.id && <input type="hidden" name="id" value={i.id} />}
      <input type="hidden" name="costCenterId" value={costCenterId} />

      <div>
        <label>Título</label>
        <input name="title" required defaultValue={i.title || ""} placeholder="Ex: Troca de óleo motor" />
      </div>

      <div>
        <label>Descrição</label>
        <textarea name="description" rows={2} defaultValue={i.description || ""} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label>Programada para</label>
          <input
            name="scheduledDate"
            type="date"
            required
            defaultValue={fmtDateInput(i.scheduledDate) || today}
          />
        </div>
        <div>
          <label>Concluída em</label>
          <input name="completedDate" type="date" defaultValue={fmtDateInput(i.completedDate)} />
        </div>
        <div>
          <label>Status</label>
          <select name="status" defaultValue={i.status || "scheduled"}>
            <option value="scheduled">Agendada</option>
            <option value="in_progress">Em andamento</option>
            <option value="done">Concluída</option>
            <option value="overdue">Atrasada</option>
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label>Fornecedor</label>
          <input name="provider" defaultValue={i.provider || ""} placeholder="Ex: Náutica Silva" />
        </div>
        <div>
          <label>Custo (R$)</label>
          <input
            name="cost"
            type="text"
            inputMode="decimal"
            defaultValue={i.cost ? String(i.cost).replace(".", ",") : ""}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Link href={`/cost-centers/${costCenterId}?tab=maintenance`} className="btn">Cancelar</Link>
        <button type="submit" className="btn btn-primary">{i.id ? "Salvar" : "Criar"}</button>
      </div>
    </form>
  );
}
