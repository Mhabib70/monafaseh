"use client";

// ============================================================
// Quran Art — وکتورهای SVG قرآنی منافسه (سبک Neon)
// همه‌ی تصاویر اورجینال و کاملاً وکتوری‌اند (بدون فایل تصویر خارجی):
//   مسجد · قرآن روی رحل · میکروفن با هالهٔ اسلیمی · فانوس · جام
//   گفتگو · طومار و قلم · سکه · مهر تأیید · قلب · الگوی ستارهٔ هشت‌پر
// ============================================================

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const L = "#C8F51E"; // لیمویی نئونی
const D = "#0F130A"; // مشکی سبز
const D2 = "#161B0D";

type ArtProps = { className?: string; style?: CSSProperties };

/** ستارهٔ هشت‌پر (دو مربع چرخیده) */
function Star8({ cx, cy, r, stroke = L, fill = "none", sw = 1.4, op = 1 }: {
  cx: number; cy: number; r: number; stroke?: string; fill?: string; sw?: number; op?: number;
}) {
  const s = r * Math.SQRT2;
  return (
    <g opacity={op} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round">
      <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} />
      <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} transform={`rotate(45 ${cx} ${cy})`} />
    </g>
  );
}

/** درخشش چهارپر */
function Sparkle({ x, y, s = 4, op = 0.9 }: { x: number; y: number; s?: number; op?: number }) {
  return (
    <path
      d={`M${x} ${y - s} L${x + s * 0.25} ${y - s * 0.25} L${x + s} ${y} L${x + s * 0.25} ${y + s * 0.25} L${x} ${y + s} L${x - s * 0.25} ${y + s * 0.25} L${x - s} ${y} L${x - s * 0.25} ${y - s * 0.25} Z`}
      fill={L}
      opacity={op}
    />
  );
}

