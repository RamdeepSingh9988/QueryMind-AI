import type { QueryResponse } from "@/types/api";

export interface QueryHistoryItem {
  id: string;
  connectionId: string;
  question: string;
  createdAt: string;
  result: QueryResponse;
}