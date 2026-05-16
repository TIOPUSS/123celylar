"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { BRL } from "@/lib/format";

export default function TrendChart({
  data,
}: {
  data: { label: string; despesa: number; receita: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradDespesa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradReceita" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#243047" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" stroke="#94a3b8" tick={{ fontSize: 11, fill: "#94a3b8" }} />
          <YAxis
            stroke="#94a3b8"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickFormatter={(v) => BRL.format(v).replace("R$", "")}
          />
          <Tooltip
            contentStyle={{ background: "#121826", border: "1px solid #243047", borderRadius: 8 }}
            formatter={(v: any, name: string) => [BRL.format(Number(v)), name]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
          <Area
            type="monotone"
            dataKey="receita"
            stroke="#22c55e"
            strokeWidth={2}
            fill="url(#gradReceita)"
            name="Receita"
          />
          <Area
            type="monotone"
            dataKey="despesa"
            stroke="#ef4444"
            strokeWidth={2}
            fill="url(#gradDespesa)"
            name="Despesa"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
