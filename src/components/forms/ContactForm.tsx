"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { contactFormSchema, type ContactFormInput } from "@/schemas/forms";
import {
  IS_BOT_CHALLENGE_ENABLED,
  RecaptchaWidget,
} from "@/components/forms/RecaptchaWidget";

interface ContactFormProps {
  source?: "contact_page" | "home_footer" | "pricing_page";
}

export function ContactForm({ source = "contact_page" }: ContactFormProps) {
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [challengeReset, setChallengeReset] = useState(0);
  const [serverState, setServerState] = useState<{
    kind: "idle" | "success" | "error";
    message?: string;
    referenceId?: string;
    emailStatus?: string;
  }>({ kind: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      source,
      companyWebsite: "",
    },
  });

  const onSubmit = async (values: ContactFormInput) => {
    if (IS_BOT_CHALLENGE_ENABLED && !recaptchaToken && !turnstileToken) {
      setServerState({
        kind: "error",
        message: "Please complete the security verification checkbox before submitting.",
      });
      return;
    }
    setServerState({ kind: "idle" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          recaptchaToken: recaptchaToken || undefined,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        emailStatus?: string;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setServerState({
          kind: "error",
          message:
            data.message || "Please verify your details and try submitting again.",
        });
        setRecaptchaToken("");
        setTurnstileToken("");
        setChallengeReset((n) => n + 1);
        return;
      }
      setServerState({
        kind: "success",
        message: data.message,
        referenceId: data.id,
        emailStatus: data.emailStatus,
      });
      setRecaptchaToken("");
      setTurnstileToken("");
      setChallengeReset((n) => n + 1);
      reset({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        source,
        companyWebsite: "",
      });
    } catch {
      setServerState({
        kind: "error",
        message:
          "Network error while sending your enquiry. Please email hello@tillu.co.uk directly.",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >
      {/* Anti-spam honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("companyWebsite")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
          >
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            className="w-full rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition focus:border-cyan-300/60 focus:outline-none"
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
          >
            Business Email *
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.co.uk"
            className="w-full rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition focus:border-cyan-300/60 focus:outline-none"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-phone"
            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
          >
            Phone
          </label>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+44 (0) 23 8097 0305"
            className="w-full rounded-xl border border-white/14 bg-[#071426]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition focus:border-[#48D8FF]/60 focus:outline-none"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
          >
            Subject *
          </label>
          <input
            id="contact-subject"
            type="text"
            placeholder="Hybrid conference inquiry for Q3"
            className="w-full rounded-xl border border-white/14 bg-[#071426]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition focus:border-[#48D8FF]/60 focus:outline-none"
            {...register("subject")}
          />
          {errors.subject && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.subject.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          placeholder="Tell us about your event format, approximate audience size and preferred timeline..."
          className="w-full resize-y rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition focus:border-cyan-300/60 focus:outline-none"
          {...register("message")}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-rose-300" role="alert">
            {errors.message.message}
          </p>
        )}
      </div>

      {serverState.kind === "success" && (
        <div
          role="status"
          className="rounded-2xl border border-cyan-400/35 bg-cyan-950/35 p-4 text-sm text-cyan-100"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
            <div>
              <p className="font-semibold text-white">
                Enquiry saved (Ref: <span className="font-mono">{serverState.referenceId}</span>)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-cyan-100/85">
                {serverState.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {serverState.kind === "error" && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-400/35 bg-rose-950/35 p-4 text-sm text-rose-100"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
            <p className="text-xs leading-relaxed">{serverState.message}</p>
          </div>
        </div>
      )}

      <RecaptchaWidget
        theme="dark"
        resetSignal={challengeReset}
        onToken={(provider, tok) => {
          if (provider === "recaptcha") setRecaptchaToken(tok);
          else setTurnstileToken(tok);
        }}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#FFC400] px-9 py-3.5 text-sm font-bold text-[#2A0557] shadow-[0_12px_30px_-8px_rgba(255,196,0,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffd033] disabled:opacity-60 sm:w-auto"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
        {isSubmitting ? (
          <>
            <Loader2 className="relative z-10 h-4 w-4 animate-spin" />
            <span className="relative z-10">Sending Enquiry...</span>
          </>
        ) : (
          <>
            <span className="relative z-10">Submit</span>
            <Send className="relative z-10 h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
