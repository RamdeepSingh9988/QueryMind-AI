
import type {
  QueryRequest,
  QueryResponse,
  HealthResponse,
} from "@/types/api";

import type {
  DatabaseSchema,
  DatabaseInfo,
  DatabaseConnectionRequest,
} from "@/types/database";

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

    const error = await response
      .json()
      .catch(() => null);

    throw new Error(
      typeof error?.detail === "string"
        ? error.detail
        : `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}


// Health check

export function checkHealth() {

  return apiRequest<HealthResponse>("/health");

}


// List registered databases

export function getDatabases() {

  return apiRequest<DatabaseInfo[]>("/databases");

}


// Register a new database

export function connectDatabase(
  payload: DatabaseConnectionRequest
) {

  return apiRequest<DatabaseInfo>("/databases", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

}


// Remove a database

export function removeDatabase(
  connectionId: string
) {

  return apiRequest<void>(
    `/databases/${encodeURIComponent(connectionId)}`,
    {
      method: "DELETE",
    }
  );

}


// Discover selected database schema

export function getDatabaseSchema(
  connectionId: string = "demo"
) {

  return apiRequest<DatabaseSchema>(
    `/schema?connection_id=${encodeURIComponent(connectionId)}`
  );

}


// Submit an AI query

export function submitQuery(
  question: string,
  connectionId: string = "demo"
) {

  const payload: QueryRequest = {
    question,
    connection_id: connectionId,
  };

  return apiRequest<QueryResponse>("/query", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

}
