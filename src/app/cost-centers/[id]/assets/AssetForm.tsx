"use client";

import Link from "next/link";
import { fmtDateInput } from "@/lib/format";

type Initial = {
  id?: string;
  name?: string;
  type?: string;
  purchasePrice?: number;
  marketValue?: number;
  purchaseDate?: Date | string | null;
  installmentAmount?: number | null;
  installmentsTotal?: number | null;
  installmentsPaid?: number | null;
  hasBalloon?: boolean;
  balloonAmount?: number | null;
  balloonDate?: Date | string | null;
  notes?: string | null;
};

function moneyDefault(v?: number | null) {
  if (v == null || v === 0) return "";
  return String(v).replace(".", ",");
}

export default function AssetForm({
  initial,
  costCenterId,
  action,
}: {
  initial?: Initial;
  costCenterId: string;
  action: (formData: FormData) => Promise<void> | void;
}) {
  const i = initial ?? {};

  return (
    <form action={action} className="space-y-4">
      {i.id && <input type="hidden" name="id" value={i.id} />}
      <input type="hidden" name="costCenterId" value={costCenterId} />

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label>Nome</label>
          <input name="name" required defaultValue={i.name || ""} placeholder="Ex: Apt 302 Edif. Vista Mar" />
        </div>
        <div>
          <label>Tipo</label>
          <select name="type" defaultValue={i.type || "imovel"}>
            <option value="imovel">Imóvel</option>
            <option value="veiculo">Veículo</option>
            <option value="outro">Outro</option>
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label>Valor de compra (R$)</label>
          <input name="purchasePrice" type="text" inputMode="decimal" defaultValue={moneyDefault(i.purchasePrice)} />
        </div>
        <div>
          <label>Valor de mercado (R$)</label>
          <input name="marketValue" type="text" inputMode="decimal" defaultValue={moneyDefault(i.marketValue)} />
        </div>
        <div>
          <label>Data da compra</label>
          <input name="purchaseDate" type="date" defaultValue={fmtDateInput(i.purchaseDate)} />
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="font-semibold text-sm mb-3">Financiamento</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label>Valor da parcela (R$)</label>
            <input name="installmentAmount" type="text" inputMode="decimal" defaultValue={moneyDefault(i.installmentAmount)} />
          </div>
          <div>
            <label>Parcelas totais</label>
            <input name="installmentsTotal" type="number" min="0" defaultValue={i.installmentsTotal ?? ""} />
          </div>
          <div>
            <label>Parcelas pagas</label>
            <input name="installmentsPaid" type="number" min="0" defaultValue={i.installmentsPaid ?? ""} />
          </div>
        </div>

        <div className="mt-3">
          <label className="flex items-center gap-2 normal-case tracking-normal">
            <input type="checkbox" name="hasBalloon" defaultChecked={i.hasBalloon} className="w-4 h-4" />
            <span className="text-sm">Possui balão</span>
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-3">
          <div>
            <label>Valor do balão (R$)</label>
            <input name="balloonAmount" type="text" inputMode="decimal" defaultValue={moneyDefault(i.balloonAmount)} />
          </div>
          <div>
            <label>Data do balão</label>
            <input name="balloonDate" type="date" defaultValue={fmtDateInput(i.balloonDate)} />
          </div>
        </div>
      </div>

      <div>
        <label>Observações</label>
        <textarea name="notes" rows={2} defaultValue={i.notes || ""} />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Link href={`/cost-centers/${costCenterId}?tab=assets`} className="btn">Cancelar</Link>
        <button type="submit" className="btn btn-primary">{i.id ? "Salvar" : "Criar ativo"}</button>
      </div>
    </form>
  );
}
