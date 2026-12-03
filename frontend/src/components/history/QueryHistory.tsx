
"use client";

import {
  History,
  MessageSquare,
  Trash2,
  X,
} from "lucide-react";

import type { QueryHistoryItem } from "@/types/history";


interface QueryHistoryProps {
  history: QueryHistoryItem[];
  disabled?: boolean;
  onSelect: (item: QueryHistoryItem) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}


export default function QueryHistory({
  history,
  disabled = false,
  onSelect,
  onRemove,
  onClear,
}: QueryHistoryProps) {


  // Clear selected database history

  function handleClearHistory() {

    if (disabled || history.length === 0) return;

    const confirmed = window.confirm(
      "Clear all query history for the selected database?"
    );

    if (confirmed) {
      onClear();
    }

  }


  // Format query creation date

  function formatDate(date: string): string {

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  }


  return (

    <div className="space-y-3">


      {/* History header */}

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-2">

          <History
            size={15}
            className="text-slate-500"
          />

          <h3 className="text-xs font-semibold
            uppercase tracking-wider text-slate-500">

            Query history

          </h3>

          {history.length > 0 && (

            <span className="rounded-md bg-slate-800
              px-1.5 py-0.5 text-[10px] text-slate-400">

              {history.length}

            </span>

          )}

        </div>


        {/* Clear history button */}

        {history.length > 0 && (

          <button

            type="button"

            onClick={handleClearHistory}

            disabled={disabled}

            title="Clear query history"

            aria-label="Clear query history"

            className="rounded-md p-1.5 text-slate-500
            transition-colors hover:bg-red-500/10
            hover:text-red-400 disabled:opacity-40
            disabled:cursor-not-allowed"

          >

            <Trash2 size={14} />

          </button>

        )}

      </div>


      {/* Empty state */}

      {history.length === 0 ? (

        <div className="rounded-lg border
          border-dashed border-slate-800
          px-3 py-6 text-center">

          <History
            size={24}
            className="mx-auto mb-2 text-slate-600"
          />

          <p className="text-xs font-medium
            text-slate-400">

            No query history

          </p>

          <p className="mt-1 text-[11px]
            leading-relaxed text-slate-600">

            Your successful queries for this
            database will appear here.

          </p>

        </div>

      ) : (

        /* History list */

        <div className="max-h-80 space-y-1
          overflow-y-auto pr-1">

          {history.map((item) => (

            <div

              key={item.id}

              className="group flex items-start
              gap-1 rounded-lg border border-transparent
              transition-colors hover:border-slate-800
              hover:bg-slate-800/50"

            >


              {/* Restore previous query */}

              <button

                type="button"

                onClick={() => onSelect(item)}

                disabled={disabled}

                title={item.question}

                className="flex min-w-0 flex-1
                items-start gap-2.5 rounded-lg
                px-2.5 py-3 text-left
                disabled:cursor-not-allowed
                disabled:opacity-50"

              >

                <MessageSquare

                  size={15}

                  className="mt-0.5 shrink-0
                  text-slate-500
                  group-hover:text-indigo-400"

                />

                <div className="min-w-0 flex-1">

                  <p className="truncate text-xs
                    font-medium text-slate-300">

                    {item.question}

                  </p>

                  <p className="mt-1 text-[10px]
                    text-slate-500">

                    {formatDate(item.createdAt)}

                  </p>

                </div>

              </button>


              {/* Remove individual query */}

              <button

                type="button"

                onClick={() => onRemove(item.id)}

                disabled={disabled}

                title="Remove query"

                aria-label={`Remove query: ${item.question}`}

                className="mt-2 mr-1 shrink-0
                rounded-md p-1.5 text-slate-600
                transition-colors hover:bg-red-500/10
                hover:text-red-400
                disabled:cursor-not-allowed
                disabled:opacity-40"

              >

                <X size={14} />

              </button>

            </div>

          ))}

        </div>

      )}

    </div>

  );

}
