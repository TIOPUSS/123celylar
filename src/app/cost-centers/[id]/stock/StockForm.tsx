"use client";

import Link from "next/link";

type Initial = {
  id?: string;
  name?: string;
  quantity?: number;
  unit?: string;
  minQuantity?: number;
  location?: string | null;
  notes?: string | null;
};

export default function StockForm({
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

      <div>
        <label>Nome do item</label>
        <input name="name" required defaultValue={i.name || ""} placeholder="Ex: Óleo motor 2T" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label>Quantidade</label>
          <input
            name="quantity"
            type="text"
            inputMode="decimal"
            required
            defaultValue={i.quantity != null ? String(i.quantity).replace(".", ",") : "0"}
          />
        </div>
        <div>
          <label>Unidade</label>
          <input name="unit" defaultValue={i.unit || "un"} placeholder="un, kg, L..." />
        </div>
        <div>
          <label>Quantidade mínima</label>
          <input
            name="minQuantity"
            type="text"
            inputMode="decimal"
            defaultValue={i.minQuantity != null ? String(i.minQuantity).replace(".", ",") : "0"}
          />
        </div>
      </div>

      <div>
        <label>Localização</label>
        <input name="location" defaultValue={i.location || ""} placeholder="Ex: Compartimento de bombordo" />
      </div>

      <div>
        <label>Observações</label>
        <textarea name="notes" rows={2} defaultValue={i.notes || ""} />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Link href={`/cost-centers/${costCenterId}?tab=stock`} className="btn">Cancelar</Link>
        <button type="submit" className="btn btn-primary">{i.id ? "Salvar" : "Criar"}</button>
      </div>
    </form>
  );
}
