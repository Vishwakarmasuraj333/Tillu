"use client";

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
  const hasAny = points.some((p) => p.value > 0);

  return (
    <div
      className={cn(
        "rounded-2xl border p-5",
        dark
          ? "border-slate-800 bg-[#0B1730] text-slate-100"
          : "border-slate-200 bg-white text-slate-900 shadow-sm"
      )}
    >
      <div className="mb-5">
        <h3 className="text-sm font-semibold">{title}</h3>
        {subtitle && (
          <p className={cn("mt-0.5 text-xs", dark ? "text-slate-400" : "text-slate-500")}>
            {subtitle}
          </p>
        )}
      </div>

      {!hasAny ? (
        <div
          className={cn(
            "flex h-44 items-center justify-center rounded-xl border border-dashed text-xs",
            dark
              ? "border-slate-700 text-slate-400"
              : "border-slate-200 text-slate-500"
          )}
        >
          {emptyLabel}
        </div>
      ) : (
        <div className="flex h-44 items-end gap-3 pt-4">
          {points.map((p) => {
            const pct = Math.max(6, Math.round((p.value / maxVal) * 100));
            return (
              <div
                key={p.label}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <span
                  className={cn(
                    "font-mono text-[11px] font-semibold",
                    dark ? "text-cyan-300" : "text-blue-700"
                  )}
                >
                  {p.value}
                </span>
                <div
                  className={cn(
                    "flex h-28 w-full items-end overflow-hidden rounded-lg",
                    dark ? "bg-slate-900/70" : "bg-slate-100"
                  )}
                >
                  <div
                    className={cn(
                      "w-full rounded-t-lg transition-all duration-500",
                      p.color ||
                        "bg-gradient-to-t from-[#287BFF] to-[#48D8FF]"
                    )}
                    style={{ height: `${p.value > 0 ? pct : 0}%` }}
                  />
                </div>
                <span
                  className={cn(
                    "w-full truncate text-center text-[11px]",
                    dark ? "text-slate-400" : "text-slate-600"
                  )}
                  title={p.label}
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
        "rounded-2xl border p-5",
        dark
          ? "border-slate-800 bg-[#0B1730] text-slate-100"
          : "border-slate-200 bg-white text-slate-900 shadow-sm"
      )}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold">{title}</h3>
        {subtitle && (
          <p className={cn("mt-0.5 text-xs", dark ? "text-slate-400" : "text-slate-500")}>
            {subtitle}
          </p>
        )}
      </div>

      {total === 0 ? (
        <div
          className={cn(
            "flex h-44 items-center justify-center rounded-xl border border-dashed text-xs",
            dark
              ? "border-slate-700 text-slate-400"
              : "border-slate-200 text-slate-500"
          )}
        >
          {emptyLabel}
        </div>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const pct = Math.round((item.count / total) * 100);
            return (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium capitalize">{item.label}</span>
                  <span className={dark ? "text-slate-400" : "text-slate-500"}>
                    <strong className={dark ? "text-white" : "text-slate-900"}>
                      {item.count}
                    </strong>{" "}
                    ({pct}%)
                  </span>
                </div>
                <div
                  className={cn(
                    "h-2 w-full overflow-hidden rounded-full",
                    dark ? "bg-slate-800" : "bg-slate-100"
                  )}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#287BFF] to-[#48D8FF] transition-all duration-500"
                    style={{ width: `${pct}%` }}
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
