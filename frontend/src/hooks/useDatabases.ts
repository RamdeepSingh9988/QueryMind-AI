
"use client";

import { useEffect, useState } from "react";

import {
  getDatabases,
  connectDatabase,
  removeDatabase,
} from "@/lib/api";

import type {
  DatabaseInfo,
  DatabaseConnectionRequest,
} from "@/types/database";


export function useDatabases() {

  const [databases, setDatabases] =
    useState<DatabaseInfo[]>([]);

  const [selectedDatabaseId, setSelectedDatabaseId] =
    useState<string>("demo");

  const [loading, setLoading] = useState(true);

  const [connecting, setConnecting] = useState(false);

  const [removing, setRemoving] = useState(false);

  const [error, setError] =
    useState<string | null>(null);


  // Load available databases

  useEffect(() => {

    let active = true;

    async function loadDatabases() {

      try {

        const response = await getDatabases();

        if (!active) return;

        setDatabases(response);

      } catch (error) {

        if (!active) return;

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load databases"
        );

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }

    loadDatabases();

    return () => {
      active = false;
    };

  }, []);


  // Get the selected database object

  const selectedDatabase = databases.find(
    (database) => database.id === selectedDatabaseId
  ) ?? null;


  // Switch database

  function selectDatabase(connectionId: string) {

    if (loading || connecting || removing) return;

    const exists = databases.some(
      (database) => database.id === connectionId
    );

    if (!exists) return;

    setSelectedDatabaseId(connectionId);

    setError(null);

  }


  // Connect a new database

  async function addDatabase(
    payload: DatabaseConnectionRequest
  ): Promise<boolean> {

    if (loading || connecting || removing) {
      return false;
    }

    setConnecting(true);
    setError(null);

    try {

      const database = await connectDatabase(payload);

      setDatabases((previous) => [
        ...previous,
        database,
      ]);

      setSelectedDatabaseId(database.id);

      return true;

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Unable to connect database"
      );

      return false;

    } finally {

      setConnecting(false);

    }

  }


  // Remove a database

  async function deleteDatabase(
    connectionId: string
  ): Promise<boolean> {

    if (loading || connecting || removing) {
      return false;
    }

    if (connectionId === "demo") {
      setError("Demo database cannot be removed");
      return false;
    }

    setRemoving(true);
    setError(null);

    try {

      await removeDatabase(connectionId);

      setDatabases((previous) =>
        previous.filter(
          (database) => database.id !== connectionId
        )
      );

      setSelectedDatabaseId((previous) =>
        previous === connectionId
          ? "demo"
          : previous
      );

      return true;

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Unable to remove database"
      );

      return false;

    } finally {

      setRemoving(false);

    }

  }


  function clearError() {
    setError(null);
  }


  return {
    databases,
    selectedDatabase,
    selectedDatabaseId,
    loading,
    connecting,
    removing,
    error,
    selectDatabase,
    addDatabase,
    deleteDatabase,
    clearError,
  };

}
