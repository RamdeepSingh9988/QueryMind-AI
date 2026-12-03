
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
  Database,
  X,
  Eye,
  EyeOff,
  Plug,
  LoaderCircle,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import type {
  DatabaseConnectionRequest,
} from "@/types/database";


interface ConnectDatabaseModalProps {
  connecting: boolean;
  error: string | null;
  onClose: () => void;
  onConnect: (
    payload: DatabaseConnectionRequest
  ) => Promise<boolean>;
}


export default function ConnectDatabaseModal({
  connecting,
  error,
  onClose,
  onConnect,
}: ConnectDatabaseModalProps) {

  const [name, setName] = useState("");

  const [connectionUrl, setConnectionUrl] =
    useState("");

  const [showUrl, setShowUrl] = useState(false);


  const validUrl =
    connectionUrl.trim().startsWith("postgresql://") ||
    connectionUrl.trim().startsWith("postgres://");


  const canSubmit =
    name.trim().length >= 2 &&
    validUrl &&
    !connecting;


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (!canSubmit) return;

    const success = await onConnect({
      name: name.trim(),
      connection_url: connectionUrl.trim(),
    });

    if (success) {

      setConnectionUrl("");
      setName("");

      onClose();

    }

  }


  return (

    <div
      className="fixed inset-0 z-50 flex items-center
      justify-center bg-black/70 p-4 backdrop-blur-sm"
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="connect-database-title"
        className="w-full max-w-lg max-h-[90vh]
        overflow-y-auto rounded-2xl border
        border-slate-800 bg-slate-900 p-6 shadow-2xl"
      >

        {/* Header */}

        <div className="mb-6 flex items-start gap-4">

          <div className="rounded-xl bg-indigo-500/10 p-3">

            <Database
              className="text-indigo-400"
              size={24}
            />

          </div>

          <div className="flex-1">

            <h2
              id="connect-database-title"
              className="text-xl font-semibold text-white"
            >
              Connect database
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Connect your PostgreSQL database
              to QueryMind AI.
            </p>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={connecting}
            aria-label="Close dialog"
            className="text-slate-400 hover:text-white
            disabled:opacity-40"
          >
            <X size={20} />
          </button>

        </div>


        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Database type */}

          <div>

            <label className="mb-2 block text-sm
              font-medium text-slate-300">
              Database type
            </label>

            <div className="flex items-center gap-3
              rounded-lg border border-slate-700
              bg-slate-800 p-3">

              <Database
                size={18}
                className="text-blue-400"
              />

              <span className="text-sm text-white">
                PostgreSQL
              </span>

            </div>

          </div>


          {/* Database name */}

          <div>

            <label
              htmlFor="database-name"
              className="mb-2 block text-sm
              font-medium text-slate-300"
            >
              Database name
            </label>

            <input
              id="database-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="My E-Commerce Database"
              maxLength={100}
              required
              disabled={connecting}
              className="w-full rounded-lg border
              border-slate-700 bg-slate-950 px-4 py-3
              text-sm text-white outline-none
              focus:border-indigo-500"
            />

          </div>


          {/* Connection URL */}

          <div>

            <label
              htmlFor="connection-url"
              className="mb-2 block text-sm
              font-medium text-slate-300"
            >
              PostgreSQL connection URL
            </label>

            <div className="relative">

              <input
                id="connection-url"
                type={showUrl ? "text" : "password"}
                value={connectionUrl}
                onChange={(event) =>
                  setConnectionUrl(event.target.value)
                }
                placeholder="postgresql://user:password@host/db"
                autoComplete="off"
                spellCheck={false}
                maxLength={4096}
                required
                disabled={connecting}
                className="w-full rounded-lg border
                border-slate-700 bg-slate-950
                py-3 pl-4 pr-12 text-sm text-white
                outline-none focus:border-indigo-500"
              />

              <button
                type="button"
                onClick={() =>
                  setShowUrl((previous) => !previous)
                }
                aria-label={
                  showUrl
                    ? "Hide connection URL"
                    : "Show connection URL"
                }
                className="absolute right-3 top-1/2
                -translate-y-1/2 text-slate-400
                hover:text-white"
              >

                {showUrl
                  ? <EyeOff size={18} />
                  : <Eye size={18} />
                }

              </button>

            </div>

            <p className="mt-2 text-xs text-slate-500">
              Use your direct PostgreSQL connection string.
            </p>

          </div>


          {/* Security information */}

          <div className="flex items-start gap-3
            rounded-lg border border-slate-800
            bg-slate-800/50 p-4">

            <ShieldCheck
              size={20}
              className="shrink-0 text-indigo-400"
            />

            <div>

              <p className="text-sm font-medium
                text-slate-200">
                Database access
              </p>

              <p className="mt-1 text-xs
                leading-relaxed text-slate-400">
                Use a dedicated read-only database account.
                Connection credentials are temporarily
                held in backend memory.
              </p>

            </div>

          </div>


          {/* Error message */}

          {error && (

            <div
              role="alert"
              className="flex items-start gap-2
              rounded-lg border border-red-500/20
              bg-red-500/10 p-3 text-sm text-red-400"
            >

              <AlertCircle
                size={18}
                className="shrink-0"
              />

              <span>{error}</span>

            </div>

          )}


          {/* Footer */}

          <div className="flex justify-end gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              disabled={connecting}
              className="rounded-lg border
              border-slate-700 px-4 py-2.5
              text-sm text-slate-300
              hover:bg-slate-800 disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!canSubmit}
              className="flex items-center gap-2
              rounded-lg bg-indigo-600 px-4 py-2.5
              text-sm font-medium text-white
              hover:bg-indigo-500
              disabled:cursor-not-allowed
              disabled:opacity-50"
            >

              {connecting ? (

                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />

                  Connecting...
                </>

              ) : (

                <>
                  <Plug size={18} />

                  Connect database
                </>

              )}

            </button>

          </div>

        </form>

      </div>

    </div>

  );

}
