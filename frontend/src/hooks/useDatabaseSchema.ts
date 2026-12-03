
"use client";

import { useEffect, useState } from "react";

import { getDatabaseSchema } from "@/lib/api";

import type { DatabaseSchema } from "@/types/database";


interface SchemaState {
  connectionId: string;
  schema: DatabaseSchema | null;
  error: string | null;
}


export function useDatabaseSchema(
  connectionId: string = "demo"
) {

  const [state, setState] =
    useState<SchemaState | null>(null);


  useEffect(() => {

    let active = true;

    async function loadSchema() {

      try {

        const response =
          await getDatabaseSchema(connectionId);

        if (!active) return;

        setState({
          connectionId,
          schema: response,
          error: null,
        });

      } catch (error) {

        if (!active) return;

        setState({
          connectionId,
          schema: null,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load database schema",
        });

      }

    }

    loadSchema();

    return () => {
      active = false;
    };

  }, [connectionId]);


  const isCurrent =
    state?.connectionId === connectionId;


  return {
    schema: isCurrent ? state.schema : null,
    error: isCurrent ? state.error : null,
    loading: !isCurrent,
  };

}
