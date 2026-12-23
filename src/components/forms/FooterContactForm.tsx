"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export function FooterContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "idle" | "ok" | "err";
    text?: string;
  }>({ kind: "idle" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        }),
      });
      const json = (await res.json()) as { ok?: boolean; id?: string; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          kind: "err",
          text: json.message || "Please check name, valid email and message (12+ chars).",
        });
        return;
      }
      setFeedback({
        kind: "ok",
        text: `Saved (Ref: ${json.id}). External email forwarding requires RESEND_API_KEY.`,
      });
      setName("");
      setEmail("");
      setMessage("");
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
          className="w-full rounded-xl border border-white/14 bg-[#071426]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#48D8FF]/60 focus:outline-none"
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
          className="w-full rounded-xl border border-white/14 bg-[#071426]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#48D8FF]/60 focus:outline-none"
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
          className="w-full resize-none rounded-xl border border-white/14 bg-[#071426]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#48D8FF]/60 focus:outline-none"
        />
      </div>

      {feedback.kind === "ok" && (
        <p className="flex items-start gap-2 text-[11px] text-[#48D8FF]" role="status">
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
        className="btn-primary-glow inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Request Demo
      </button>
    </form>
  );
}
