
"use client";

import type { FormEvent } from "react";

import {
  Sparkles,
  LoaderCircle,
} from "lucide-react";


interface QueryInputProps {
  question: string;
  loading: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}


export default function QueryInput({
  question,
  loading,
  disabled = false,
  onChange,
  onSubmit,
}: QueryInputProps) {

  const canSubmit =
    question.trim().length >= 3 &&
    !loading &&
    !disabled;


  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (!canSubmit) return;

    onSubmit();

  }


  return (

    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-800
      bg-slate-900 p-4 shadow-xl"
    >

      <textarea

        value={question}

        onChange={(event) =>
          onChange(event.target.value)
        }

        placeholder="Ask a question about your database..."

        disabled={loading || disabled}

        maxLength={2000}

        rows={4}

        className="w-full resize-none bg-transparent
        text-sm leading-relaxed text-slate-200
        outline-none placeholder:text-slate-500
        disabled:opacity-50"

      />


      <div className="mt-4 flex items-center
        justify-between gap-4 border-t
        border-slate-800 pt-4">

        <span className="text-xs text-slate-500">

          {question.length}/2000

        </span>


        <button

          type="submit"

          disabled={!canSubmit}

          className="flex items-center gap-2
          rounded-lg bg-indigo-600 px-4 py-2.5
          text-sm font-medium text-white
          transition-colors hover:bg-indigo-500
          disabled:cursor-not-allowed
          disabled:opacity-50"

        >

          {loading ? (

            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />

              Analyzing...
            </>

          ) : (

            <>
              <Sparkles size={18} />

              Generate insights
            </>

          )}

        </button>

      </div>

    </form>

  );

}
