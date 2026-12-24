"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  IS_BOT_CHALLENGE_ENABLED,
  RecaptchaWidget,
} from "@/components/forms/RecaptchaWidget";

export function FooterContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [challengeReset, setChallengeReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "idle" | "ok" | "err";
    text?: string;
  }>({ kind: "idle" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (IS_BOT_CHALLENGE_ENABLED && !recaptchaToken && !turnstileToken) {
      setFeedback({
        kind: "err",
        text: "Please complete the security verification checkbox before submitting.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ kind: "idle" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject: "Footer Contact Enquiry",
          message,
          source: "home_footer",
          companyWebsite: "",
          recaptchaToken: recaptchaToken || undefined,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; id?: string; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          kind: "err",
          text: json.message || "Please check name, valid email and message (12+ chars).",
        });
        setChallengeReset((n) => n + 1);
        setRecaptchaToken("");
        setTurnstileToken("");
        return;
      }
      setFeedback({
        kind: "ok",
        text: `Thank you — enquiry received (Ref: ${json.id}).`,
      });
      setName("");
      setEmail("");
      setMessage("");
      setRecaptchaToken("");
      setTurnstileToken("");
      setChallengeReset((n) => n + 1);
    } catch {
      setFeedback({ kind: "err", text: "Network error. Please retry." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="footer-name" className="sr-only">
          Name
        </label>
        <input
          id="footer-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="w-full rounded-md border border-white/20 bg-white px-4 py-2.5 text-sm text-[#190134] placeholder:text-slate-500 focus:border-[#FFC400] focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="footer-email" className="sr-only">
          Email
        </label>
        <input
          id="footer-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-md border border-white/20 bg-white px-4 py-2.5 text-sm text-[#190134] placeholder:text-slate-500 focus:border-[#FFC400] focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="footer-message" className="sr-only">
          Message
        </label>
        <textarea
          id="footer-message"
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message"
          className="w-full resize-none rounded-md border border-white/20 bg-white px-4 py-2.5 text-sm text-[#190134] placeholder:text-slate-500 focus:border-[#FFC400] focus:outline-none"
        />
      </div>

      <RecaptchaWidget
        theme="dark"
        size="compact"
        resetSignal={challengeReset}
        onToken={(provider, tok) => {
          if (provider === "recaptcha") setRecaptchaToken(tok);
          else setTurnstileToken(tok);
        }}
      />

      {feedback.kind === "ok" && (
        <p className="flex items-start gap-2 text-[11px] text-[#FFC400]" role="status">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{feedback.text}</span>
        </p>
      )}
      {feedback.kind === "err" && (
        <p className="text-[11px] text-rose-300" role="alert">
          {feedback.text}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#FFC400] px-5 py-2.5 text-sm font-bold text-[#190134] shadow-[0_10px_24px_-10px_rgba(255,196,0,0.65)] transition hover:-translate-y-0.5 hover:bg-[#ffd033] disabled:opacity-60"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Request Demo
      </button>
    </form>
  );
}
