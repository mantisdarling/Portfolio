"use client";

import { useEffect, useRef, useState } from "react";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import { useFocusTrap } from "@/lib/use-focus-trap";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; submissionId: string; mode?: string }
  | { kind: "error"; message: string };

/**
 * Inquiry modal wired to POST /api/contact with a per-session UUID idempotency key.
 */
export function ContactModal({ open, onClose }: ContactModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const idempotencyKeyRef = useRef<string>("");
  const formOpenedAtRef = useRef<number>(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<SubmitState>({ kind: "idle" });

  useFocusTrap(open, dialogRef);

  const handleClose = () => {
    setState({ kind: "idle" });
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    idempotencyKeyRef.current = crypto.randomUUID();
    formOpenedAtRef.current = Date.now();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setState({ kind: "idle" });
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ kind: "submitting" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current || crypto.randomUUID(),
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          company,
          issuedAt: formOpenedAtRef.current || undefined,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        accepted?: boolean;
        submissionId?: string;
        deliveryMode?: string;
        error?: string;
      };

      if (!response.ok || !data.accepted) {
        setState({
          kind: "error",
          message: data.error ?? "Unable to send your message. Please try again.",
        });
        return;
      }

      setState({
        kind: "success",
        submissionId: data.submissionId ?? "queued",
        mode: data.deliveryMode,
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setCompany("");
    } catch {
      setState({
        kind: "error",
        message: "Network error. Please check your connection and try again.",
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl rounded-[1.75rem] border border-black/[0.08] bg-white p-6 text-[#161615] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.3)] md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#ebebe7] pb-4">
          <div>
            <p className="font-mono text-[11px] text-[#8a8a85]">Contact</p>
            <h2
              id="contact-modal-title"
              className="mt-1 text-2xl font-medium tracking-[-0.02em]"
            >
              Start a conversation
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close contact dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8a8a85] transition-colors hover:bg-[#efefeb] hover:text-[#161615]"
          >
            <X size={18} />
          </button>
        </div>

        {state.kind === "success" ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2.5 text-[#161615]">
              <CheckCircle2 size={20} />
              <span className="text-[15px] font-medium">Message queued</span>
            </div>
            <p className="text-[14px] leading-relaxed text-[#8a8a85]">
              Your inquiry was accepted and queued for delivery. I usually
              respond within 24 hours.
            </p>
            <p className="font-mono text-[11px] text-[#8a8a85]">
              Ref: {state.submissionId}
              {state.mode ? ` · ${state.mode}` : ""}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 rounded-full bg-[#161615] px-5 py-2.5 text-[13px] font-medium text-white transition-opacity hover:opacity-85"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-[12px] font-medium text-[#8a8a85]">
                  Name
                </span>
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-black/[0.1] bg-[#f5f5f2] px-3.5 py-2.5 text-[14px] text-[#161615] transition-colors focus:border-[#161615] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009dff]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[12px] font-medium text-[#8a8a85]">
                  Email
                </span>
                <input
                  required
                  type="email"
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded-xl border border-black/[0.1] bg-[#f5f5f2] px-3.5 py-2.5 text-[14px] text-[#161615] transition-colors focus:border-[#161615] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009dff]"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[12px] font-medium text-[#8a8a85]">
                Subject
              </span>
              <input
                required
                minLength={3}
                maxLength={120}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Research collaboration or project inquiry"
                className="w-full rounded-xl border border-black/[0.1] bg-[#f5f5f2] px-3.5 py-2.5 text-[14px] text-[#161615] transition-colors focus:border-[#161615] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009dff]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[12px] font-medium text-[#8a8a85]">
                Message
              </span>
              <textarea
                required
                rows={4}
                minLength={10}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a quick note about what you are working on."
                className="w-full resize-none rounded-xl border border-black/[0.1] bg-[#f5f5f2] px-3.5 py-2.5 text-[14px] text-[#161615] transition-colors focus:border-[#161615] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009dff]"
              />
            </label>

            {state.kind === "error" && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-[13px] text-red-900">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
                <span>{state.message}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="font-mono text-[11px] text-[#8a8a85]">
                Validated · Rate limited
              </span>
              <button
                type="submit"
                disabled={state.kind === "submitting"}
                className="rounded-full bg-[#161615] px-6 py-2.5 text-[13px] font-medium text-white transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                {state.kind === "submitting" ? "Sending..." : "Send message"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
