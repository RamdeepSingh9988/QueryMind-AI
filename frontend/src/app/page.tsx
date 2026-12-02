
"use client";

import { useState } from "react";
import { BrainCircuit } from "lucide-react";
import ResultsTable from "@/components/results/ResultsTable";
import DashboardLayout from "@/components/layout/DashboardLayout";
import QueryInput from "@/components/query/QueryInput";
import QuerySuggestions from "@/components/query/QuerySuggestions";
import { useQuery } from "@/hooks/useQuery";


export default function Home() {
  const [question, setQuestion] = useState("");

  const {
    result,
    loading,
    error,
    runQuery,
  } = useQuery();

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl pt-12">

        <div className="text-center">
          <BrainCircuit
            size={56}
            className="mx-auto text-indigo-400"
          />

          <h1 className="mt-6 text-4xl font-semibold tracking-tight">
            Explore your data
          </h1>

          <p className="mt-4 text-slate-400">
            Ask questions in natural language and
            turn your database into actionable insights.
          </p>
        </div>

        <div className="mt-10">
          <QueryInput
            question={question}
            loading={loading}
            onChange={setQuestion}
            onSubmit={() => runQuery(question)}
          />
        </div>

        {!result && !loading && (
          <div className="mt-10">
            <QuerySuggestions
              onSelect={setQuestion}
              disabled={loading}
            />
          </div>
        )}

        {loading && (
          <div
            role="status"
            className="mt-8 text-sm text-slate-400"
          >
            Processing your question...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-lg border border-red-900 bg-red-950/30 p-4 text-red-400"
          >
            {error}
          </div>
        )}

    
{result && (
  <div className="mt-8 space-y-6">

    {result.status === "success" ? (
      <ResultsTable
        data={result.data}
        truncated={result.truncated}
      />
    ) : (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">

        <h2 className="font-medium capitalize">
          {result.status.replace(/_/g, " ")}
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          {result.message || "Unable to complete the query."}
        </p>

      </div>
    )}

  </div>
)}


      </div>
    </DashboardLayout>
  );
}
