"use client";

import Link from "next/link";

const PRESET_COLORS = [
  "#3b82f6", "#22c55e", "#ef4444", "#f59e0b", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#64748b",
];

type Initial = {
  id?: string;
  name?: string;
  description?: string | null;
  color?: string;
  type?: string;
  hasMaintenance?: boolean;
  hasStock?: boolean;
  hasAssets?: boolean;
  hasTasks?: boolean;
};

export default function CostCenterForm({
  initial,
  action,
}: {
  initial?: Initial;
  action: (formData: FormData) => Promise<void> | void;
}) {
  const i = initial ?? {};

  return (
    <form action={action} className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label>Nome</label>
          <input name="name" required defaultValue={i.name || ""} placeholder="Ex: Barco, FL, Black..." />
        </div>
        <div>
          <label>Tipo</label>
          <select name="type" defaultValue={i.type || "misto"}>
            <option value="misto">Misto (receita + despesa)</option>
            <option value="despesa">Só despesa</option>
            <option value="receita">Só receita</option>
          </select>
        </div>
      </div>

      <div>
        <label>Descrição</label>
        <textarea
          name="description"
          rows={2}
          defaultValue={i.description || ""}
          placeholder="Detalhes sobre este centro de custo"
        />
      </div>

      <div>
        <label>Cor</label>
        <div className="flex flex-wrap gap-2 items-center">
          {PRESET_COLORS.map((c) => (
            <label key={c} className="cursor-pointer">
              <input
                type="radio"
                name="color"
                value={c}
                defaultChecked={(i.color || "#3b82f6") === c}
                className="sr-only peer"
              />
              <span
                className="block w-7 h-7 rounded-full border-2 border-transparent peer-checked:border-white"
                style={{ background: c }}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <label className="mb-3">Módulos opcionais</label>
        <div className="grid sm:grid-cols-2 gap-3">
          <ModuleToggle name="hasTasks" label="✅ Tarefas (Trello)" defaultChecked={i.hasTasks ?? true} />
          <ModuleToggle name="hasMaintenance" label="🔧 Manutenção" defaultChecked={i.hasMaintenance ?? false} />
          <ModuleToggle name="hasStock" label="📦 Estoque" defaultChecked={i.hasStock ?? false} />
          <ModuleToggle name="hasAssets" label="🏠 Controle de Ativos" defaultChecked={i.hasAssets ?? false} />
        </div>
        <p className="text-xs text-muted mt-2">
          Ative só o que faz sentido. Ex: Barco precisa de manutenção e estoque; FL precisa de ativos.
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Link
          href={i.id ? `/cost-centers/${i.id}` : "/cost-centers"}
          className="btn"
        >
          Cancelar
        </Link>
        <button type="submit" className="btn btn-primary">
          {i.id ? "Salvar alterações" : "Criar centro de custo"}
        </button>
      </div>
    </form>
  );
}

function ModuleToggle({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-panel2 cursor-pointer normal-case tracking-normal">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="w-4 h-4" />
      <span className="text-sm text-slate-200">{label}</span>
    </label>
  );
}
