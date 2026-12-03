
"use client";

import {
  useState,
  useSyncExternalStore,
} from "react";

import type { QueryResponse } from "@/types/api";
import type { QueryHistoryItem } from "@/types/history";


const STORAGE_KEY = "querymind-history-v1";

const MAX_HISTORY = 20;

const HISTORY_EVENT = "querymind-history-change";


// Subscribe to browser storage changes

function subscribe(callback: () => void) {

  window.addEventListener("storage", callback);

  window.addEventListener(HISTORY_EVENT, callback);

  return () => {

    window.removeEventListener("storage", callback);

    window.removeEventListener(HISTORY_EVENT, callback);

  };

}


// Read browser storage

function getSnapshot(): string {

  try {

    return localStorage.getItem(STORAGE_KEY) ?? "[]";

  } catch {

    return "[]";

  }

}


function getServerSnapshot(): string {

  return "[]";

}


// Parse and migrate existing demo history

function readHistory(value: string): QueryHistoryItem[] {

  try {

    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) return [];

    return parsed

      .filter((item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.question === "string" &&
        typeof item.createdAt === "string" &&
        item.result?.status === "success" &&
        (item.connectionId ?? "demo") === "demo" &&
        (item.result.connection_id ?? "demo") === "demo"
      )

      .map((item) => ({

        ...item,

        connectionId: "demo",

        result: {
          ...item.result,
          connection_id: "demo",
        },

      }))

      .slice(0, MAX_HISTORY);

  } catch {

    return [];

  }

}


// Save demo history only

function saveDemoHistory(
  items: QueryHistoryItem[]
) {

  try {

    const demoItems = items.filter(
      (item) =>
        item.connectionId === "demo" &&
        item.result.connection_id === "demo"
    );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        demoItems.slice(0, MAX_HISTORY)
      )
    );

    window.dispatchEvent(
      new Event(HISTORY_EVENT)
    );

  } catch {

    window.alert("Unable to save query history.");

  }

}


// Main hook

export function useQueryHistory(
  selectedDatabaseId: string
) {

  // Persistent demo history

  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const demoHistory = readHistory(snapshot);


  // Temporary custom database history

  const [sessionHistory, setSessionHistory] =
    useState<QueryHistoryItem[]>([]);


  // Derived history for selected database

  const history =
    selectedDatabaseId === "demo"

      ? demoHistory

      : sessionHistory.filter(
          (item) =>
            item.connectionId === selectedDatabaseId
        );


  // Add successful query

  function addToHistory(result: QueryResponse) {

    if (result.status !== "success") return;

    if (!result.connection_id) return;

    const item: QueryHistoryItem = {

      id: crypto.randomUUID(),

      connectionId: result.connection_id,

      question: result.question,

      createdAt: new Date().toISOString(),

      result,

    };


    // Demo database: persistent storage

    if (item.connectionId === "demo") {

      const currentHistory =
        readHistory(getSnapshot());

      saveDemoHistory([
        item,
        ...currentHistory,
      ]);

      return;

    }


    // Custom database: React memory only

    setSessionHistory((previous) => {

      const currentDatabaseHistory =
        previous.filter(
          (entry) =>
            entry.connectionId === item.connectionId
        );

      const otherDatabaseHistory =
        previous.filter(
          (entry) =>
            entry.connectionId !== item.connectionId
        );

      return [

        item,

        ...currentDatabaseHistory.slice(
          0,
          MAX_HISTORY - 1
        ),

        ...otherDatabaseHistory,

      ];

    });

  }


  // Remove individual query

  function removeFromHistory(id: string) {

    if (selectedDatabaseId === "demo") {

      const currentHistory =
        readHistory(getSnapshot());

      saveDemoHistory(
        currentHistory.filter(
          (item) => item.id !== id
        )
      );

      return;

    }

    setSessionHistory((previous) =>
      previous.filter(
        (item) =>
          item.id !== id ||
          item.connectionId !== selectedDatabaseId
      )
    );

  }


  // Clear selected database history

  function clearHistory() {

    clearDatabaseHistory(selectedDatabaseId);

  }


  // Clear history for a specific database

  function clearDatabaseHistory(
    connectionId: string
  ) {

    if (connectionId === "demo") {

      saveDemoHistory([]);

      return;

    }

    setSessionHistory((previous) =>
      previous.filter(
        (item) =>
          item.connectionId !== connectionId
      )
    );

  }


  return {

    history,

    addToHistory,

    removeFromHistory,

    clearHistory,

    clearDatabaseHistory,

  };

}
