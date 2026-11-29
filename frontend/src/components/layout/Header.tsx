
"use client";

import { useEffect, useState } from "react";
import { checkHealth } from "@/lib/api";

type ConnectionStatus =
  | "checking"
  | "connected"
  | "disconnected";

export default function Header() {
  const [status, setStatus] =
    useState<ConnectionStatus>("checking");

  useEffect(() => {
    checkHealth()
      .then((response) => {
        setStatus(
          response.status === "healthy"
            ? "connected"
            : "disconnected"
        );
      })
      .catch(() => {
        setStatus("disconnected");
      });
  }, []);

  return (
    <header className="flex items-center justify-between border-b border-slate-800 px-6 py-5">

      <h2 className="font-medium">
        Analytics workspace
      </h2>

      <div className="flex items-center gap-2 text-sm">

        <span
          className={`h-2.5 w-2.5 rounded-full ${
            status === "connected"
              ? "bg-green-400"
              : status === "checking"
              ? "bg-yellow-400"
              : "bg-red-400"
          }`}
        />

        <span className="capitalize text-slate-400">
          {status}
        </span>

      </div>

    </header>
  );
}
