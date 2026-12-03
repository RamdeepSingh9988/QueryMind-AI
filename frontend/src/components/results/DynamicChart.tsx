
"use client";

import { ChartColumn } from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import type { ChartType } from "@/types/api";

import { buildChartConfig } from "@/lib/chartEngine";
import { formatColumnName } from "@/lib/formatters";

interface DynamicChartProps {
  data: Record<string, unknown>[];
  chartType: ChartType;
  truncated?: boolean;
}

const COLORS = [
  "#818cf8",
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#f472b6",
  "#a78bfa",
  "#fb923c",
  "#2dd4bf",
];

const tooltipStyle = {
  backgroundColor: "#0f172a",
  border: "1px solid #334155",
  borderRadius: "8px",
  color: "#e2e8f0",
};

export default function DynamicChart({
  data,
  chartType,
  truncated = false,
}: DynamicChartProps) {

  const config = buildChartConfig(
    data,
    chartType
  );

  if (!config) {
    return null;
  }

  const metricName = formatColumnName(
    config.yKey
  );

  function renderChart() {
    switch (config!.type) {
      case "bar":
        return (
          <BarChart data={config!.data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1e293b"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              stroke="#94a3b8"
              fontSize={12}
            />

            <YAxis
              stroke="#94a3b8"
              fontSize={12}
            />

            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: "#1e293b" }}
            />

            <Bar
              dataKey="value"
              name={metricName}
              fill="#818cf8"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        );

      case "line":
        return (
          <LineChart data={config!.data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1e293b"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              stroke="#94a3b8"
              fontSize={12}
            />

            <YAxis
              stroke="#94a3b8"
              fontSize={12}
            />

            <Tooltip
              contentStyle={tooltipStyle}
            />

            <Line
              type="linear"
              dataKey="value"
              name={metricName}
              stroke="#818cf8"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        );

      case "pie":
        return (
          <PieChart>
            <Pie
              data={config!.data}
              dataKey="value"
              nameKey="label"
              innerRadius={65}
              outerRadius={100}
              paddingAngle={3}
            >
              {config!.data.map((item, index) => (
                <Cell
                  key={item.label}
                  fill={
                    COLORS[index % COLORS.length]
                  }
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={tooltipStyle}
            />

            <Legend />
          </PieChart>
        );
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-2">
          <ChartColumn
            size={20}
            className="text-indigo-400"
          />

          <h2 className="font-semibold">
            Data visualization
          </h2>
        </div>

        <span className="rounded-md bg-slate-800 px-2 py-1 text-xs capitalize text-slate-400">
          {config.type} chart
        </span>

      </div>

      <p className="mt-3 text-sm text-slate-400">
        {metricName} by{" "}
        {formatColumnName(config.xKey)}
      </p>

      <div className="mt-6 h-[320px] w-full min-w-0">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          {renderChart()}
        </ResponsiveContainer>
      </div>

      {truncated && (
        <p className="mt-4 text-xs text-amber-400">
          This visualization represents only
          the returned rows, not necessarily
          the complete dataset.
        </p>
      )}

    </section>
  );
}
