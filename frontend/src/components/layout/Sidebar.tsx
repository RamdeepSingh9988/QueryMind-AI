import { BrainCircuit, Database, Plus, Table2 } from "lucide-react";

import DatabaseExplorer from "@/components/database/DatabaseExplorer";

const tables = ["customers", "products", "orders", "order_items"];

export default function Sidebar() {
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
        disabled
        className="mt-8 flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 disabled:opacity-60"
      >
        <Plus size={18} />
        New query
      </button>
      <div className="mt-10">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Database
        </h2>

        <DatabaseExplorer />
      </div>

      <div className="mt-10 border-t border-slate-800 pt-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Query history
        </h2>

        <p className="mt-4 text-sm text-slate-500">No recent queries</p>
      </div>

      <div className="mt-auto pt-6 text-xs text-slate-500">
        QueryMind AI · v1.0
      </div>
    </aside>
  );
}
