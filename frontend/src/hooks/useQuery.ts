
"use client";

import { useState } from "react";

import { submitQuery } from "@/lib/api";

import type { QueryResponse } from "@/types/api";

interface UseQueryOptions {
  onSuccess?: (result: QueryResponse) => void;
}

export function useQuery(
  options: UseQueryOptions = {}
) {

  const [result, setResult] =
    useState<QueryResponse | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  async function runQuery(
  question: string,
  connectionId: string
) {

    const cleanQuestion = question.trim();

    if (cleanQuestion.length < 3 || loading) {
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {

      const response = await submitQuery(
        cleanQuestion,
        connectionId
      );

      setResult(response);

      if (response.status === "success") {
        options.onSuccess?.(response);
      }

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

  function restoreResult(
    savedResult: QueryResponse
  ) {

    if (loading) return;

    setError(null);
    setResult(savedResult);
  }

  function resetQuery() {

    if (loading) return;

    setResult(null);
    setError(null);
  }

  return {
    result,
    loading,
    error,
    runQuery,
    restoreResult,
    resetQuery,
  };
}
