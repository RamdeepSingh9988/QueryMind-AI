
"use client";

import { useState } from "react";
import { LoaderCircle, AlertCircle } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";

import QueryInput from "@/components/query/QueryInput";
import QuerySuggestions from "@/components/query/QuerySuggestions";
import ClarificationPanel from "@/components/query/ClarificationPanel";

import AIInterpretation from "@/components/results/AIInterpretation";
import DynamicChart from "@/components/results/DynamicChart";
import ResultsTable from "@/components/results/ResultsTable";
import SQLViewer from "@/components/results/SQLViewer";

import ConnectDatabaseModal from "@/components/database/ConnectDatabaseModal";

import { useQuery } from "@/hooks/useQuery";
import { useQueryHistory } from "@/hooks/useQueryHistory";
import { useDatabases } from "@/hooks/useDatabases";

import { buildClarifiedQuestion } from "@/lib/clarification";

import type { QueryHistoryItem } from "@/types/history";
import type { DatabaseConnectionRequest } from "@/types/database";


export default function Home() {

  // ==========================================
  // LOCAL UI STATE
  // ==========================================

  const [question, setQuestion] = useState("");

  const [clarificationError, setClarificationError] =
    useState<string | null>(null);

  const [showConnectModal, setShowConnectModal] =
    useState(false);


  // ==========================================
  // DATABASE MANAGEMENT
  // ==========================================

  const {
    databases,
    selectedDatabase,
    selectedDatabaseId,
    loading: databasesLoading,
    connecting,
    removing,
    error: databaseError,
    selectDatabase,
    addDatabase,
    deleteDatabase,
    clearError,
  } = useDatabases();


  // ==========================================
  // DATABASE-SPECIFIC QUERY HISTORY
  // ==========================================

  const {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
    clearDatabaseHistory,
  } = useQueryHistory(selectedDatabaseId);


  // ==========================================
  // AI QUERY MANAGEMENT
  // ==========================================

  const {
    result,
    loading,
    error,
    runQuery,
    restoreResult,
    resetQuery,
  } = useQuery({
    onSuccess: addToHistory,
  });


  // ==========================================
  // DERIVED STATE
  // ==========================================

  const databaseBusy =
    databasesLoading || connecting || removing;

  const queryDisabled =
    loading ||
    databaseBusy ||
    !selectedDatabase ||
    showConnectModal;


  // Prevent displaying results from another database

  const visibleResult =
    result &&
    (result.connection_id ?? "demo") === selectedDatabaseId
      ? result
      : null;


  // ==========================================
  // QUERY SUBMISSION
  // ==========================================

  async function handleSubmitQuery() {

    if (queryDisabled) return;

    if (question.trim().length < 3) return;

    setClarificationError(null);

    await runQuery(
      question,
      selectedDatabaseId
    );

  }


  // ==========================================
  // QUERY SUGGESTIONS
  // ==========================================

  function handleSelectSuggestion(
    suggestion: string
  ) {

    if (queryDisabled) return;

    setQuestion(suggestion);

  }


  // ==========================================
  // AI CLARIFICATION
  // ==========================================

  async function handleClarification(
    answer: string
  ) {

    if (
      queryDisabled ||
      !visibleResult ||
      visibleResult.status !== "needs_clarification"
    ) {
      return;
    }

    const clarifiedQuestion =
      buildClarifiedQuestion({

        originalQuestion: visibleResult.question,

        clarificationQuestion:
          visibleResult.message ||
          "Please provide more details.",

        userAnswer: answer,

      });

    if (clarifiedQuestion.length > 2000) {

      setClarificationError(
        "The conversation is too long. Please start a new query."
      );

      return;

    }

    setClarificationError(null);

    await runQuery(
      clarifiedQuestion,
      selectedDatabaseId
    );

  }


  // ==========================================
  // RESET QUERY INTERFACE
  // ==========================================

  function handleNewQuery() {

    if (loading) return;

    setQuestion("");

    setClarificationError(null);

    resetQuery();

  }


  // ==========================================
  // RESTORE QUERY HISTORY
  // ==========================================

  function handleSelectHistory(
    item: QueryHistoryItem
  ) {

    if (
      queryDisabled ||
      item.connectionId !== selectedDatabaseId ||
      item.result.connection_id !== selectedDatabaseId
    ) {
      return;
    }

    setQuestion(item.question);

    setClarificationError(null);

    restoreResult(item.result);

  }


  // ==========================================
  // REMOVE INDIVIDUAL HISTORY ITEM
  // ==========================================

  function handleRemoveHistory(id: string) {

    if (queryDisabled) return;

    removeFromHistory(id);

  }


  // ==========================================
  // CLEAR SELECTED DATABASE HISTORY
  // ==========================================

  function handleClearHistory() {

    if (queryDisabled) return;

    clearHistory();

  }


  // ==========================================
  // SWITCH DATABASE
  // ==========================================

  function handleSelectDatabase(
    connectionId: string
  ) {

    if (
      loading ||
      databaseBusy ||
      showConnectModal
    ) {
      return;
    }

    if (connectionId === selectedDatabaseId) {
      return;
    }

    const exists = databases.some(
      (database) => database.id === connectionId
    );

    if (!exists) return;

    selectDatabase(connectionId);

    handleNewQuery();

  }


  // ==========================================
  // OPEN CONNECTION MODAL
  // ==========================================

  function handleOpenConnectModal() {

    if (loading || databaseBusy) return;

    clearError();

    setShowConnectModal(true);

  }


  // ==========================================
  // CLOSE CONNECTION MODAL
  // ==========================================

  function handleCloseConnectModal() {

    clearError();

    setShowConnectModal(false);

  }


  // ==========================================
  // CONNECT POSTGRESQL DATABASE
  // ==========================================

  async function handleConnectDatabase(
    payload: DatabaseConnectionRequest
  ): Promise<boolean> {

    if (loading || databaseBusy) {
      return false;
    }

    const success = await addDatabase(payload);

    if (success) {

      handleNewQuery();

    }

    return success;

  }


  // ==========================================
  // DISCONNECT POSTGRESQL DATABASE
  // ==========================================

  async function handleRemoveDatabase(
    connectionId: string
  ) {

    if (
      loading ||
      databaseBusy ||
      showConnectModal
    ) {
      return;
    }

    const success =
      await deleteDatabase(connectionId);

    if (success) {

      // Remove history belonging to this database

      clearDatabaseHistory(connectionId);

      // Reset the dashboard if active database was removed

      if (connectionId === selectedDatabaseId) {

        handleNewQuery();

      }

    }

  }


  // ==========================================
  // DASHBOARD UI
  // ==========================================

  return (

    <DashboardLayout

      history={history}

      loading={
        loading ||
        databaseBusy ||
        showConnectModal
      }

      onSelectQuery={handleSelectHistory}

      onRemoveQuery={handleRemoveHistory}

      onClearHistory={handleClearHistory}

      onNewQuery={handleNewQuery}

      databaseSelector={{

        databases,

        selectedDatabaseId,

        loading: databasesLoading,

        connecting,

        removing,

        disabled: loading || showConnectModal,

        error:
          showConnectModal
            ? null
            : databaseError,

        onSelect: handleSelectDatabase,

        onConnect: handleOpenConnectModal,

        onRemove: handleRemoveDatabase,

      }}

    >

      <div className="mx-auto max-w-3xl pt-12">


        {/* Page heading */}

        <div className="mb-8">

          <h1 className="text-3xl font-semibold
            tracking-tight text-white">

            Explore your data

          </h1>

          <p className="mt-2 text-sm text-slate-400">

            Ask questions in natural language and
            turn your database into actionable insights.

          </p>

        </div>


        {/* Active database */}

        <div className="mb-4 flex items-center
          gap-2 text-sm text-slate-400">

          <span
            className={`h-2 w-2 rounded-full ${
              selectedDatabase
                ? "bg-indigo-400"
                : "bg-slate-600"
            }`}
          />

          Querying:

          <span className="font-medium text-slate-200">

            {databasesLoading
              ? "Loading databases..."
              : selectedDatabase?.name ??
                "No database selected"}

          </span>

        </div>


        {/* Custom database privacy notice */}

        {selectedDatabase &&
          selectedDatabaseId !== "demo" && (

          <div className="mb-4 rounded-lg border
            border-indigo-500/20 bg-indigo-500/5
            p-3 text-xs leading-relaxed
            text-slate-400">

            Custom database mode: database schema,
            questions and query results may be sent
            to the AI provider for processing.
            Query history is held temporarily in memory
            and cleared when the page reloads.
            Use test data only.

          </div>

        )}


        {/* Natural language query input */}

        <QueryInput

          question={question}

          loading={loading}

          disabled={
            databaseBusy ||
            !selectedDatabase ||
            showConnectModal
          }

          onChange={setQuestion}

          onSubmit={handleSubmitQuery}

        />


        {/* Demo database suggestions */}

        {!visibleResult &&
          !loading &&
          selectedDatabaseId === "demo" && (

          <QuerySuggestions

            onSelect={handleSelectSuggestion}

            disabled={queryDisabled}

          />

        )}


        {/* AI loading state */}

        {loading && (

          <div className="mt-8 flex items-center
            gap-4 rounded-xl border border-slate-800
            bg-slate-900 p-5">

            <LoaderCircle
              size={24}
              className="shrink-0 animate-spin
              text-indigo-400"
            />

            <div>

              <p className="text-sm font-medium
                text-slate-200">

                Analyzing your question...

              </p>

              <p className="mt-1 text-xs
                text-slate-500">

                Generating SQL, querying your database
                and preparing insights.

              </p>

            </div>

          </div>

        )}


        {/* API error */}

        {error && (

          <div
            role="alert"
            className="mt-8 flex items-start gap-3
            rounded-xl border border-red-500/20
            bg-red-500/10 p-4 text-sm text-red-400"
          >

            <AlertCircle
              size={20}
              className="shrink-0"
            />

            <div>

              <p className="font-medium">

                Unable to process your query

              </p>

              <p className="mt-1">

                {error}

              </p>

            </div>

          </div>

        )}


        {/* Query results */}

        {visibleResult && !loading && (

          <div className="mt-8 space-y-6">

            {visibleResult.status === "success" ? (

              <>

                {/* AI summary and insights */}

                <AIInterpretation

                  interpretation={
                    visibleResult.interpretation
                  }

                  status={
                    visibleResult.interpretation_status
                  }

                />


                {/* Dynamic AI chart */}

                {visibleResult.interpretation && (

                  <DynamicChart

                    data={visibleResult.data}

                    chartType={
                      visibleResult.interpretation.chart_type
                    }

                    truncated={
                      visibleResult.truncated
                    }

                  />

                )}


                {/* Dynamic results table */}

                <ResultsTable

                  data={visibleResult.data}

                  truncated={
                    visibleResult.truncated
                  }

                />


                {/* Generated SQL viewer */}

                <SQLViewer

                  key={JSON.stringify([

                    visibleResult.connection_id,

                    visibleResult.question,

                    visibleResult.sql,

                    visibleResult.original_sql,

                  ])}

                  result={visibleResult}

                />

              </>

            ) : visibleResult.status ===
              "needs_clarification" ? (

              <>

                {/* AI clarification panel */}

                <ClarificationPanel

                  key={JSON.stringify([

                    visibleResult.connection_id,

                    visibleResult.question,

                    visibleResult.message,

                  ])}

                  message={
                    visibleResult.message ||
                    "Please provide more details."
                  }

                  loading={queryDisabled}

                  onClarify={handleClarification}

                />


                {/* Clarification error */}

                {clarificationError && (

                  <p
                    role="alert"
                    className="text-sm text-red-400"
                  >

                    {clarificationError}

                  </p>

                )}

              </>

            ) : (

              /* Cannot answer, rejected or error */

              <div className="rounded-xl border
                border-slate-800 bg-slate-900 p-5">

                <div className="flex items-start gap-3">

                  <AlertCircle
                    size={20}
                    className="shrink-0 text-amber-400"
                  />

                  <div>

                    <h3 className="text-sm font-medium
                      text-slate-200">

                      {visibleResult.status === "cannot_answer"
                        ? "Unable to answer this question"
                        : visibleResult.status === "rejected"
                          ? "Query rejected"
                          : "Query execution failed"}

                    </h3>

                    <p className="mt-2 text-sm
                      leading-relaxed text-slate-400">

                      {visibleResult.message ||
                        "Please try another question."}

                    </p>

                  </div>

                </div>

              </div>

            )}

          </div>

        )}

      </div>


      {/* Connect database modal */}

      {showConnectModal && (

        <ConnectDatabaseModal

          connecting={connecting}

          error={databaseError}

          onClose={handleCloseConnectModal}

          onConnect={handleConnectDatabase}

        />

      )}

    </DashboardLayout>

  );

}
