import { BrainCircuit, Database, Plus, Table2 } from "lucide-react";

import DatabaseExplorer from "@/components/database/DatabaseExplorer";
import QueryHistory from "@/components/history/QueryHistory";
import type { QueryHistoryItem } from "@/types/history";
import DatabaseSelector from "@/components/database/DatabaseSelector";

import type { DatabaseSelectorProps } from "@/components/database/DatabaseSelector";

interface SidebarProps {
  history: QueryHistoryItem[];
  loading: boolean;
  onSelectQuery: (item: QueryHistoryItem) => void;
  onRemoveQuery: (id: string) => void;
  onClearHistory: () => void;
  onNewQuery: () => void;
  databaseSelector: DatabaseSelectorProps;
}

const tables = ["customers", "products", "orders", "order_items"];

export default function Sidebar({
  history,
  loading,
  onSelectQuery,
  onRemoveQuery,
  onClearHistory,
  onNewQuery,
  databaseSelector,
}: SidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 p-5 md:flex">
      <div className="flex items-center gap-3">
        <BrainCircuit size={30} className="text-indigo-400" />

        <div>
          <h1 className="text-lg font-semibold">QueryMind AI</h1>

          <p className="text-xs text-slate-400">AI Data Intelligence</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewQuery}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
      >
        <Plus size={18} />
        New query
      </button>
      <div className="mt-10">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Database
        </h2>
        <DatabaseSelector {...databaseSelector} />
        <DatabaseExplorer
          key={databaseSelector.selectedDatabaseId}
          connectionId={databaseSelector.selectedDatabaseId}
        />
      </div>

      <QueryHistory
        history={history}
        disabled={loading}
        onSelect={onSelectQuery}
        onRemove={onRemoveQuery}
        onClear={onClearHistory}
      />

      <div className="mt-auto pt-6 text-xs text-slate-500">
        QueryMind AI · v1.0
      </div>
    </aside>
  );
}
