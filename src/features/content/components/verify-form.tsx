"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

/** Public certificate lookup: sends the visitor to the result page for that ID. */
export function VerifyForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState(initial);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = value.trim().toUpperCase();
    if (cleaned) router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };
  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-3 sm:flex-row"
      role="search"
      aria-label="Verify a certificate"
    >
      <label htmlFor={id} className="sr-only">
        Certificate ID
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="e.g. TBM-2026-AB12CD34"
        autoComplete="off"
        spellCheck={false}
        maxLength={40}
        className="h-12 flex-1 rounded-lg border border-[#c3c3c3] bg-white px-4 text-[16px] text-[#102a2b]"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="h-12 rounded-lg bg-[#063231] px-6 text-[16px] font-medium text-white disabled:opacity-50"
      >
        Verify
      </button>
    </form>
  );
}