/** هلال */
function Crescent({ x, y, k = 1, op = 1 }: { x: number; y: number; k?: number; op?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${k})`}
      d="M6 -16 A18 18 0 1 0 6 16 A14 14 0 1 1 6 -16 Z"
      fill={L}
      opacity={op}
    />
  );
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`g-${id}`} cx="50%" cy="55%" r="55%">
        <stop offset="0%" stopColor={L} stopOpacity="0.38" />
        <stop offset="100%" stopColor={L} stopOpacity="0" />
      </radialGradient>
      <filter id={`f-${id}`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

const base = { fill: D2, stroke: L, strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/* ───────────────────────── مسجد ───────────────────────── */
export function ArtMosque({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 320 200" className={className} style={style} fill="none" role="img" aria-label="مسجد">
      <Defs id="mosque" />
      <ellipse cx="160" cy="118" rx="150" ry="88" fill="url(#g-mosque)" />
      <Sparkle x={34} y={40} s={5} /><Sparkle x={290} y={78} s={4} op={0.7} /><Sparkle x={84} y={20} s={3} op={0.6} />
      <Sparkle x={236} y={24} s={3.5} op={0.8} />
      <Crescent x={268} y={44} k={0.9} />
      <g filter="url(#f-mosque)">
        {/* مناره‌ها */}
        {[71, 249].map((cx) => (
          <g key={cx} {...base}>
            <rect x={cx - 6} y={84} width={12} height={88} />
            <rect x={cx - 10} y={104} width={20} height={5} rx={1.5} />
            <path d={`M${cx - 7} 84 L${cx} 58 L${cx + 7} 84 Z`} />
            <path d={`M${cx} 58 V46`} />
            <rect x={cx - 2} y={118} width={4} height={10} rx={2} fill={L} stroke="none" opacity={0.8} />
          </g>
        ))}
        {/* تالارهای کناری */}
        <g {...base}>
          <path d="M84 172 V152 C84 134 108 134 108 152 V172 Z" />
          <path d="M212 172 V152 C212 134 236 134 236 152 V172 Z" />
        </g>
        {/* تالار اصلی + گنبد */}
        <g {...base}>
          <rect x={108} y={136} width={104} height={36} />
          <path d="M118 136 C118 78 202 78 202 136 Z" />
          <path d="M160 96 V76" />
          <circle cx={160} cy={74} r={3} fill={L} />
        </g>
        <Crescent x={160} y={60} k={0.5} />
        <path d="M148 172 V154 C148 138 172 138 172 154 V172 Z" fill={L} opacity={0.88} />
        {[118, 130, 190, 202].map((x) => (
          <path key={x} d={`M${x - 3.5} 162 V156 a3.5 3.5 0 0 1 7 0 V162 Z`} fill={L} opacity={0.7} />
        ))}
        <path d="M10 172 H310" stroke={L} strokeWidth={1.4} opacity={0.35} strokeLinecap="round" />
      </g>
      <Star8 cx={160} cy={116} r={11} sw={1} op={0.55} />
    </svg>
  );
}

/* ───────────────────── قرآن روی رحل ───────────────────── */
export function ArtQuran({ className, style }: ArtProps) {
  const rays = [-155, -130, -108, -90, -72, -50, -25];
  return (
    <svg viewBox="0 0 320 200" className={className} style={style} fill="none" role="img" aria-label="قرآن روی رحل">
      <Defs id="quran" />
      <ellipse cx="160" cy="112" rx="140" ry="84" fill="url(#g-quran)" />
      {rays.map((a) => {
        const r = (a * Math.PI) / 180;
        return (
          <line
            key={a}
            x1={160 + Math.cos(r) * 46} y1={122 + Math.sin(r) * 46}
            x2={160 + Math.cos(r) * 98} y2={122 + Math.sin(r) * 98}
            stroke={L} strokeWidth={1.4} strokeLinecap="round" strokeDasharray="2 7" opacity={0.7}
          />
        );
      })}
      <Star8 cx={160} cy={40} r={13} sw={1.4} />
      <Star8 cx={160} cy={40} r={6} sw={1} op={0.7} />
      <Sparkle x={70} y={46} s={4} /><Sparkle x={256} y={52} s={5} /><Sparkle x={36} y={110} s={3} op={0.6} /><Sparkle x={290} y={116} s={3} op={0.6} />
      <g filter="url(#f-quran)">
        <g {...base}>
          <path d="M160 130 C140 118 110 116 84 122 V168 C110 162 140 164 160 176 Z" />
          <path d="M160 130 C180 118 210 116 236 122 V168 C210 162 180 164 160 176 Z" />
        </g>
        <path d="M80 126 V174 C108 168 138 170 160 182 C182 170 212 168 240 174 V126" stroke={L} strokeWidth={1} opacity={0.45} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} stroke={L} strokeWidth={1.2} strokeLinecap="round" opacity={0.5}>
            <path d={`M96 ${134 + i * 6.5} C112 ${131 + i * 6.5} 130 ${132 + i * 6.5} 148 ${139 + i * 6.5}`} />
            <path d={`M224 ${134 + i * 6.5} C208 ${131 + i * 6.5} 190 ${132 + i * 6.5} 172 ${139 + i * 6.5}`} />
          </g>
        ))}
        <path d="M122 184 L200 198 M200 184 L122 198" stroke={L} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
      </g>
    </svg>
  );
}

/* ───────────── میکروفن با هالهٔ اسلیمی ───────────── */
export function ArtMic({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} fill="none" role="img" aria-label="میکروفن تلاوت">
      <Defs id="mic" />
      <circle cx="100" cy="104" r="92" fill="url(#g-mic)" />
      <circle cx="100" cy="104" r="86" stroke={L} strokeOpacity={0.25} strokeDasharray="2 7" strokeWidth={1.4} />
      <Star8 cx={100} cy={104} r={78} sw={1} op={0.38} />
      <circle cx="100" cy="104" r="62" stroke="rgba(255,255,255,0.08)" />
      <Crescent x={100} y={20} k={0.55} />
      <Sparkle x={26} y={60} s={4} /><Sparkle x={176} y={150} s={4} op={0.7} /><Sparkle x={170} y={52} s={3} op={0.6} />
      <g filter="url(#f-mic)">
        <rect x={82} y={62} width={36} height={58} rx={18} {...base} strokeWidth={2} />
        {[78, 90, 102].map((y) => (
          <path key={y} d={`M90 ${y} H110`} stroke={L} strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
        ))}
        <path d="M70 102 a30 30 0 0 0 60 0" stroke={L} strokeWidth={2} strokeLinecap="round" />
        <path d="M100 132 V150 M84 150 H116" stroke={L} strokeWidth={2.2} strokeLinecap="round" />
        <path d="M54 88 q-10 14 0 28 M42 80 q-16 22 0 44" stroke={L} strokeWidth={1.8} strokeLinecap="round" opacity={0.75} />
        <path d="M146 88 q10 14 0 28 M158 80 q16 22 0 44" stroke={L} strokeWidth={1.8} strokeLinecap="round" opacity={0.75} />
      </g>
    </svg>
  );
}

/* ───────────────────────── فانوس ───────────────────────── */
export function ArtLantern({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 200" className={className} style={style} fill="none" role="img" aria-label="فانوس">
      <Defs id="lantern" />
      <ellipse cx="60" cy="92" rx="56" ry="72" fill="url(#g-lantern)" />
      <Sparkle x={14} y={40} s={4} /><Sparkle x={106} y={74} s={3.5} op={0.7} /><Sparkle x={100} y={150} s={3} op={0.6} />
      <g filter="url(#f-lantern)">
        <path d="M60 0 V22" stroke={L} strokeWidth={1.6} strokeLinecap="round" />
        <circle cx="60" cy="24" r="3" fill={L} />
        <path d="M40 42 L60 28 L80 42 Z" {...base} />
        <path d="M42 44 H78 C92 68 92 100 78 124 H42 C28 100 28 68 42 44 Z" {...base} />
        <ellipse cx="60" cy="84" rx="14" ry="30" fill={L} opacity={0.22} />
        <path d="M50 110 V76 C50 56 70 56 70 76 V110 Z" fill={L} opacity={0.4} stroke={L} strokeWidth={1.4} />
        <path d="M52 44 C46 70 46 100 52 124 M68 44 C74 70 74 100 68 124" stroke={L} strokeWidth={1} opacity={0.5} />
        <rect x={36} y={124} width={48} height={8} rx={3} {...base} />
        <path d="M42 132 L50 152 H70 L78 132 Z" {...base} />
        <path d="M60 152 V164" stroke={L} strokeWidth={1.6} strokeLinecap="round" />
        <circle cx="60" cy="168" r="3.5" fill={L} />
      </g>
    </svg>
  );
}

/* ───────────────────────── جام ───────────────────────── */
export function ArtTrophy({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} fill="none" role="img" aria-label="جام رقابت">
      <Defs id="trophy" />
      <circle cx="100" cy="100" r="92" fill="url(#g-trophy)" />
      <Star8 cx={100} cy={100} r={84} sw={1} op={0.22} />
      <Sparkle x={30} y={46} s={5} /><Sparkle x={172} y={40} s={4} op={0.8} /><Sparkle x={178} y={140} s={3.5} op={0.6} />
      <path d="M38 150 C14 120 18 78 40 52" stroke={L} strokeWidth={1.4} strokeDasharray="3 6" strokeLinecap="round" opacity={0.55} />
      <path d="M162 150 C186 120 182 78 160 52" stroke={L} strokeWidth={1.4} strokeDasharray="3 6" strokeLinecap="round" opacity={0.55} />
      <g filter="url(#f-trophy)">
        <path d="M62 56 H138 V90 C138 118 120 134 100 134 C80 134 62 118 62 90 Z" {...base} />
        <path d="M62 66 H46 C46 92 54 100 66 102 M138 66 H154 C154 92 146 100 134 102" stroke={L} strokeWidth={1.8} strokeLinecap="round" />
        <rect x={93} y={134} width={14} height={20} {...base} />
        <path d="M70 172 H130 L122 154 H78 Z" {...base} />
        <Crescent x={98} y={92} k={0.85} />
        <Star8 cx={116} cy={80} r={6} sw={1.1} />
      </g>
    </svg>
  );
}

/* ───────────────────────── گفتگو ───────────────────────── */
export function ArtChat({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 200 160" className={className} style={style} fill="none" role="img" aria-label="تالار گفتگو">
      <Defs id="chat" />
      <ellipse cx="100" cy="82" rx="96" ry="66" fill="url(#g-chat)" />
      <Sparkle x={24} y={30} s={4} /><Sparkle x={178} y={116} s={4} op={0.7} />
      <g filter="url(#f-chat)">
        <path d="M100 22 H166 a18 18 0 0 1 18 18 V64 a18 18 0 0 1 -18 18 H156 L146 98 L140 82 H100 a18 18 0 0 1 -18 -18 V40 a18 18 0 0 1 18 -18 Z" {...base} />
        {[112, 133, 154].map((x) => <circle key={x} cx={x} cy={52} r={4.5} fill={L} />)}
        <path d="M34 66 H92 a18 18 0 0 1 18 18 V104 a18 18 0 0 1 -18 18 H64 L50 136 L46 122 H34 a18 18 0 0 1 -18 -18 V84 a18 18 0 0 1 18 -18 Z" fill={L} fillOpacity={0.14} stroke={L} strokeWidth={1.6} strokeLinejoin="round" />
        <Crescent x={40} y={94} k={0.6} />
        <path d="M60 88 H88 M60 100 H80" stroke={L} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
      </g>
    </svg>
  );
}

/* ───────────────────── طومار و قلم ───────────────────── */
export function ArtScroll({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 200 160" className={className} style={style} fill="none" role="img" aria-label="طومار و قلم">
      <Defs id="scroll" />
      <ellipse cx="100" cy="82" rx="94" ry="66" fill="url(#g-scroll)" />
      <Sparkle x={22} y={40} s={4} /><Sparkle x={184} y={22} s={3.5} op={0.7} />
      <g filter="url(#f-scroll)">
        <rect x={42} y={26} width={104} height={98} rx={4} {...base} />
        <rect x={36} y={18} width={116} height={14} rx={7} fill={L} fillOpacity={0.2} stroke={L} strokeWidth={1.6} />
        <rect x={36} y={118} width={116} height={14} rx={7} fill={L} fillOpacity={0.2} stroke={L} strokeWidth={1.6} />
        <Star8 cx={94} cy={52} r={9} sw={1.2} />
        {[72, 83, 94, 105].map((y, i) => (
          <path key={y} d={`M56 ${y} H${i === 3 ? 100 : 132}`} stroke={L} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
        ))}
        <path d="M160 126 L178 54 L186 56 L168 128 Z" fill={L} stroke={L} strokeWidth={1} strokeLinejoin="round" />
        <path d="M160 126 L158 138 L168 128 Z" fill={D} stroke={L} strokeWidth={1.2} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/* ───────────────────────── سکه ───────────────────────── */
export function ArtCoins({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 200 160" className={className} style={style} fill="none" role="img" aria-label="سکه‌های نور">
      <Defs id="coins" />
      <ellipse cx="100" cy="86" rx="94" ry="64" fill="url(#g-coins)" />
      <Sparkle x={30} y={36} s={5} /><Sparkle x={170} y={30} s={4} op={0.8} /><Sparkle x={176} y={118} s={3} op={0.6} />
      <g filter="url(#f-coins)">
        {[116, 92, 68].map((y) => (
          <g key={y}>
            <path d={`M54 ${y} V${y + 12} A46 14 0 0 0 146 ${y + 12} V${y} A46 14 0 0 1 54 ${y} Z`} {...base} />
            <ellipse cx={100} cy={y} rx={46} ry={14} fill={L} fillOpacity={0.14} stroke={L} strokeWidth={1.6} />
          </g>
        ))}
        <path d="M112 62 a8 8 0 1 0 0 12 a6 6 0 1 1 0 -12 Z" fill={L} transform="translate(-14 -2)" />
        <Star8 cx={108} cy={68} r={4} sw={1} />
      </g>
    </svg>
  );
}

/* ───────────────────────── مهر تأیید ───────────────────────── */
export function ArtSeal({ className, style }: ArtProps) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12 - Math.PI / 2;
    const r = i % 2 === 0 ? 64 : 55;
    return `${80 + Math.cos(a) * r},${80 + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 160 160" className={className} style={style} fill="none" role="img" aria-label="مهر تأیید">
      <Defs id="seal" />
      <circle cx="80" cy="80" r="76" fill="url(#g-seal)" />
      <Sparkle x={16} y={32} s={4} /><Sparkle x={146} y={124} s={4} op={0.7} />
      <g filter="url(#f-seal)">
        <polygon points={pts} fill={L} fillOpacity={0.14} stroke={L} strokeWidth={1.6} strokeLinejoin="round" />
        <circle cx="80" cy="80" r="40" fill={L} />
        <circle cx="80" cy="80" r="45" stroke={L} strokeOpacity={0.5} strokeDasharray="2 5" />
        <path d="M62 82 L76 96 L100 66" stroke={D} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/* ───────────────────────── قلب ───────────────────────── */
export function ArtHeart({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 160 160" className={className} style={style} fill="none" role="img" aria-label="حمایت">
      <Defs id="heart" />
      <circle cx="80" cy="82" r="76" fill="url(#g-heart)" />
      <Star8 cx={80} cy={82} r={68} sw={1} op={0.28} />
      <Sparkle x={20} y={34} s={4} /><Sparkle x={142} y={44} s={4} op={0.8} /><Sparkle x={134} y={132} s={3} op={0.6} />
      <g filter="url(#f-heart)">
        <path d="M80 122 C26 86 40 40 80 64 C120 40 134 86 80 122 Z" fill={L} fillOpacity={0.18} stroke={L} strokeWidth={2} strokeLinejoin="round" />
        <Crescent x={80} y={86} k={0.8} />
      </g>
    </svg>
  );
}

/* ───────────── الگوی ستارهٔ هشت‌پر (پس‌زمینه) ───────────── */
export function ArtPattern({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={cn("pointer-events-none", className)}
      style={{
        WebkitMaskImage: "radial-gradient(70% 80% at 50% 45%, black 20%, transparent 100%)",
        maskImage: "radial-gradient(70% 80% at 50% 45%, black 20%, transparent 100%)",
      }}
      width="100%"
      height="100%"
    >
      <defs>
        <pattern id="star-pattern" width="46" height="46" patternUnits="userSpaceOnUse">
          <g stroke={L} strokeWidth="0.9" fill="none">
            <rect x="9" y="9" width="28" height="28" />
            <rect x="9" y="9" width="28" height="28" transform="rotate(45 23 23)" />
            <circle cx="23" cy="23" r="5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#star-pattern)" />
    </svg>
  );
}

/* ───────────── جداکنندهٔ تزئینی ───────────── */
export function ArtDivider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 16" className={cn("h-3 w-40", className)} fill="none" aria-hidden>
      <path d="M0 8 H78 M122 8 H200" stroke={L} strokeOpacity={0.35} strokeWidth={1} />
      <Star8 cx={100} cy={8} r={6} sw={1.2} />
      <circle cx={84} cy={8} r={1.6} fill={L} /><circle cx={116} cy={8} r={1.6} fill={L} />
    </svg>
  );
}

/* ───────────── بنر تصویری بالای صفحات ───────────── */
const ARTS = {
  mosque: ArtMosque, quran: ArtQuran, mic: ArtMic, lantern: ArtLantern, trophy: ArtTrophy,
  chat: ArtChat, scroll: ArtScroll, coins: ArtCoins, seal: ArtSeal, heart: ArtHeart,
} as const;

export type ArtKind = keyof typeof ARTS;

export function ArtBanner({
  kind,
  height = 150,
  className,
}: {
  kind: ArtKind;
  height?: number;
  className?: string;
}) {
  const Art = ARTS[kind];
  return (
    <div className={cn("relative mx-auto flex w-full items-center justify-center overflow-hidden", className)} aria-hidden>
      <ArtPattern className="absolute inset-0 opacity-[0.16]" />
      <Art className="relative w-auto" style={{ height }} />
    </div>
  );
}
