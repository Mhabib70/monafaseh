"use client";

// ============================================================
// DashboardView — «داشبورد» اپ منافسه (طراحی Neon)
//   ۱. هدر با تاریخ امروز + آواتار
//   ۲. حلقهٔ «آمادگی روزانه» (کمان ۲۷۰°) با امتیاز و برچسب وضعیت
//   ۳. سه کارت آمار (محافل / امتیاز / موجودی) با اسپارک‌لاین
//   ۴. نمودار «پیشرفت هفتگی» (مساحتی، ۷ روز اخیر)
//   ۵. کارت «پیشنهاد امروز» + دکمهٔ شناور چالش
//   ۶. تفکیک نوع تلاوت، دسترسی سریع، نشان‌ها، قاریان آنلاین
// ============================================================

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  PlusCircle, LogIn, Mic, Award, Sparkles, Flame, MessageCircle, Crown,
  BookOpen, Coins, Heart, UserCheck, Wallet, BadgeCheck, Lightbulb, Swords,
} from "lucide-react";
import { OnlineUsersList } from "../online-users-list";
import { AdBanner } from "../ad-banner";
import { useNoorStore } from "@/store/noor-store";
import { getCharacterAvatar } from "../noor-avatar";
import { DCard, DBadge } from "@/components/darahim/kit";
import { NRing, NAreaChart, NSpark, NStatCard, fa } from "@/components/darahim/neon";
import { cn } from "@/lib/utils";
import { ArtPattern, ArtLantern, ArtBanner } from "@/components/darahim/quran-art";

/**
 * سری ۷ روزهٔ قطعی (deterministic) بر پایهٔ seed — صرفاً نمایشی
 * تا زمانی که API آمار روزانهٔ واقعی آماده شود. مجموع سری ≈ total.
 */
function weeklySeries(seed: string, total: number): number[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const raw = Array.from({ length: 7 }, (_, i) => {
    h = (h * 1103515245 + 12345) | 0;
    return (Math.abs(h) % 100) + 20 + i * 6;
  });
  const sum = raw.reduce((a, b) => a + b, 0);
  const k = total > 0 ? total / sum : 0.5;
  return raw.map((v) => Math.max(1, Math.round(v * k)));
}

/** برچسب روزهای هفتهٔ شمسی؛ ۷ روز منتهی به امروز */
const WEEKDAY_FA = ["۱ش", "۲ش", "۳ش", "۴ش", "۵ش", "جمعه", "شنبه"]; // getDay(): یکشنبه=0 … شنبه=6
function lastSevenLabels(): string[] {
  const today = new Date().getDay();
  return Array.from({ length: 7 }, (_, i) => WEEKDAY_FA[(today - 6 + i + 14) % 7]);
}

function readinessLabel(v: number): string {
  if (v >= 85) return "عالی";
  if (v >= 65) return "خوب";
  if (v >= 40) return "در مسیر";
  return "شروع کنید";
}

