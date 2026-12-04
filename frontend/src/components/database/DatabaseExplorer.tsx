
"use client";

import {
  Database,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useDatabaseSchema } from "@/hooks/useDatabaseSchema";
import DatabaseTable from "./DatabaseTable";

interface DatabaseExplorerProps {
  connectionId: string;
}

export default function DatabaseExplorer({
  connectionId,
}: DatabaseExplorerProps) {

  const {
    schema,
    loading,
    error,
  } = useDatabaseSchema(connectionId);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <LoaderCircle
          size={16}
          className="animate-spin"
        />
        Loading schema...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-sm text-red-400">
        <AlertCircle size={16} />
        {error}
      </div>
    );
  }

  if (!schema) return null;

  const tables = Object.entries(schema.tables);

  return (
    <div className="my-4">
      <div className="flex items-center gap-2 text-sm">
        <Database size={17} />
        PostgreSQL

        <span className="ml-auto text-xs text-slate-500">
          {tables.length} tables
        </span>
      </div>

      <div className="mt-4 space-y-1">
        {tables.map(([name, columns]) => (
          <DatabaseTable
            key={name}
            name={name}
            columns={columns}
            relationships={schema.relationships}
          />
        ))}
      </div>

      {tables.length === 0 && (
        <p className="mt-4 text-xs text-slate-500">
          No tables found.
        </p>
      )}
    </div>
  );
}
