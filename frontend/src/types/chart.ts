export type SupportedChartType =
  | "bar"
  | "line"
  | "pie";

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface ChartConfig {
  type: SupportedChartType;
  xKey: string;
  yKey: string;
  data: ChartDataPoint[];
}