export function DashboardView() {
  const user = useNoorStore((s) => s.user);
  const setProfileUserId = useNoorStore((s) => s.setProfileUserId);
  const setView = useNoorStore((s) => s.setView);

  const [tab, setTab] = useState<"points" | "sessions">("points");

  const noorPoints = user?.stats?.noorPoints ?? 0;
  const sessions = user?.stats?.sessionsAttended ?? 0;
  const credit = user?.creditBalance ?? 0;
  const completion = Math.round(user?.stats?.profileCompletion ?? 0);

  const pointsSeries = useMemo(() => weeklySeries(`${user?.id ?? "guest"}:p`, noorPoints), [user?.id, noorPoints]);
  const sessionsSeries = useMemo(() => weeklySeries(`${user?.id ?? "guest"}:s`, sessions), [user?.id, sessions]);
  const creditSeries = useMemo(() => weeklySeries(`${user?.id ?? "guest"}:c`, credit), [user?.id, credit]);
  const labels = useMemo(() => lastSevenLabels(), []);

  if (!user) return null;

  const readiness = Math.min(
    100,
    Math.round(completion * 0.4 + Math.min(40, sessions * 4) + Math.min(20, noorPoints / 25)),
  );
  const chartData = tab === "points" ? pointsSeries : sessionsSeries;
  const today = new Date().toLocaleDateString("fa-IR", {
    weekday: "long", day: "numeric", month: "long",
  });

  // پیشنهاد امروز — بر پایهٔ وضعیت واقعی حساب کاربر
  const insight =
    completion < 100
      ? `پروفایل شما ${fa(completion)}٪ کامل است؛ تکمیل آن شانس دیده‌شدن شما را در محافل بالا می‌برد.`
      : user.verificationStatus !== "approved"
      ? "با گذراندن آزمون احراز، تیک قاری می‌گیرید و می‌توانید جلسهٔ خصوصی پولی برگزار کنید."
      : "امروز در یک محفل زنده تلاوت کنید یا رقیبی برای چالش پیدا کنید تا امتیاز نورتان بالا برود.";

  const monthLabel = new Date().toLocaleDateString("fa-IR", { month: "long" });
  const typeRows = [
    { label: "تحقیق", color: "#C8F51E", value: user.recitationType === "تحقیق" ? 78 : 22 },
    { label: "ترتیل", color: "#9B7BFF", value: user.recitationType === "ترتیل" ? 78 : 22 },
  ];

  const tiles = [
    { icon: <Flame className="h-5 w-5" />, title: "چالش رقابت", desc: "رقیبی آنلاین پیدا کنید", tint: "#FF6B4A", onClick: () => setView("challenge") },
    { icon: <PlusCircle className="h-5 w-5" />, title: "تشکیل محفل", desc: "محفل تلاوت بسازید", tint: "#9B7BFF", onClick: () => setView("create-session") },
    { icon: <LogIn className="h-5 w-5" />, title: "محافل زنده", desc: "به محفلی بپیوندید", tint: "#C8F51E", onClick: () => setView("sessions") },
    { icon: <MessageCircle className="h-5 w-5" />, title: "تالار گفتگو", desc: "با قاریان گفتگو کنید", tint: "#4D9EFF", onClick: () => setView("lounge") },
    { icon: <BookOpen className="h-5 w-5" />, title: "بلاگ", desc: "یادداشت‌های قاریان", tint: "#FFD666", onClick: () => setView("blog") },
    { icon: <Coins className="h-5 w-5" />, title: "خرید امتیاز", desc: `موجودی: ${fa(credit)}`, tint: "#35C76A", onClick: () => setView("buy-credits") },
    { icon: <Heart className="h-5 w-5" />, title: "حمایت مالی", desc: "کمک به رشد منافسه", tint: "#FF8FA8", onClick: () => setView("donate") },
    { icon: <UserCheck className="h-5 w-5" />, title: "قاریان آنلاین", desc: "جلسه خصوصی با قاریان", tint: "#B9A4FF", onClick: () => setView("masters") },
    ...(user.verificationStatus === "approved"
      ? [{ icon: <Wallet className="h-5 w-5" />, title: "درآمد و تسویه", desc: "درآمد جلسات خصوصی", tint: "#C8F51E", onClick: () => setView("bank-info") }]
      : []),
    {
      icon: <BadgeCheck className="h-5 w-5" />,
      title: user.verificationStatus === "approved" ? "تأییدشده" : "دریافت تیک آبی",
      desc:
        user.verificationStatus === "pending"
          ? "درخواست شما در حال بررسی است"
          : user.verificationStatus === "approved"
          ? "پروفایل شما احراز شده است"
          : "احراز به‌عنوان قاری رنک‌دار",
      tint: "#86BDFF",
      onClick: () => setView("verification"),
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-noor-hero pb-28">
      <div className="mx-auto max-w-[430px] px-5 pt-5">
        {/* ═══ ۱. هدر ═══ */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-[26px] leading-none">داشبورد</h1>
            <p className="mt-2 text-[11.5px] font-medium text-white/55">{today}</p>
          </div>
          <button
            onClick={() => {
              setProfileUserId(null);
              setView("profile");
            }}
            aria-label="پروفایل من"
            className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-lime/60 shadow-[0_0_20px_-4px_rgba(200,245,30,0.6)] transition active:scale-95"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user.avatarUrl || getCharacterAvatar(user.fullName, user.gender)}
              alt={user.fullName}
              className="h-full w-full object-cover"
            />
          </button>
        </header>

        {/* ═══ ۲. حلقهٔ آمادگی روزانه ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative mt-4 flex justify-center"
        >
          <ArtPattern className="absolute -inset-x-5 inset-y-0 opacity-[0.1]" />
          <div aria-hidden className="absolute top-6 h-36 w-36 rounded-full bg-lime/20 blur-[60px]" />
          <NRing value={readiness} size={196} stroke={13} sweep={270}>
            <span className="flex flex-col items-center leading-none">
              <span className="text-[11px] font-bold text-white/60">آمادگی روزانه</span>
              <span className="n-glow-text mt-1.5 text-[64px] font-extrabold tracking-tight">{fa(readiness)}</span>
              <span className="mt-1 text-[13px] font-extrabold text-lime">{readinessLabel(readiness)}</span>
              <svg aria-hidden viewBox="0 0 80 20" className="mt-1.5 h-4 w-20" fill="none">
                <path
                  d="M0 11 H18 L24 3 L31 18 L37 8 L42 11 H80"
                  stroke="#C8F51E"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.8"
                />
              </svg>
            </span>
          </NRing>
        </motion.section>

        {/* ═══ ۳. سه کارت آمار ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
          className="-mt-5 grid grid-cols-3 gap-2.5"
        >
          <NStatCard
            icon={<Mic className="h-4 w-4" />}
            label="محافل"
            value={fa(sessions)}
            unit="حضور"
            tint="#C8F51E"
            onClick={() => setView("sessions")}
            footer={<NSpark data={sessionsSeries} variant="line" />}
          />
          <NStatCard
            icon={<Sparkles className="h-4 w-4" />}
            label="امتیاز نور"
            value={fa(noorPoints)}
            unit="نور"
            tint="#FF6B4A"
            footer={<NSpark data={pointsSeries} variant="area" />}
          />
          <NStatCard
            icon={<Coins className="h-4 w-4" />}
            label="موجودی"
            value={fa(credit)}
            unit="نور"
            tint="#FFB84D"
            onClick={() => setView("buy-credits")}
            footer={<NSpark data={creditSeries} variant="bars" />}
          />
        </motion.section>

        {/* ═══ ۴. پیشرفت هفتگی ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
          className="n-glass mt-3 p-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[15px]">پیشرفت هفتگی</h2>
            <div className="flex rounded-full border border-white/10 bg-white/[0.05] p-0.5">
              {(
                [
                  { key: "points", label: "امتیاز" },
                  { key: "sessions", label: "محافل" },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-extrabold transition",
                    tab === t.key ? "bg-lime text-ink shadow-[0_0_16px_-2px_rgba(200,245,30,0.5)]" : "text-white/55",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3">
            <NAreaChart data={chartData} labels={labels} />
          </div>
        </motion.section>

        {/* ═══ ۵. پیشنهاد امروز + دکمهٔ شناور چالش ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
          className="relative mt-3"
        >
          <div className="n-glass flex items-start gap-3 p-4 pl-24">
            <ArtLantern className="h-14 w-auto shrink-0" />
            <div className="min-w-0">
              <h3 className="text-[13.5px]">پیشنهاد امروز</h3>
              <p className="mt-1 text-[11.5px] leading-[1.9] text-white/60">{insight}</p>
            </div>
          </div>
          <button
            onClick={() => setView("challenge")}
            aria-label="چالش جدید"
            className="absolute -top-5 left-3 flex flex-col items-center gap-1 transition active:scale-95"
          >
            <span className="n-cta grid h-[52px] w-[52px] place-items-center rounded-full">
              <Swords className="h-6 w-6" />
            </span>
            <span className="rounded-full bg-lime px-2 py-0.5 text-[9px] font-extrabold text-ink">چالش جدید</span>
          </button>
        </motion.section>

        {/* ═══ ۶. تفکیک نوع تلاوت ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.22 }}
          className="mt-3"
        >
          <DCard tone="white" className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="d-section-title">بر اساس نوع تلاوت</h3>
              <DBadge tone="lemon">{user.recitationType}</DBadge>
            </div>
            <p className="mt-0.5 text-[10.5px] text-white/45">{monthLabel}</p>
            <div className="mt-3 space-y-3.5">
              {typeRows.map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{row.label}</span>
                    <span className="text-white/50">٪{fa(row.value)}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${row.value}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: row.color, boxShadow: `0 0 12px ${row.color}99` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </DCard>
        </motion.div>

        {/* ═══ ۷. دسترسی سریع ═══ */}
        <div className="mb-3 mt-6 flex items-center justify-between px-1">
          <h2 className="d-section-title">دسترسی سریع</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {tiles.map((t, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 + i * 0.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={t.onClick}
              className="n-glass p-4 text-right"
            >
              <span
                className="mb-3 grid h-11 w-11 place-items-center rounded-2xl border"
                style={{
                  color: t.tint,
                  background: `linear-gradient(155deg, ${t.tint}2B, ${t.tint}10)`,
                  borderColor: `${t.tint}45`,
                }}
              >
                {t.icon}
              </span>
              <span className="block text-sm font-extrabold">{t.title}</span>
              <span className="mt-0.5 block text-[10.5px] text-white/50">{t.desc}</span>
            </motion.button>
          ))}
        </div>

        {/* ═══ ۸. تکمیل پروفایل ═══ */}
        {user.stats?.profileCompletion < 100 && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onClick={() => setView("auth")}
            className="d-card-lime mt-4 flex w-full items-center gap-3 p-4 text-right"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-lime">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">تکمیل پروفایل</span>
                <span className="text-xs font-black">٪{fa(user.stats.profileCompletion)}</span>
              </span>
              <span className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-ink/20">
                <motion.span
                  className="block h-full rounded-full bg-ink"
                  initial={{ width: 0 }}
                  animate={{ width: `${user.stats.profileCompletion}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </span>
            </span>
          </motion.button>
        )}

        {/* ═══ ۹. نشان‌ها ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-4"
        >
          <DCard tone="white" className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
                <Crown className="h-4 w-4 text-[#FFD666]" />
                نشان‌های شما
              </h2>
              <DBadge tone="mint">{fa(user.stats?.badges?.length ?? 0)} از ۱۲</DBadge>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(user.stats?.badges ?? []).map((b) => (
                <div
                  key={b.id}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 text-ink"
                  style={{ background: b.color }}
                >
                  <span className="text-xs">
                    {b.icon === "star" ? "⭐" : b.icon === "moon" ? "🌙" : b.icon === "mic" ? "🎙" : "✨"}
                  </span>
                  <span className="text-[11px] font-extrabold">{b.title}</span>
                </div>
              ))}
              {["قاری ماه", "نور افروز", "قاری تجوید", "محفل‌ساز"].map((t) => (
                <div
                  key={t}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-white/20 bg-white/[0.04] px-2.5 py-1"
                >
                  <span className="text-[10px]">🔒</span>
                  <span className="text-[11px] font-bold text-white/45">{t}</span>
                </div>
              ))}
            </div>
          </DCard>
        </motion.div>

        {/* ═══ ۱۰. قاریان آنلاین ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-4"
        >
          <OnlineUsersList limit={5} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="mt-6"
        >
          <AdBanner slot="dashboard-bottom" size="rectangle" />
        </motion.div>
        <ArtBanner kind="quran" height={120} className="mt-6" />
      </div>
    </div>
  );
}
