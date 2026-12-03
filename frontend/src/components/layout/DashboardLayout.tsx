import type { ReactNode } from "react";

import type { QueryHistoryItem } from "@/types/history";

import Sidebar from "./Sidebar";
import Header from "./Header";
import type { DatabaseSelectorProps } from
  "@/components/database/DatabaseSelector";

interface DashboardLayoutProps {
  children: ReactNode;
  history: QueryHistoryItem[];
  loading: boolean;
  onSelectQuery: (item: QueryHistoryItem) => void;
  onRemoveQuery: (id: string) => void;
  onClearHistory: () => void;
  onNewQuery: () => void;
  databaseSelector: DatabaseSelectorProps;
}

export default function DashboardLayout({
  children,
  ...sidebarProps
}: DashboardLayoutProps) {

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">

      <Sidebar {...sidebarProps} />

      <div className="flex min-w-0 flex-1 flex-col">

        <Header />

        <main className="flex-1 p-6 md:p-10">
          {children}
        </main>

      </div>

    </div>
  );
}