
import {
  Sparkles,
  Lightbulb,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import type { Interpretation } from "@/types/api";

interface AIInterpretationProps {
  interpretation: Interpretation | null;
  status: "success" | "error" | null;
}

export default function AIInterpretation({
  interpretation,
  status,
}: AIInterpretationProps) {

  if (status === "error") {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-amber-900/50 bg-amber-950/20 p-4">

        <AlertCircle
          size={20}
          className="shrink-0 text-amber-400"
        />

        <div>
          <h3 className="text-sm font-medium text-amber-400">
            AI analysis unavailable
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Your query was executed successfully,
            but AI insights could not be generated.
          </p>
        </div>

      </div>
    );
  }

  if (!interpretation) {
    return null;
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">

      <div className="flex items-center gap-2">

        <Sparkles
          size={20}
          className="text-indigo-400"
        />

        <h2 className="font-semibold">
          AI analysis
        </h2>

      </div>

      <div className="mt-5">

        <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Summary
        </h3>

        <p className="mt-3 leading-relaxed text-slate-300">
          {interpretation.summary}
        </p>

      </div>

      {interpretation.insights.length > 0 && (
        <div className="mt-6 border-t border-slate-800 pt-5">

          <div className="flex items-center gap-2">

            <Lightbulb
              size={18}
              className="text-amber-400"
            />

            <h3 className="text-sm font-medium">
              Key insights
            </h3>

          </div>

          <ul className="mt-4 space-y-3">

            {interpretation.insights.map(
              (insight, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3"
                >

                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-indigo-400"
                  />

                  <span className="text-sm leading-relaxed text-slate-300">
                    {insight}
                  </span>

                </li>
              )
            )}

          </ul>

        </div>
      )}

      <p className="mt-6 text-xs text-slate-500">
        AI-generated analysis based on returned
        query results.
      </p>

    </section>
  );
}
