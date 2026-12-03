
"use client";

import { useState } from "react";

import {
  Code2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import type { QueryResponse } from "@/types/api";

interface SQLViewerProps {
  result: QueryResponse;
}

export default function SQLViewer({
  result,
}: SQLViewerProps) {

  const [expanded, setExpanded] = useState(false);

  const [copied, setCopied] = useState(false);

  const [copyError, setCopyError] = useState(false);

  if (!result.sql) {
    return null;
  }

  async function copySQL() {
    if (!result.sql) return;

    try {
      await navigator.clipboard.writeText(result.sql);

      setCopied(true);
      setCopyError(false);

    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900">

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between p-5"
      >

        <div className="flex items-center gap-2">

          <Code2
            size={20}
            className="text-indigo-400"
          />

          <h2 className="font-semibold">
            SQL execution
          </h2>

        </div>

        {expanded ? (
          <ChevronUp size={18} />
        ) : (
          <ChevronDown size={18} />
        )}

      </button>

      {expanded && (
        <div className="space-y-5 border-t border-slate-800 p-5">

          <div className="grid grid-cols-3 gap-4">

            <div>
              <p className="text-xs text-slate-500">
                Status
              </p>

              <p className="mt-1 capitalize text-slate-200">
                {result.status.replace(/_/g, " ")}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Retries
              </p>

              <p className="mt-1">
                {result.retry_count}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Self-corrected
              </p>

              <p className="mt-1">
                {result.self_corrected ? "Yes" : "No"}
              </p>
            </div>

          </div>

          {result.self_corrected && (
            <div className="flex items-start gap-3 rounded-lg border border-amber-900/50 bg-amber-950/20 p-4">

              <RefreshCw
                size={18}
                className="shrink-0 text-amber-400"
              />

              <p className="text-sm text-amber-300">
                The AI automatically corrected a failed
                SQL query and executed it successfully.
              </p>

            </div>
          )}

          {result.original_sql && (
            <div>

              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                Original SQL
              </h3>

              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm text-red-300">
                <code>{result.original_sql}</code>
              </pre>

            </div>
          )}

          <div>

            <div className="mb-3 flex items-center justify-between">

              <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {result.original_sql
                  ? "Corrected SQL"
                  : "Generated SQL"}
              </h3>

              <button
                type="button"
                onClick={copySQL}
                className="flex items-center gap-2 text-xs text-slate-400 hover:text-white"
              >

                {copied ? (
                  <Check
                    size={14}
                    className="text-green-400"
                  />
                ) : (
                  <Copy size={14} />
                )}

                {copied ? "Copied" : "Copy SQL"}

              </button>

            </div>

            {copyError && (
              <p className="mb-2 text-xs text-red-400">
                Unable to copy SQL. Please copy manually.
              </p>
            )}

            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm leading-relaxed text-indigo-300">
              <code>{result.sql}</code>
            </pre>

          </div>

          {result.status === "success" && (
            <div className="flex items-center gap-2">

              <ShieldCheck
                size={16}
                className="text-green-400"
              />

              <p className="text-xs text-slate-400">
                Query passed backend validation and
                executed successfully.
              </p>

            </div>
          )}

        </div>
      )}

    </section>
  );
}
