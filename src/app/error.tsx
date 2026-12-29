"use client";

import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app/error]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6 text-[#161615]">
      <div className="w-full max-w-md rounded-[1.75rem] border border-black/[0.08] bg-white p-8 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.16)]">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[#8a8a85]">
          Runtime Error
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-[-0.02em]">
          Something went wrong.
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-[#8a8a85]">
          An unexpected error occurred while rendering this view. No sensitive
          details have been exposed.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[11px] text-[#8a8a85]">
            Digest: {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-full bg-[#161615] px-5 py-2.5 text-[13px] font-medium text-white transition-opacity hover:opacity-85"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
