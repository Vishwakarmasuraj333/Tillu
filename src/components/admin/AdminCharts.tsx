"use client";

import { motion } from "motion/react";
import { BarChart3, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface BarPoint {
  label: string;
  value: number;
  color?: string;
}

export function RealBarChart({
  title,
  subtitle,
  points,
  dark = false,
  emptyLabel = "No recorded data yet",
}: {
  title: string;
  subtitle?: string;
  points: BarPoint[];
  dark?: boolean;
  emptyLabel?: string;
}) {
  const maxVal = Math.max(1, ...points.map((p) => p.value));
  const total = points.reduce((s, p) => s + p.value, 0);
  const hasAny = total > 0;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300",
        dark
          ? "border-white/[0.08] bg-[#0B1730]/90 text-slate-100 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.6)] hover:border-[#48D8FF]/25"
          : "border-slate-200 bg-white text-slate-900 shadow-sm hover:border-blue-200 hover:shadow-md"
      )}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <BarChart3 className={cn("h-4 w-4", dark ? "text-[#48D8FF]" : "text-blue-600")} />
            {title}
          </h3>
          {subtitle && (
            <p className={cn("mt-0.5 text-xs", dark ? "text-slate-400" : "text-slate-600")}>
              {subtitle}
            </p>
          )}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold",
            dark
              ? "border border-[#48D8FF]/20 bg-[#48D8FF]/10 text-[#48D8FF]"
              : "bg-blue-50 text-blue-700"
          )}
        >
          {total.toLocaleString()} total
        </span>
      </div>

      {!hasAny ? (
        <div
          className={cn(
            "flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-xs",
            dark
              ? "border-white/10 bg-white/[0.02] text-slate-400"
              : "border-slate-300 bg-slate-50 text-slate-600"
          )}
        >
          <Inbox className="h-5 w-5 opacity-60" />
          <span>{emptyLabel}</span>
        </div>
      ) : (
        <div className="relative flex h-48 items-end gap-2.5 pt-6 sm:gap-3">
          {/* subtle horizontal guide lines */}
          <div className="pointer-events-none absolute inset-x-0 top-6 bottom-6 flex flex-col justify-between">
            {[0, 1, 2].map((g) => (
              <div
                key={g}
                className={cn(
                  "h-px w-full",
                  dark ? "bg-white/[0.05]" : "bg-slate-200/70"
                )}
              />
            ))}
          </div>
          {points.map((p, idx) => {
            const pct = p.value > 0 ? Math.max(8, Math.round((p.value / maxVal) * 100)) : 0;
            const share = total > 0 ? Math.round((p.value / total) * 100) : 0;
            return (
              <div
                key={p.label}
                title={`${p.label}: ${p.value} (${share}%)`}
                className="group/bar relative z-10 flex flex-1 flex-col items-center gap-2"
              >
                <span
                  className={cn(
                    "font-mono text-[11px] font-semibold transition-colors",
                    dark
                      ? "text-cyan-300 group-hover/bar:text-white"
                      : "text-blue-700 group-hover/bar:text-blue-900"
                  )}
                >
                  {p.value}
                </span>
                <div
                  className={cn(
                    "flex h-32 w-full items-end overflow-hidden rounded-lg p-[1px]",
                    dark ? "bg-white/[0.04]" : "bg-slate-100"
                  )}
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${pct}%` }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "w-full rounded-t-md transition-shadow duration-300 group-hover/bar:shadow-[0_0_16px_rgba(72,216,255,0.45)]",
                      p.color ||
                        "bg-gradient-to-t from-[#287BFF] via-[#3B9EFF] to-[#48D8FF]"
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "w-full truncate text-center text-[10.5px] font-medium",
                    dark ? "text-slate-400" : "text-slate-600"
                  )}
                >
                  {p.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function RealBreakdownList({
  title,
  subtitle,
  items,
  dark = false,
  emptyLabel = "No records available yet",
}: {
  title: string;
  subtitle?: string;
  items: { label: string; count: number }[];
  dark?: boolean;
  emptyLabel?: string;
}) {
  const total = items.reduce((s, i) => s + i.count, 0);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-5 transition-all duration-300",
        dark
          ? "border-white/[0.08] bg-[#0B1730]/90 text-slate-100 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.6)] hover:border-[#48D8FF]/25"
          : "border-slate-200 bg-white text-slate-900 shadow-sm hover:border-blue-200 hover:shadow-md"
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          {subtitle && (
            <p className={cn("mt-0.5 text-xs", dark ? "text-slate-400" : "text-slate-600")}>
              {subtitle}
            </p>
          )}
        </div>
        {total > 0 && (
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold",
              dark
                ? "border border-white/10 bg-white/[0.04] text-slate-300"
                : "bg-slate-100 text-slate-700"
            )}
          >
            {items.length} groups
          </span>
        )}
      </div>

      {total === 0 ? (
        <div
          className={cn(
            "flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-xs",
            dark
              ? "border-white/10 bg-white/[0.02] text-slate-400"
              : "border-slate-300 bg-slate-50 text-slate-600"
          )}
        >
          <Inbox className="h-5 w-5 opacity-60" />
          <span>{emptyLabel}</span>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => {
            const pct = Math.round((item.count / total) * 100);
            return (
              <div key={item.label} className="group/row">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium capitalize">{item.label}</span>
                  <span className={cn("font-mono text-[11px]", dark ? "text-slate-400" : "text-slate-500")}>
                    <strong className={dark ? "text-white" : "text-slate-900"}>
                      {item.count}
                    </strong>{" "}
                    · {pct}%
                  </span>
                </div>
                <div
                  className={cn(
                    "h-2 w-full overflow-hidden rounded-full",
                    dark ? "bg-white/[0.06]" : "bg-slate-100"
                  )}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-[#287BFF] via-[#7772FF] to-[#48D8FF] transition-shadow group-hover/row:shadow-[0_0_12px_rgba(72,216,255,0.45)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
