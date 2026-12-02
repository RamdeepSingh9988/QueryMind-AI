
import { Table2 } from "lucide-react";

import {
  formatColumnName,
  formatCellValue,
} from "@/lib/formatters";

interface ResultsTableProps {
  data: Record<string, unknown>[];
  truncated?: boolean;
}

export default function ResultsTable({
  data,
  truncated = false,
}: ResultsTableProps) {

  const columns = Array.from(
    new Set(
      data.flatMap((row) => Object.keys(row))
    )
  );

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">

      <div className="flex items-center justify-between border-b border-slate-800 p-4">

        <div className="flex items-center gap-2">
          <Table2
            size={18}
            className="text-indigo-400"
          />

          <h2 className="font-medium">
            Query results
          </h2>
        </div>

        <span className="text-xs text-slate-400">
          {data.length} rows · {columns.length} columns
        </span>

      </div>

      {data.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-400">
          No results found.
        </div>
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-800/50 text-slate-400">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="whitespace-nowrap px-5 py-3 font-medium"
                  >
                    {formatColumnName(column)}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {data.map((row, index) => (
                <tr
                  key={index}
                  className="hover:bg-slate-800/30"
                >
                  {columns.map((column) => (
                    <td
                      key={column}
                      className="whitespace-nowrap px-5 py-4 text-slate-300"
                    >
                      {formatCellValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

      <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
        {truncated
          ? `Showing ${data.length} rows. Additional results were omitted.`
          : `Showing ${data.length} returned rows`}
      </div>

    </section>
  );
}
