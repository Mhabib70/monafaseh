"use client";

// ============================================================
// Neon UI — اجزای بصری طراحی جدید منافسه
//   NRing       حلقهٔ پیشرفت درخشان (کامل یا کمان ۲۷۰°)
//   NAreaChart  نمودار مساحتی منحنی با نقطهٔ هایلایت
//   NSpark      اسپارک‌لاین / میله‌های کوچک برای کارت‌های آمار
//   NStatCard   کارت آمار شیشه‌ای با آیکون لیمویی
// ============================================================

import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const fa = (n: number) => n.toLocaleString("fa-IR");
const LIME = "#C8F51E";

/* ─────────────────────────── حلقهٔ پیشرفت ─────────────────────────── */

export function NRing({
  value,
  size = 120,
  stroke = 10,
  sweep = 360,
  className,
  children,
}: {
  value: number; // 0..100
  size?: number;
  stroke?: number;
  sweep?: 360 | 270;
  className?: string;
  children?: ReactNode;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const arc = (C * sweep) / 360;
  const rotate = sweep === 360 ? -90 : 90 + (360 - sweep) / 2;
  const fill = Math.max(0.001, (arc * v) / 100);

  return (
    <div
      dir="ltr"
      className={cn("relative grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible" style={{ transform: `rotate(${rotate}deg)` }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${C}`}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={LIME}
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ strokeDasharray: `0.001 ${C}` }}
          animate={{ strokeDasharray: `${fill} ${C}` }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          style={{ filter: "drop-shadow(0 0 7px rgba(200,245,30,0.65))" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/* ─────────────────────────── مسیر منحنی ─────────────────────────── */

type Pt = [number, number];

function smoothPath(pts: Pt[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]}`;
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ─────────────────────────── نمودار مساحتی ─────────────────────────── */

export function NAreaChart({
  data,
  labels,
  className,
}: {
  data: number[];
  labels: string[];
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const W = 320;
  const H = 156;
  const padL = 26;
  const padR = 16;
  const top = 22;
  const bottom = 128;

  const rawMax = Math.max(...data, 1);
  const step = Math.max(1, Math.ceil(rawMax / 4));
  const yMax = step * 4;

  const n = data.length;
  const xs = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, n - 1);
  const ys = (v: number) => bottom - (v / yMax) * (bottom - top);
  const pts: Pt[] = data.map((v, i) => [xs(i), ys(v)]);

  const line = smoothPath(pts);
  const area = `${line} L ${xs(n - 1).toFixed(1)} ${bottom} L ${xs(0).toFixed(1)} ${bottom} Z`;
  const last = pts[pts.length - 1];
  const bubbleX = Math.min(W - 22, Math.max(22, last[0]));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("h-auto w-full overflow-visible", className)}
      role="img"
      aria-label="نمودار پیشرفت هفتگی"
    >
      <defs>
        <linearGradient id={`fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={LIME} stopOpacity="0.42" />
          <stop offset="100%" stopColor={LIME} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* خطوط راهنما */}
      {[0, 1, 2, 3, 4].map((i) => {
        const y = bottom - (i * (bottom - top)) / 4;
        return (
          <g key={i}>
            <line x1={padL} x2={W - padR + 4} y1={y} y2={y} stroke="rgba(255,255,255,0.07)" strokeDasharray="3 5" />
            <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="8.5" fill="rgba(244,246,234,0.45)">
              {fa(i * step)}
            </text>
          </g>
        );
      })}

      {/* ناحیه + خط */}
      <motion.path d={area} fill={`url(#fill-${uid})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.2 }} />
      <motion.path
        d={line}
        fill="none"
        stroke={LIME}
        strokeWidth="2.4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
        style={{ filter: "drop-shadow(0 0 6px rgba(200,245,30,0.55))" }}
      />

      {/* نقاط */}
      {pts.slice(0, -1).map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="2.2" fill={LIME} opacity="0.85" />
      ))}

      {/* نقطهٔ هایلایت (امروز) */}
      <circle cx={last[0]} cy={last[1]} r="9" fill={LIME} opacity="0.18" />
      <circle cx={last[0]} cy={last[1]} r="4.6" fill={LIME} stroke="#0E1008" strokeWidth="1.5" />
      <g transform={`translate(${bubbleX}, ${Math.max(10, last[1] - 20)})`}>
        <rect x="-15" y="-9" width="30" height="17" rx="8.5" fill={LIME} />
        <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0E1008">
          {fa(data[data.length - 1])}
        </text>
      </g>

      {/* برچسب روزها */}
      {labels.map((l, i) => (
        <text
          key={i}
          x={xs(i)}
          y={H - 8}
          textAnchor="middle"
          fontSize="9"
          fontWeight={i === n - 1 ? 800 : 500}
          fill={i === n - 1 ? LIME : "rgba(244,246,234,0.5)"}
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

/* ─────────────────────────── اسپارک‌لاین / میله‌ها ─────────────────────────── */

export function NSpark({
  data,
  variant = "line",
  className,
}: {
  data: number[];
  variant?: "line" | "area" | "bars";
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const W = 84;
  const H = 30;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const span = Math.max(1, max - min);
  const n = data.length;

  if (variant === "bars") {
    const bw = W / (n * 1.6);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-7 w-full", className)} aria-hidden>
        {data.map((v, i) => {
          const h = Math.max(3, ((v - min) / span) * (H - 4) + 3);
          const x = (i * (W - bw)) / Math.max(1, n - 1);
          return (
            <rect
              key={i}
              x={x}
              y={H - h}
              width={bw}
              height={h}
              rx={bw / 2}
              fill={i === n - 1 ? LIME : "rgba(200,245,30,0.45)"}
            />
          );
        })}
      </svg>
    );
  }

  const pts: Pt[] = data.map((v, i) => [
    (i * (W - 4)) / Math.max(1, n - 1) + 2,
    H - 3 - ((v - min) / span) * (H - 8),
  ]);
  const line = smoothPath(pts);
  const area = `${line} L ${pts[n - 1][0]} ${H} L ${pts[0][0]} ${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-7 w-full", className)} aria-hidden>
      {variant === "area" && (
        <>
          <defs>
            <linearGradient id={`sp-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B4A" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FF6B4A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#sp-${uid})`} />
        </>
      )}
      <path
        d={line}
        fill="none"
        stroke={variant === "area" ? "#FF6B4A" : LIME}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ─────────────────────────── کارت آمار ─────────────────────────── */

export function NStatCard({
  icon,
  label,
  value,
  unit,
  footer,
  tint = LIME,
  className,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  unit?: string;
  footer?: ReactNode;
  tint?: string;
  className?: string;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cn("n-glass flex min-w-0 flex-col p-3 text-right", onClick && "transition active:scale-[0.97]", className)}
      style={{ borderColor: `${tint}2E` }}
    >
      <span className="flex items-center justify-between">
        <span className="text-[10.5px] font-bold text-muted-foreground">{label}</span>
        <span className="grid h-6 w-6 place-items-center" style={{ color: tint }}>
          {icon}
        </span>
      </span>
      <span className="mt-2 flex items-baseline gap-1">
        <span className="text-[24px] font-extrabold leading-none tracking-tight">{value}</span>
        {unit && <span className="text-[10px] font-bold text-muted-foreground">{unit}</span>}
      </span>
      {footer && <span className="mt-2 block">{footer}</span>}
    </Tag>
  );
}
