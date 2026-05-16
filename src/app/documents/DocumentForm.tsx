"use client";

import Link from "next/link";
import { fmtDateInput } from "@/lib/format";

type Initial = {
  id?: string;
  costCenterId?: string | null;
  name?: string;
  category?: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
  issueDate?: Date | string | null;
  expiresAt?: Date | string | null;
  reminderDays?: number;
  notifyEmail?: string | null;
  notes?: string | null;
};

export default function DocumentForm({
  initial,
  costCenters,
  action,
  defaultCostCenterId,
}: {
  initial?: Initial;
  costCenters: { id: string; name: string }[];
  action: (formData: FormData) => Promise<void> | void;
  defaultCostCenterId?: string;
}) {
  const i = initial ?? {};

  return (
    <form action={action} className="space-y-4" encType="multipart/form-data">
      {i.id && <input type="hidden" name="id" value={i.id} />}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label>Nome</label>
          <input name="name" required defaultValue={i.name || ""} placeholder="Ex: Seguro do barco 2026" />
        </div>
        <div>
          <label>Centro de custo</label>
          <select name="costCenterId" defaultValue={i.costCenterId || defaultCostCenterId || ""}>
            <option value="">Sem centro (geral)</option>
            {costCenters.map((cc) => (
              <option key={cc.id} value={cc.id}>{cc.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label>Categoria</label>
          <select name="category" defaultValue={i.category || ""}>
            <option value="">—</option>
            <option value="seguro">Seguro</option>
            <option value="vistoria">Vistoria</option>
            <option value="contrato">Contrato</option>
            <option value="licenca">Licença</option>
            <option value="imposto">Imposto</option>
            <option value="outro">Outro</option>
          </select>
        </div>
        <div>
          <label>Arquivo {i.fileName && <span className="text-muted normal-case">(atual: {i.fileName})</span>}</label>
          <input name="file" type="file" />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label>Data emissão</label>
          <input name="issueDate" type="date" defaultValue={fmtDateInput(i.issueDate)} />
        </div>
        <div>
          <label>Vencimento</label>
          <input name="expiresAt" type="date" defaultValue={fmtDateInput(i.expiresAt)} />
        </div>
        <div>
          <label>Alerta (dias antes)</label>
          <input name="reminderDays" type="number" min="0" max="365" defaultValue={i.reminderDays ?? 30} />
        </div>
      </div>

      <div>
        <label>E-mail para alerta</label>
        <input
          name="notifyEmail"
          type="email"
          defaultValue={i.notifyEmail || ""}
          placeholder="seu@email.com"
        />
      </div>

      <div>
        <label>Observações</label>
        <textarea name="notes" rows={2} defaultValue={i.notes || ""} />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Link href="/documents" className="btn">Cancelar</Link>
        <button type="submit" className="btn btn-primary">
          {i.id ? "Salvar" : "Criar documento"}
        </button>
      </div>
    </form>
  );
}
