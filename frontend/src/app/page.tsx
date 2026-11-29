
import DashboardLayout from "@/components/layout/DashboardLayout";

import {
  BrainCircuit,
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

export default function Home() {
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

        <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-4">

          <textarea
            disabled
            placeholder="Ask anything about your database..."
            className="min-h-24 w-full resize-none bg-transparent outline-none"
          />

        </div>

        <h2 className="mb-4 mt-10 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Try asking
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">

          {suggestions.map((item) => (
            <button
              key={item.title}
              disabled
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-left"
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

    </DashboardLayout>
  );
}
