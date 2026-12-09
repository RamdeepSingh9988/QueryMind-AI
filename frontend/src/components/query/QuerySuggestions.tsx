
"use client";

import {
  ChartColumn,
  Users,
  TrendingUp,
  ShoppingCart,
} from "lucide-react";

const suggestions = [
  {
    icon: ChartColumn,
    title: "Product revenue",
    question: "Show total revenue for each product",
  },
  {
    icon: Users,
    title: "Top customers",
    question: "Who are the highest spending customers?",
  },
  {
    icon: TrendingUp,
    title: "Monthly sales",
    question: "Show total revenue by month",
  },
  {
    icon: ShoppingCart,
    title: "Order analysis",
    question: "What is the average order value?",
  },
];

interface QuerySuggestionsProps {
  onSelect: (question: string) => void;
  disabled: boolean;
}

export default function QuerySuggestions({
  onSelect,
  disabled,
}: QuerySuggestionsProps) {
  return (
    <div className="mt-5">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Try asking
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {suggestions.map((item) => (
          <button
            key={item.title}
            disabled={disabled}
            onClick={() => onSelect(item.question)}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-left transition hover:border-indigo-500 hover:bg-slate-800 disabled:opacity-50"
          >
            <item.icon
              size={24}
              className="text-indigo-400"
            />

            <h3 className="mt-4 font-medium">
              {item.title}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {item.question}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
