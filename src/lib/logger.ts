import crypto from "crypto";

export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_KEY_PATTERN =
  /password|passwd|pwd|passphrase|token|secret|authorization|cookie|api[-_]?key|signature|emailhash|credential|private[-_]?key|database[-_]?url|redis[-_]?url/i;

const INLINE_SECRET_PATTERNS: RegExp[] = [
  /Bearer\s+[A-Za-z0-9._~+/=-]+/gi,
  /\bsk_(?:live|test)_[A-Za-z0-9]+/g,
  /\bwhsec_[A-Za-z0-9]+/g,
  /\bre_[A-Za-z0-9_]{12,}/g,
  /(?:postgres(?:ql)?|rediss?):\/\/[^\s"'<>]+/gi,
];

function redactString(input: string): string {
  let out = input.length > 500 ? `${input.slice(0, 500)}…` : input;
  for (const pat of INLINE_SECRET_PATTERNS) {
    out = out.replace(pat, "[REDACTED]");
  }
  return out;
}

function getMinLevel(): LogLevel {
  const env = (process.env.LOG_LEVEL || "").toLowerCase();
  if (env === "debug" || env === "info" || env === "warn" || env === "error") {
    return env;
  }
  return process.env.NODE_ENV === "production" ? "info" : "debug";
}

function redact(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[max_depth]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return redactString(value);
  if (typeof value !== "object") return value;
  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactString(value.message || ""),
    };
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => redact(item, depth + 1));
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = SENSITIVE_KEY_PATTERN.test(k) ? "[REDACTED]" : redact(v, depth + 1);
  }
  return out;
}

export function getOrCreateRequestId(request?: Request): string {
  const existing =
    request?.headers.get("x-request-id") ||
    request?.headers.get("x-correlation-id");
  if (existing && /^[a-zA-Z0-9._:-]{6,128}$/.test(existing)) {
    return existing;
  }
  return `req_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

export function logEvent(
  level: LogLevel,
  event: string,
  fields?: Record<string, unknown>
): void {
  if (LEVEL_RANK[level] < LEVEL_RANK[getMinLevel()]) return;
  const entry = {
    ts: new Date().toISOString(),
    level,
    service: "tillu-web",
    event,
    ...(fields ? (redact(fields) as Record<string, unknown>) : {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}
