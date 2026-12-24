"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { demoRequestSchema, type DemoRequestInput } from "@/schemas/forms";
import {
  IS_BOT_CHALLENGE_ENABLED,
  RecaptchaWidget,
} from "@/components/forms/RecaptchaWidget";

export function DemoRequestForm() {
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [challengeReset, setChallengeReset] = useState(0);
  const [serverState, setServerState] = useState<{
    kind: "idle" | "success" | "error";
    message?: string;
    referenceId?: string;
  }>({ kind: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DemoRequestInput>({
    resolver: zodResolver(demoRequestSchema),
    defaultValues: {
      fullName: "",
      businessEmail: "",
      company: "",
      role: "",
      phone: "",
      eventType: "hybrid",
      expectedAttendees: "500-1000",
      targetTimeline: "1-3-months",
      preferredContact: "video-call",
      goals: "",
      companyWebsite: "",
    },
  });

  const onSubmit = async (values: DemoRequestInput) => {
    if (IS_BOT_CHALLENGE_ENABLED && !recaptchaToken && !turnstileToken) {
      setServerState({
        kind: "error",
        message: "Please complete the security verification checkbox before submitting.",
      });
      return;
    }
    setServerState({ kind: "idle" });
    try {
      const res = await fetch("/api/demo-request", {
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
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setServerState({
          kind: "error",
          message:
            data.message || "Unable to submit request. Please check your entries.",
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
      });
      setRecaptchaToken("");
      setTurnstileToken("");
      setChallengeReset((n) => n + 1);
      reset();
    } catch {
      setServerState({
        kind: "error",
        message:
          "Network error occurred. Please email hello@tillu.co.uk or call +44 (0) 23 8097 0305.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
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
          <label htmlFor="demo-fullName" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Full Name *
          </label>
          <input
            id="demo-fullName"
            type="text"
            autoComplete="name"
            placeholder="Hannah Reed"
            className="w-full rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none"
            {...register("fullName")}
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="demo-businessEmail" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Business Email *
          </label>
          <input
            id="demo-businessEmail"
            type="email"
            autoComplete="email"
            placeholder="hannah@organization.co.uk"
            className="w-full rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none"
            {...register("businessEmail")}
          />
          {errors.businessEmail && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.businessEmail.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="demo-company" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Company / Organization *
          </label>
          <input
            id="demo-company"
            type="text"
            autoComplete="organization"
            placeholder="Meridian Events Group"
            className="w-full rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none"
            {...register("company")}
          />
          {errors.company && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.company.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="demo-role" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Job Title
          </label>
          <input
            id="demo-role"
            type="text"
            placeholder="Head of Events"
            className="w-full rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none"
            {...register("role")}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="demo-phone" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Phone Number
          </label>
          <input
            id="demo-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+44 20 7946 0000"
            className="w-full rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="demo-preferredContact" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Preferred Contact Method
          </label>
          <select
            id="demo-preferredContact"
            className="w-full rounded-xl border border-white/14 bg-[#040c21] px-4 py-3 text-sm text-white focus:border-cyan-300/60 focus:outline-none"
            {...register("preferredContact")}
          >
            <option value="video-call">Guided Video Walkthrough</option>
            <option value="email">Email Follow-Up</option>
            <option value="phone">Phone Call</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="demo-eventType" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Event Format *
          </label>
          <select
            id="demo-eventType"
            className="w-full rounded-xl border border-white/14 bg-[#040c21] px-4 py-3 text-sm text-white focus:border-cyan-300/60 focus:outline-none"
            {...register("eventType")}
          >
            <option value="hybrid">Hybrid Event</option>
            <option value="virtual">Virtual Event</option>
            <option value="in-person">In-Person Event</option>
            <option value="trade-show">Trade Show / Expo</option>
            <option value="webinar-series">Webinar Series</option>
            <option value="job-fair">Virtual Job Fair</option>
          </select>
        </div>

        <div>
          <label htmlFor="demo-expectedAttendees" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Expected Attendees *
          </label>
          <select
            id="demo-expectedAttendees"
            className="w-full rounded-xl border border-white/14 bg-[#040c21] px-4 py-3 text-sm text-white focus:border-cyan-300/60 focus:outline-none"
            {...register("expectedAttendees")}
          >
            <option value="under-500">Up to 500 visitors</option>
            <option value="500-1000">500 – 1,000 visitors</option>
            <option value="1000-2000">1,000 – 2,000 visitors</option>
            <option value="2000-plus">2,000+ visitors (Custom)</option>
          </select>
        </div>

        <div>
          <label htmlFor="demo-targetTimeline" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Target Timeline *
          </label>
          <select
            id="demo-targetTimeline"
            className="w-full rounded-xl border border-white/14 bg-[#040c21] px-4 py-3 text-sm text-white focus:border-cyan-300/60 focus:outline-none"
            {...register("targetTimeline")}
          >
            <option value="within-30-days">Within 30 days</option>
            <option value="1-3-months">1 – 3 months</option>
            <option value="3-6-months">3 – 6 months</option>
            <option value="exploring">Exploring options</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="demo-goals" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
          Event Goals &amp; Requirements
        </label>
        <textarea
          id="demo-goals"
          rows={4}
          placeholder="Share any requirements around exhibitor stands, live streaming, Calendly scheduling, OTP access, or mobile app coordination..."
          className="w-full resize-y rounded-xl border border-white/14 bg-[#040c21]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none"
          {...register("goals")}
        />
      </div>

      {serverState.kind === "success" && (
        <div
          role="status"
          className="rounded-2xl border border-cyan-400/35 bg-cyan-950/35 p-5 text-sm text-cyan-100"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
            <div>
              <p className="font-semibold text-white">
                Demo request persisted (Ref:{" "}
                <span className="font-mono">{serverState.referenceId}</span>)
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-cyan-100/85">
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
        className="btn-primary-glow inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold text-white disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Request...
          </>
        ) : (
          <>
            Submit Demo Request
            <ArrowUpRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
