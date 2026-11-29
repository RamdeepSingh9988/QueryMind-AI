
"use client";

import { useEffect, useState } from "react";
import { getDatabaseSchema } from "@/lib/api";
import type { DatabaseSchema } from "@/types/database";

export function useDatabaseSchema() {
  const [schema, setSchema] =
    useState<DatabaseSchema | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSchema() {
      try {
        const response = await getDatabaseSchema();

        if (active) {
          setSchema(response);
        }
      } catch {
        if (active) {
          setError("Unable to load database schema");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSchema();

    return () => {
      active = false;
    };
  }, []);

  return {
    schema,
    loading,
    error,
  };
}
