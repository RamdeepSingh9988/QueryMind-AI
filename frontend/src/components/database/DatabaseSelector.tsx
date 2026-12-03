
"use client";

import {
  Database,
  Plus,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import type { DatabaseInfo } from "@/types/database";


export interface DatabaseSelectorProps {
  databases: DatabaseInfo[];
  selectedDatabaseId: string;
  loading: boolean;
  connecting: boolean;
  removing: boolean;
  disabled?: boolean;
  error: string | null;
  onSelect: (id: string) => void;
  onConnect: () => void;
  onRemove: (id: string) => void;
}


export default function DatabaseSelector({
  databases,
  selectedDatabaseId,
  loading,
  connecting,
  removing,
  disabled = false,
  error,
  onSelect,
  onConnect,
  onRemove,
}: DatabaseSelectorProps) {

  const busy =
    loading || connecting || removing || disabled;


  function handleRemove() {

    if (selectedDatabaseId === "demo") return;

    const confirmed = window.confirm(
      "Disconnect the selected database?"
    );

    if (confirmed) {
      onRemove(selectedDatabaseId);
    }

  }


  return (

    <div className="space-y-3">

      <h3 className="text-xs font-semibold
        uppercase tracking-wider text-slate-500">
        Database connection
      </h3>

      <div className="flex items-center gap-2
        rounded-lg border border-slate-700
        bg-slate-800 px-3 py-2">

        <Database
          size={18}
          className="shrink-0 text-indigo-400"
        />

        <select
          aria-label="Select database"
          value={selectedDatabaseId}
          onChange={(event) =>
            onSelect(event.target.value)
          }
          disabled={busy}
          className="w-full min-w-0 bg-slate-800
          text-sm text-slate-200 outline-none
          disabled:opacity-50"
        >

          {loading && (
            <option value="demo">
              Loading databases...
            </option>
          )}

          {databases.map((database) => (

            <option
              key={database.id}
              value={database.id}
            >
              {database.name}
            </option>

          ))}

        </select>

      </div>


      <button
        type="button"
        onClick={onConnect}
        disabled={busy}
        className="flex w-full items-center
        justify-center gap-2 rounded-lg
        border border-slate-700 px-3 py-2.5
        text-sm text-slate-300
        hover:bg-slate-800 disabled:opacity-50"
      >

        <Plus size={16} />

        Connect database

      </button>


      {selectedDatabaseId !== "demo" && (

        <button
          type="button"
          onClick={handleRemove}
          disabled={busy}
          className="flex w-full items-center
          justify-center gap-2 rounded-lg
          px-3 py-2 text-sm text-red-400
          hover:bg-red-500/10 disabled:opacity-50"
        >

          {removing ? (

            <LoaderCircle
              size={16}
              className="animate-spin"
            />

          ) : (

            <Trash2 size={16} />

          )}

          Disconnect database

        </button>

      )}

      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}

    </div>

  );

}
