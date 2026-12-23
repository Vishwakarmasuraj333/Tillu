"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { newsletterSchema, type NewsletterInput } from "@/schemas/forms";

export function NewsletterForm({ source = "homepage" }: { source?: string }) {
  const [status, setStatus] = useState<{
    kind: "idle" | "success" | "error";
    message?: string;
  }>({ kind: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", source, companyWebsite: "" },
  });

  const onSubmit = async (values: NewsletterInput) => {
    setStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setStatus({
          kind: "error",
          message: data.message || "Could not subscribe. Please try again.",
        });
        return;
      }
      setStatus({
        kind: "success",
        message: data.message || "Thank you for subscribing.",
      });
      reset({ email: "", source, companyWebsite: "" });
    } catch {
      setStatus({
        kind: "error",
        message: "Network error. Please try again shortly.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-xl" noValidate>
      {/* Anti-spam honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("companyWebsite")}
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor={`newsletter-${source}`} className="sr-only">
            Email address
          </label>
          <input
            id={`newsletter-${source}`}
            type="email"
            placeholder="Enter your business email"
            autoComplete="email"
            className="w-full rounded-full border border-cyan-400/20 bg-[#050e24]/85 px-5 py-3.5 text-sm text-white placeholder:text-slate-400 transition focus:border-cyan-300/60 focus:outline-none"
            {...register("email")}
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary-glow inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Subscribing
            </>
          ) : (
            <>
              Subscribe
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {errors.email && (
        <p className="mt-2.5 text-left text-xs text-rose-300" role="alert">
          {errors.email.message}
        </p>
      )}
      {status.kind === "success" && (
        <p
          className="mt-3 flex items-center gap-2 text-left text-xs text-cyan-300"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {status.message}
        </p>
      )}
      {status.kind === "error" && (
        <p className="mt-2.5 text-left text-xs text-rose-300" role="alert">
          {status.message}
        </p>
      )}
    </form>
  );
}
