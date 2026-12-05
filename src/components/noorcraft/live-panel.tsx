"use client";

// ============================================================
// LivePanel — پنل «محفل زنده» (الهام از صفحهٔ Live Run اپ مرجع)
//   • قاب تایمر بزرگ با مدت محفل (ساعت:دقیقه:ثانیه)
//   • شبکهٔ کارت‌های آمار (شنوندگان، ظرفیت، نور، نوع تلاوت، سوره…)
//   • دکمهٔ گردِ بزرگ و درخشان برای اقدام اصلی
//   • نوار «برای خروج بکشید» پایین پنل
// ============================================================

import { useEffect, useState, type ReactNode } from "react";
import { ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const fa = (n: number | string) => (typeof n === "number" ? n.toLocaleString("fa-IR") : n);
const pad = (n: number) => String(n).padStart(2, "0");

/** مدت سپری‌شده از startedAt (در صورت معتبر نبودن، از لحظهٔ ورود) */
export function useElapsed(startedAt?: number | string | null) {
  const [mountedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const started = startedAt ? new Date(startedAt).getTime() : NaN;
  const valid = Number.isFinite(started) && started <= now && now - started < 12 * 3600_000;
  const sec = Math.max(0, Math.floor((now - (valid ? started : mountedAt)) / 1000));
  const toFa = (v: number) => pad(v).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
  return {
    sec,
    parts: [toFa(Math.floor(sec / 3600)), toFa(Math.floor((sec % 3600) / 60)), toFa(sec % 60)],
  };
}

export interface LiveStat {
  label: string;
  value: string | number;
  unit?: string;
  icon: ReactNode;
  tint?: string;
}

export function LivePanel({
  startedAt,
  stats,
  primary,
  finish,
  className,
}: {
  startedAt?: number | string | null;
  stats: LiveStat[];
  primary: { icon: ReactNode; label: string; onClick: () => void; busy?: boolean };
  finish: { label: string; onClick: () => void; disabled?: boolean };
  className?: string;
}) {
  const { parts } = useElapsed(startedAt);

  return (
    <section className={cn("n-glass overflow-hidden !rounded-[1.8rem] p-3.5", className)}>
      {/* قاب تایمر */}
      <div className="relative mx-auto flex flex-col items-center rounded-2xl border border-lime/40 bg-black/50 px-4 py-3.5 shadow-[0_0_34px_-10px_rgba(200,245,30,0.55),inset_0_0_24px_rgba(200,245,30,0.05)]">
        <span className="text-[10.5px] font-bold text-white/55">مدت محفل</span>
        <span
          dir="ltr"
          className="n-glow-text mt-1 flex items-center gap-1.5 text-[44px] font-extrabold leading-none text-white"
          aria-live="off"
        >
          {parts.map((p, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-lime/70">:</span>}
              <span>{p}</span>
            </span>
          ))}
        </span>
        <span className="mt-2 flex items-center gap-1.5 text-[10px] font-extrabold text-lime">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime shadow-[0_0_8px_#C8F51E]" />
          در حال برگزاری
        </span>
      </div>

      {/* کارت‌های آمار + دکمهٔ اصلی */}
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {stats.slice(0, 2).map((s) => (
          <StatTile key={s.label} s={s} />
        ))}
        {stats.slice(2, 3).map((s) => (
          <StatTile key={s.label} s={s} />
        ))}

        {stats.slice(3, 4).map((s) => (
          <StatTile key={s.label} s={s} />
        ))}

        <div className="grid place-items-center">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={primary.onClick}
            disabled={primary.busy}
            aria-label={primary.label}
            className="n-cta relative grid h-[76px] w-[76px] place-items-center rounded-full disabled:opacity-60"
          >
            <span aria-hidden className="absolute -inset-2 rounded-full border border-lime/30" />
            {primary.icon}
          </motion.button>
        </div>

        {stats.slice(4, 5).map((s) => (
          <StatTile key={s.label} s={s} />
        ))}
      </div>

      <p className="mt-2 text-center text-[10.5px] font-bold text-white/55">{primary.label}</p>

      {/* خروج */}
      <button
        onClick={finish.onClick}
        disabled={finish.disabled}
        className="mx-auto mt-3 flex flex-col items-center gap-0.5 text-[10.5px] font-bold text-white/55 transition hover:text-lime disabled:opacity-40"
      >
        <ChevronUp className="h-4 w-4" />
        {finish.label}
      </button>
    </section>
  );
}

function StatTile({ s }: { s: LiveStat }) {
  const tint = s.tint ?? "#C8F51E";
  return (
    <div
      className="flex min-w-0 flex-col rounded-2xl border bg-white/[0.04] p-2.5 text-right"
      style={{ borderColor: `${tint}2E` }}
    >
      <span className="flex items-center justify-between">
        <span className="truncate text-[10px] font-bold text-white/50">{s.label}</span>
        <span className="shrink-0" style={{ color: tint }}>
          {s.icon}
        </span>
      </span>
      <span className="mt-2 flex items-baseline gap-1 truncate">
        <span className="truncate text-[17px] font-extrabold leading-none">{fa(s.value)}</span>
        {s.unit && <span className="text-[9.5px] font-bold text-white/45">{s.unit}</span>}
      </span>
    </div>
  );
}
