
"use client";

import { useState } from "react";

import {
  ChevronRight,
  ChevronDown,
  Table2,
  Columns3,
  Link2,
} from "lucide-react";

import type {
  DatabaseColumn,
  DatabaseRelationship,
} from "@/types/database";

interface DatabaseTableProps {
  name: string;
  columns: DatabaseColumn[];
  relationships: DatabaseRelationship[];
}

export default function DatabaseTable({
  name,
  columns,
  relationships,
}: DatabaseTableProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-slate-800"
      >
        {expanded ? (
          <ChevronDown size={14} />
        ) : (
          <ChevronRight size={14} />
        )}

        <Table2
          size={16}
          className="shrink-0 text-indigo-400"
        />

        <span className="min-w-0 flex-1 truncate">
          {name}
        </span>

        <span className="text-xs text-slate-500">
          {columns.length}
        </span>
      </button>

      {expanded && (
        <div className="ml-5 border-l border-slate-700 pl-3">
          {columns.map((column) => {
            const relationship = relationships.find(
              (relation) =>
                relation.table === name &&
                relation.column === column.name
            );

            return (
              <div
                key={column.name}
                className="py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  {relationship ? (
                    <Link2
                      size={13}
                      className="text-amber-400"
                    />
                  ) : (
                    <Columns3
                      size={13}
                      className="text-slate-500"
                    />
                  )}

                  <span className="break-all text-slate-300">
                    {column.name}
                  </span>
                </div>

                <div className="ml-5 mt-1 text-slate-500">
                  {column.type}
                </div>

                {relationship && (
                  <div className="ml-5 mt-1 break-all text-amber-400">
                    → {relationship.references_table}.
                    {relationship.references_column}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
