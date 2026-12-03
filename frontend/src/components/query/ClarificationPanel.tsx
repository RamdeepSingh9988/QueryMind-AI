
"use client";

import { useState } from "react";

import {
  MessageCircleQuestion,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

interface ClarificationPanelProps {
  message: string;
  loading: boolean;
  onClarify: (answer: string) => Promise<void>;
}

export default function ClarificationPanel({
  message,
  loading,
  onClarify,
}: ClarificationPanelProps) {

  const [answer, setAnswer] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const cleanedAnswer = answer.trim();

    if (!cleanedAnswer || loading) {
      return;
    }

    await onClarify(cleanedAnswer);
  }

  return (
    <section className="rounded-xl border border-amber-900/50 bg-slate-900 p-6">

      <div className="flex items-center gap-3">

        <MessageCircleQuestion
          size={22}
          className="text-amber-400"
        />

        <h2 className="font-semibold">
          Clarification needed
        </h2>

      </div>

      <p className="mt-4 leading-relaxed text-slate-300">
        {message}
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-5 space-y-4"
      >

        <textarea
          value={answer}
          onChange={(event) =>
            setAnswer(event.target.value)
          }
          placeholder="Provide more details..."
          disabled={loading}
          maxLength={500}
          className="min-h-24 w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 text-sm outline-none focus:border-indigo-500"
        />

        <div className="flex items-center justify-between">

          <span className="text-xs text-slate-500">
            {answer.length}/500
          </span>

          <button
            type="submit"
            disabled={!answer.trim() || loading}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {loading ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <ArrowRight size={16} />
            )}

            {loading ? "Processing..." : "Continue"}

          </button>

        </div>

      </form>

    </section>
  );
}
