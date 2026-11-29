
"use client";

import { useState } from "react";
import { submitQuery } from "@/lib/api";
import type { QueryResponse } from "@/types/api";

export function useQuery() {
  const [result, setResult] =
    useState<QueryResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  async function runQuery(question: string) {
    const cleanQuestion = question.trim();

    if (cleanQuestion.length < 3 || loading) {
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await submitQuery(
        cleanQuestion
      );

      setResult(response);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to process your question"
      );
    } finally {
      setLoading(false);
    }
  }

  return {
    result,
    loading,
    error,
    runQuery,
  };
}
