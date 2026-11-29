
"use client";

import type { FormEvent } from "react";
import {
  Sparkles,
  LoaderCircle,
} from "lucide-react";

interface QueryInputProps {
  question: string;
  loading: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export default function QueryInput({
  question,
  loading,
  onChange,
  onSubmit,
}: QueryInputProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (question.trim().length < 3 || loading) {
      return;
    }

    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-800 bg-slate-900 p-4"
    >
      <textarea
        value={question}
        onChange={(event) =>
          onChange(event.target.value)
        }
        disabled={loading}
        maxLength={2000}
        aria-label="Database question"
        placeholder="Ask anything about your database..."
        className="min-h-28 w-full resize-none bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {question.length}/2000
        </span>

        <button
          type="submit"
          disabled={
            loading || question.trim().length < 3
          }
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          ) : (
            <Sparkles size={16} />
          )}

          {loading ? "Processing..." : "Run query"}
        </button>
      </div>
    </form>
  );
}
