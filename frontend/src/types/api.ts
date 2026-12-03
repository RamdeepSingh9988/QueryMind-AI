
export type QueryStatus =
  | "success"
  | "needs_clarification"
  | "cannot_answer"
  | "rejected"
  | "error";

export type ChartType =
  | "bar"
  | "line"
  | "pie"
  | "table"
  | "none";

export interface QueryRequest {
  question: string;
    connection_id: string;
}

export interface Interpretation {
  summary: string;
  insights: string[];
  chart_type: ChartType;
}

export interface QueryResponse {
  status: QueryStatus;
  question: string;
  message: string | null;
  connection_id: string;

  sql: string | null;
  original_sql: string | null;

  data: Record<string, unknown>[];
  row_count: number;
  truncated: boolean;

  retry_count: number;
  self_corrected: boolean;

  interpretation: Interpretation | null;
  interpretation_status: "success" | "error" | null;

  error_code: string | null;
  error_type: string | null;
  retryable: boolean;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}
