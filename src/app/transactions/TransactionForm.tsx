"use client";

import Link from "next/link";
import { fmtDateInput } from "@/lib/format";

type CostCenter = { id: string; name: string; type: string };

type Initial = {
  id?: string;
  costCenterId?: string;
  kind?: string;
  description?: string;
  category?: string | null;
  amount?: number;
  dueDate?: Date | string;
  paidDate?: Date | string | null;
  status?: string;
  recurring?: boolean;
  notes?: string | null;
};

export default function TransactionForm({
  initial,
  costCenters,
  action,
  defaultCostCenterId,
}: {
  initial?: Initial;
  costCenters: CostCenter[];
  action: (formData: FormData) => Promise<void> | void;
  defaultCostCenterId?: string;
}) {
  const i = initial ?? {};
  const today = fmtDateInput(new Date());

  return (
    <form action={action} className="space-y-4">
      {i.id && <input type="hidden" name="id" value={i.id} />}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label>Tipo</label>
          <select name="kind" defaultValue={i.kind || "expense"} required>
            <option value="expense">💸 Despesa</option>
            <option value="revenue">💰 Receita</option>
          </select>
        </div>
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
      </div>

      <div>
        <label>Descrição</label>
        <input
          name="description"
          required
          defaultValue={i.description || ""}
          placeholder="Ex: Combustível barco, Aluguel Apt 302..."
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label>Categoria</label>
          <input name="category" defaultValue={i.category || ""} placeholder="Combustível, IPTU..." />
        </div>
        <div>
          <label>Valor (R$)</label>
          <input
            name="amount"
            required
            type="text"
            inputMode="decimal"
            defaultValue={i.amount ? String(i.amount).replace(".", ",") : ""}
            placeholder="0,00"
          />
        </div>
        <div>
          <label>Vencimento</label>
          <input
            name="dueDate"
            type="date"
            required
            defaultValue={fmtDateInput(i.dueDate) || today}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label>Status</label>
          <select name="status" defaultValue={i.status || "pending"}>
            <option value="pending">Pendente</option>
            <option value="paid">Pago</option>
          </select>
        </div>
        <div>
          <label>Data do pagamento</label>
          <input name="paidDate" type="date" defaultValue={fmtDateInput(i.paidDate)} />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 normal-case tracking-normal">
          <input type="checkbox" name="recurring" defaultChecked={i.recurring} className="w-4 h-4" />
          <span className="text-sm">Lançamento recorrente</span>
        </label>
      </div>

      <div>
        <label>Observações</label>
        <textarea name="notes" rows={2} defaultValue={i.notes || ""} />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Link href="/transactions" className="btn">Cancelar</Link>
        <button type="submit" className="btn btn-primary">
          {i.id ? "Salvar alterações" : "Criar lançamento"}
        </button>
      </div>
    </form>
  );
}
