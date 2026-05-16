"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { BRL } from "@/lib/format";

export type ParetoDatum = {
  name: string;
  value: number;
  cumulativePct: number;
  color: string;
};

export default function ParetoChart({ data }: { data: ParetoDatum[] }) {
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted text-sm">
        Sem despesas no período.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 30 }}>
          <CartesianGrid stroke="#243047" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#94a3b8"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            angle={-25}
            textAnchor="end"
            height={60}
            interval={0}
          />
          <YAxis
            yAxisId="left"
            stroke="#94a3b8"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickFormatter={(v) => BRL.format(v).replace("R$", "")}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#94a3b8"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 100]}
          />
          <Tooltip
            contentStyle={{ background: "#121826", border: "1px solid #243047", borderRadius: 8 }}
            labelStyle={{ color: "#e2e8f0", fontWeight: 600 }}
            formatter={(value: any, name: string) =>
              name === "Acumulado"
                ? [`${Number(value).toFixed(1)}%`, name]
                : [BRL.format(Number(value)), name]
            }
          />
          <Bar yAxisId="left" dataKey="value" name="Despesa" radius={[6, 6, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Bar>
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="cumulativePct"
            name="Acumulado"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 4, fill: "#f59e0b" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
