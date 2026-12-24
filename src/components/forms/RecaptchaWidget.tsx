"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          theme?: "light" | "dark";
          size?: "normal" | "compact";
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
        }
      ) => number;
      reset: (widgetId?: number) => void;
    };
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

export const IS_RECAPTCHA_WIDGET_CONFIGURED = Boolean(RECAPTCHA_SITE_KEY);
export const IS_TURNSTILE_WIDGET_CONFIGURED =
  !RECAPTCHA_SITE_KEY && Boolean(TURNSTILE_SITE_KEY);
export const IS_BOT_CHALLENGE_ENABLED = Boolean(
  RECAPTCHA_SITE_KEY || TURNSTILE_SITE_KEY
);

function loadScriptOnce(id: string, src: string, onLoad: () => void) {
  const existing = document.getElementById(id) as HTMLScriptElement | null;
  if (existing) {
    if (existing.dataset.loaded === "true") onLoad();
    else existing.addEventListener("load", onLoad, { once: true });
    return;
  }
  const s = document.createElement("script");
  s.id = id;
  s.src = src;
  s.async = true;
  s.defer = true;
  s.addEventListener(
    "load",
    () => {
      s.dataset.loaded = "true";
      onLoad();
    },
    { once: true }
  );
  document.head.appendChild(s);
}

/**
 * Real Google reCAPTCHA v2 ("I'm not a robot") or Cloudflare Turnstile widget.
 * Renders nothing fake when neither site key is configured in .env.local.
 */
export function RecaptchaWidget({
  theme = "dark",
  size = "normal",
  resetSignal = 0,
  onToken,
}: {
  theme?: "light" | "dark";
  size?: "normal" | "compact";
  resetSignal?: number;
  onToken: (provider: "recaptcha" | "turnstile", token: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const recaptchaWidgetId = useRef<number | null>(null);
  const turnstileWidgetId = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY && !TURNSTILE_SITE_KEY) return;
    let cancelled = false;

    if (RECAPTCHA_SITE_KEY) {
      const mount = () => {
        if (cancelled || !containerRef.current || !window.grecaptcha) return;
        window.grecaptcha.ready(() => {
          if (cancelled || !containerRef.current || recaptchaWidgetId.current !== null) return;
          recaptchaWidgetId.current = window.grecaptcha!.render(containerRef.current, {
            sitekey: RECAPTCHA_SITE_KEY,
            theme,
            size,
            callback: (tok) => onTokenRef.current("recaptcha", tok),
            "expired-callback": () => onTokenRef.current("recaptcha", ""),
            "error-callback": () => onTokenRef.current("recaptcha", ""),
          });
        });
      };
      loadScriptOnce(
        "tillu-google-recaptcha-js",
        "https://www.google.com/recaptcha/api.js?render=explicit",
        mount
      );
      return () => {
        cancelled = true;
      };
    }

    if (TURNSTILE_SITE_KEY) {
      const mount = () => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        if (turnstileWidgetId.current !== null) return;
        turnstileWidgetId.current = window.turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme,
          callback: (tok) => onTokenRef.current("turnstile", tok),
          "expired-callback": () => onTokenRef.current("turnstile", ""),
          "error-callback": () => onTokenRef.current("turnstile", ""),
        });
      };
      loadScriptOnce(
        "tillu-turnstile-js",
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
        mount
      );
      return () => {
        cancelled = true;
        if (turnstileWidgetId.current && window.turnstile) {
          try {
            window.turnstile.remove(turnstileWidgetId.current);
          } catch {
            // ignore
          }
          turnstileWidgetId.current = null;
        }
      };
    }
  }, [theme, size]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (recaptchaWidgetId.current !== null && window.grecaptcha) {
      try {
        window.grecaptcha.reset(recaptchaWidgetId.current);
      } catch {
        // ignore
      }
    }
    if (turnstileWidgetId.current && window.turnstile) {
      try {
        window.turnstile.reset(turnstileWidgetId.current);
      } catch {
        // ignore
      }
    }
  }, [resetSignal]);

  if (!RECAPTCHA_SITE_KEY && !TURNSTILE_SITE_KEY) {
    return null;
  }

  return (
    <div className="pt-1">
      <div
        ref={containerRef}
        className="overflow-x-auto [color-scheme:normal]"
        aria-label={RECAPTCHA_SITE_KEY ? "Google reCAPTCHA verification" : "Security verification"}
      />
    </div>
  );
}
