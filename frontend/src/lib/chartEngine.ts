
import type { ChartType } from "@/types/api";
import type { ChartConfig } from "@/types/chart";

export function toNumericValue(
  value: unknown
): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value)
      ? value
      : null;
  }

  if (typeof value === "string") {
    const cleaned = value.trim();

    if (!/^[+-]?\d+(\.\d+)?$/.test(cleaned)) {
      return null;
    }

    const parsed = Number(cleaned);

    return Number.isFinite(parsed)
      ? parsed
      : null;
  }

  return null;
}

export function buildChartConfig(
  data: Record<string, unknown>[],
  recommendedType: ChartType
): ChartConfig | null {

  if (
    data.length < 2 ||
    recommendedType === "none" ||
    recommendedType === "table"
  ) {
    return null;
  }

  const columns = Object.keys(data[0]);

  const numericColumns = columns.filter(
    (column) =>
      data.every(
        (row) =>
          toNumericValue(row[column]) !== null
      )
  );

  const labelColumns = columns.filter(
    (column) =>
      data.every(
        (row) =>
          typeof row[column] === "string"
      ) &&
      !numericColumns.includes(column)
  );

  if (
    numericColumns.length !== 1 ||
    labelColumns.length !== 1
  ) {
    return null;
  }

  const xKey = labelColumns[0];
  const yKey = numericColumns[0];

  // Avoid guessing whether an ID is a metric.
  if (/(^id$|_id$)/i.test(yKey)) {
    return null;
  }

  const chartData = data.map((row) => ({
    label: String(row[xKey]),
    value: toNumericValue(row[yKey])!,
  }));

  const uniqueLabels = new Set(
    chartData.map((item) => item.label)
  );

  if (uniqueLabels.size !== chartData.length) {
    return null;
  }

  let type = recommendedType;

  if (type === "pie") {
    const hasNegativeValues = chartData.some(
      (item) => item.value < 0
    );

    const total = chartData.reduce(
      (sum, item) => sum + item.value,
      0
    );

    if (
      hasNegativeValues ||
      total <= 0 ||
      !Number.isFinite(total) ||
      chartData.length > 8
    ) {
      type = "bar";
    }
  }

  if (type === "line") {
    const isTimeSeries = chartData.every(
      (item) =>
        /^\d{4}-\d{2}(-\d{2})?$/.test(item.label)
    );

    if (!isTimeSeries) {
      type = "bar";
    } else {
      chartData.sort((a, b) =>
        a.label.localeCompare(b.label)
      );
    }
  }

  return {
    type,
    xKey,
    yKey,
    data: chartData,
  };
}
