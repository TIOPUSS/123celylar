"use client";

import Link from "next/link";
import { fmtDateInput } from "@/lib/format";

type CostCenter = {
  id: string;
  name: string;
  hasMaintenance: boolean;
  hasStock: boolean;
};

type Initial = {
  id?: string;
  costCenterId?: string;
  title?: string;
  description?: string | null;
  status?: string;
  priority?: string;
  module?: string;
  dueDate?: Date | string | null;
};

export default function TaskForm({
  initial,
  costCenters,
  action,
  defaultCostCenterId,
  cancelHref = "/tasks",
}: {
  initial?: Initial;
  costCenters: CostCenter[];
  action: (formData: FormData) => Promise<void> | void;
  defaultCostCenterId?: string;
  cancelHref?: string;
}) {
  const i = initial ?? {};

  return (
    <form action={action} className="space-y-4">
      {i.id && <input type="hidden" name="id" value={i.id} />}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label>Centro de custo</label>
          <select
            name="costCenterId"
            required
            defaultValue={i.costCenterId || defaultCostCenterId || ""}
          >
            <option value="">Selecione...</option>
            {costCenters.map((cc) => (
              <option key={cc.id} value={cc.id}>{cc.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Módulo</label>
          <select name="module" defaultValue={i.module || "geral"}>
            <option value="geral">Geral</option>
            <option value="manutencao">Manutenção</option>
            <option value="estoque">Estoque</option>
            <option value="documento">Documento</option>
          </select>
        </div>
      </div>

      <div>
        <label>Título</label>
        <input name="title" required defaultValue={i.title || ""} placeholder="O que precisa ser feito?" />
      </div>

      <div>
        <label>Descrição</label>
        <textarea name="description" rows={3} defaultValue={i.description || ""} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label>Status</label>
          <select name="status" defaultValue={i.status || "todo"}>
            <option value="todo">A fazer</option>
            <option value="doing">Em andamento</option>
            <option value="done">Concluído</option>
          </select>
        </div>
        <div>
          <label>Prioridade</label>
          <select name="priority" defaultValue={i.priority || "normal"}>
            <option value="low">Baixa</option>
            <option value="normal">Normal</option>
            <option value="high">Alta</option>
          </select>
        </div>
        <div>
          <label>Prazo</label>
          <input name="dueDate" type="date" defaultValue={fmtDateInput(i.dueDate)} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Link href={cancelHref} className="btn">Cancelar</Link>
        <button type="submit" className="btn btn-primary">{i.id ? "Salvar" : "Criar tarefa"}</button>
      </div>
    </form>
  );
}
