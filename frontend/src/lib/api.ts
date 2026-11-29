
import type {
  QueryRequest,
  QueryResponse,
  HealthResponse,
} from "@/types/api";

import type { DatabaseSchema } from "@/types/database";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    options
  );

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

export function checkHealth() {
  return apiRequest<HealthResponse>("/health");
}

export function submitQuery(question: string) {
  const payload: QueryRequest = {
    question,
  };

  return apiRequest<QueryResponse>("/query", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function getDatabaseSchema() {
  return apiRequest<DatabaseSchema>("/schema");
}