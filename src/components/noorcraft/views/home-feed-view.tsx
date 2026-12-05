"use client";

// ============================================================
// HomeFeedView — صفحهٔ خانهٔ اپ منافسه (طراحی Neon)
//   ۱. سلام شخصی + زنگ دعوت‌ها
//   ۲. هیرو: آواتار بزرگ با محو‌شدگی + کارت شیشه‌ایِ حلقهٔ وضعیت
//   ۳. «هدف امروز» با مسیر نئونی
//   ۴. سه کارت آمار (موجودی / امتیاز / محافل)
//   ۵. دکمهٔ بزرگ لیمویی «شروع تلاوت»
//   ۶. کاشی‌های دسترسی، محفل بعدی، قاریان آنلاین، محافل زنده، بلاگ
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus, Mic, Swords, Wallet, Radio, BookOpen, ChevronLeft, ArrowLeft,
  Trophy, Coins, Sparkles, Users, Flag, CalendarDays,
} from "lucide-react";
import { useNoorStore } from "@/store/noor-store";
import { useToast } from "@/hooks/use-toast";
import { InvitationBell } from "../invitation-bell";
import { getCharacterAvatar } from "../noor-avatar";
import { VerifiedName } from "../verified-badge";
import { qariBadgeLabel } from "@/lib/noorcraft/constants";
import { DCard, DButton, DBadge, DSectionHeader, DQuickRow } from "@/components/darahim/kit";
import { NRing, fa } from "@/components/darahim/neon";
import { ArtPattern, ArtMic, ArtBanner, ArtLantern } from "@/components/darahim/quran-art";

interface OnlineUser {
  id: string;
  fullName: string;
  avatarColor: string;
  avatarUrl: string | null;
  gender?: string | null;
  qariRank?: string | null;
  recitationType?: string | null;
}

interface LiveRoom {
  id: string;
  title?: string;
  name?: string;
  hostName?: string;
  hostAvatarColor?: string;
  attendees?: number;
  capacity?: number;
}

interface UpcomingSession {
  id: string;
  title: string;
  hostName: string;
  startedAt: number;
  attendees: number;
  capacity: number;
  status: string;
}

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  imageUrl?: string | null;
  likes: number;
  views?: number;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "صبح بخیر";
  if (h >= 12 && h < 14) return "ظهر بخیر";
  if (h >= 14 && h < 19) return "عصر بخیر";
  return "شب بخیر";
}

/** چند روز مانده تا timestamp — به فارسی */
function daysLeft(ts: number): string | null {
  const diff = ts - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  if (days >= 1) return `${fa(days)} روز مانده`;
  if (hours >= 1) return `${fa(hours)} ساعت مانده`;
  return "همین حالا";
}

function dateTile(ts: number) {
  const d = new Date(ts);
  const month = d.toLocaleDateString("fa-IR", { month: "short" });
  const day = fa(d.getDate());
  return { month, day };
}

export function HomeFeedView() {
  const user = useNoorStore((s) => s.user);
  const setView = useNoorStore((s) => s.setView);
  const setProfileUserId = useNoorStore((s) => s.setProfileUserId);
  const setActiveSession = useNoorStore((s) => s.setActiveSession);
  const { toast } = useToast();

  const [online, setOnline] = useState<OnlineUser[]>([]);
  const [rooms, setRooms] = useState<LiveRoom[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingSession | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [joining, setJoining] = useState<string | null>(null);

  // ── پول‌تو‌رفرش (لمسی) ──
  const [pull, setPull] = useState(0);
  const touchY = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 0) touchY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (touchY.current === null || refreshing) return;
    const dy = e.touches[0].clientY - touchY.current;
    if (dy > 0 && window.scrollY <= 0) setPull(Math.min(90, dy * 0.45));
  };
  const onTouchEnd = () => {
    touchY.current = null;
    if (pull > 55 && !refreshing) {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try { navigator.vibrate(12); } catch {}
      }
      loadAll(true);
    }
    setPull(0);
  };

  const loadAll = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const [u, r, s, b] = await Promise.all([
        fetch("/api/users/online", { cache: "no-store" }).then((x) => x.json()).catch(() => null),
        fetch("/api/public/live-rooms", { cache: "no-store" }).then((x) => x.json()).catch(() => null),
        fetch("/api/sessions", { cache: "no-store" }).then((x) => x.json()).catch(() => null),
        fetch("/api/blog", { cache: "no-store" }).then((x) => x.json()).catch(() => null),
      ]);
      if (u?.ok) setOnline(u.online ?? []);
      if (r?.ok) setRooms(r.liveRooms ?? []);
      if (s?.ok) {
        const list: UpcomingSession[] = s.sessions ?? [];
        const next = list
          .filter((x) => x.status === "open" || x.status === "live")
          .sort((a, b2) => (a.startedAt || 0) - (b2.startedAt || 0))[0];
        setUpcoming(next ?? null);
      }
      if (b?.ok) setPosts((b.posts ?? []).slice(0, 3));
    } catch {}
    finally {
      setLoading(false);
      if (showSpinner) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAll(true);
  }, [loadAll]);

  async function joinRoom(id: string) {
    setJoining(id);
    try {
      const res = await fetch(`/api/sessions/${id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const d = await res.json();
      if (!d.ok) throw new Error(d.error || "خطا در پیوستن");
      const detail = await fetch(`/api/sessions/${id}`, { cache: "no-store" }).then((x) => x.json());
      if (detail.ok) {
        setActiveSession(detail.session);
        setView("session-room");
      } else {
        setView("sessions");
      }
    } catch (e: unknown) {
      toast({
        title: "خطا در پیوستن",
        description: e instanceof Error ? e.message : "دوباره تلاش کنید",
        variant: "destructive",
      });
    } finally {
      setJoining(null);
    }
  }

  const openProfile = (id: string) => {
    setProfileUserId(id);
    setView("profile");
  };

  // ── اسکلتون بارگذاری ──
  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-noor-hero px-5 pt-6 pb-28">
        <div className="h-3 w-20 animate-pulse rounded bg-white/10" />
        <div className="mt-3 h-9 w-40 animate-pulse rounded-lg bg-white/10" />
        <div className="mt-8 h-56 animate-pulse rounded-[1.6rem] bg-white/[0.06]" />
        <div className="mt-4 h-28 animate-pulse rounded-[1.6rem] bg-white/[0.06]" />
        <div className="mt-4 grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-3xl bg-white/[0.06]" />
          ))}
        </div>
        <div className="mt-5 h-14 animate-pulse rounded-full bg-lime/20" />
      </div>
    );
  }

  const firstName = user?.fullName?.split(" ")[0] ?? "قاری";
  const credit = user?.creditBalance ?? 0;
  const noorPoints = user?.stats?.noorPoints ?? 0;
  const attended = user?.stats?.sessionsAttended ?? 0;
  const completion = Math.round(user?.stats?.profileCompletion ?? 0);
  const heroSrc = user?.avatarUrl || getCharacterAvatar(user?.fullName ?? "", user?.gender);
  const rankLabel =
    user?.verificationStatus === "approved" ? qariBadgeLabel(user?.qariRank) : "قاری";

  return (
    <div
      className="relative min-h-[calc(100vh-4rem)] bg-noor-hero pb-28"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* نوار پول‌تو‌رفرش */}
      {pull > 0 && (
        <div className="flex items-center justify-center pt-3 text-xs font-bold text-muted-foreground">
          <span className="inline-block transition-transform" style={{ transform: `rotate(${pull * 3}deg)` }}>
            ↻
          </span>{" "}
          {pull > 55 ? "رها کنید تا به‌روزرسانی شود" : "برای به‌روزرسانی بکشید"}
        </div>
      )}

      <ArtPattern className="absolute inset-x-0 top-0 h-[420px] opacity-[0.12]" />

      {/* ═══ ۱. سلام شخصی ═══ */}
      <header className="relative z-10 flex items-start justify-between px-5 pt-5">
        <div>
          <p className="text-[13px] font-medium text-white/70">{greeting()}</p>
          <h1 className="mt-1.5 flex items-center gap-2 text-[38px] leading-none">
            <VerifiedName
              name={firstName}
              verified={user?.verificationStatus === "approved"}
              className="font-extrabold"
            />
            <span className="animate-wave text-[30px]">👋</span>
          </h1>
          <p className="mt-2.5 text-[12px] text-white/60">آماده‌ای امروز بهتر از دیروز تلاوت کنی؟</p>
        </div>
        <InvitationBell />
      </header>

      {/* ═══ ۲. هیرو: آواتار + کارت وضعیت ═══ */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative mt-3 h-[268px]"
      >
        {/* آواتار بزرگ دایره‌ای با حلقه‌های مداری نئونی */}
        <div className="absolute left-2 top-3 h-[212px] w-[212px]">
          <div aria-hidden className="absolute inset-0 rounded-full bg-lime/25 blur-[64px]" />
          <svg aria-hidden viewBox="0 0 212 212" className="absolute inset-0 h-full w-full" fill="none">
            <circle cx="106" cy="106" r="102" stroke="rgba(200,245,30,0.22)" strokeWidth="1" />
            <circle
              cx="106" cy="106" r="102"
              stroke="#C8F51E" strokeWidth="2" strokeLinecap="round"
              strokeDasharray="110 531"
              transform="rotate(-62 106 106)"
              style={{ filter: "drop-shadow(0 0 6px rgba(200,245,30,0.8))" }}
            />
            <circle cx="106" cy="106" r="90" stroke="rgba(255,255,255,0.07)" strokeDasharray="2 7" strokeWidth="1.5" />
          </svg>
          <div className="absolute inset-[18px] overflow-hidden rounded-full border-2 border-lime/70 shadow-[0_0_44px_-6px_rgba(200,245,30,0.6)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroSrc} alt={user?.fullName ?? ""} className="h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </div>
          <span className="n-glass absolute bottom-3 left-1 grid h-10 w-10 place-items-center !rounded-full text-lime">
            <Mic className="h-[18px] w-[18px]" />
          </span>
        </div>

        {/* کارت وضعیت شیشه‌ای */}
        <button
          onClick={() => {
            setProfileUserId(null);
            setView("profile");
          }}
          className="n-glass absolute bottom-0 right-5 flex w-[63%] items-center gap-3 p-3.5 text-right transition active:scale-[0.98]"
          style={{ borderColor: "rgba(200,245,30,0.22)" }}
          aria-label="وضعیت پروفایل"
        >
          <NRing value={completion} size={86} stroke={8}>
            <span className="flex flex-col items-center leading-none">
              <span className="text-[19px] font-extrabold">{fa(completion)}٪</span>
              <span className="mt-1 text-[8.5px] font-bold text-white/50">پروفایل</span>
            </span>
          </NRing>
          <span className="min-w-0 flex-1 space-y-2.5">
            <span className="flex items-center gap-1 text-[10px] font-extrabold tracking-wide text-lime">
              <Sparkles className="h-3 w-3" /> وضعیت من
            </span>
            <span className="block">
              <span className="block text-[9.5px] font-bold text-white/45">رتبه</span>
              <span className="mt-0.5 block truncate text-[13px] font-extrabold">{rankLabel}</span>
            </span>
            <span className="block">
              <span className="block text-[9.5px] font-bold text-white/45">امتیاز نور</span>
              <span className="mt-0.5 block text-[13px] font-extrabold">{fa(noorPoints)}</span>
            </span>
          </span>
        </button>
      </motion.section>

      <div className="space-y-4 px-5">
        {/* ═══ ۳. هدف امروز ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          <button
            onClick={() => setView(upcoming ? "sessions" : "create-session")}
            className="n-glass relative block w-full overflow-hidden p-4 text-right transition active:scale-[0.98]"
          >
            {/* مسیر نئونی تزئینی */}
            <svg
              aria-hidden
              viewBox="0 0 160 100"
              className="absolute -left-2 top-0 h-full w-[52%] opacity-90"
              fill="none"
            >
              {[20, 45, 70].map((y) => (
                <line key={y} x1="0" x2="160" y1={y} y2={y} stroke="rgba(255,255,255,0.05)" />
              ))}
              {[30, 70, 110].map((x) => (
                <line key={x} y1="0" y2="100" x1={x} x2={x} stroke="rgba(255,255,255,0.05)" />
              ))}
              <path
                d="M8 82 C 34 80, 44 52, 70 56 S 104 28, 122 36 S 140 24, 150 18"
                stroke="#C8F51E"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray="5 5"
                className="animate-dash"
                style={{ filter: "drop-shadow(0 0 5px rgba(200,245,30,0.6))" }}
              />
              <circle cx="8" cy="82" r="3.2" fill="#C8F51E" />
              <circle cx="150" cy="18" r="6" fill="#C8F51E" opacity="0.25" />
              <circle cx="150" cy="18" r="3.4" fill="#C8F51E" />
            </svg>

            <span className="relative z-10 block">
              <span className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-wide text-lime">
                <Flag className="h-3 w-3" /> هدف امروز
              </span>
              <span className="mt-2 flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-lime/30 bg-lime/10 text-lime">
                  <Trophy className="h-[18px] w-[18px]" />
                </span>
                <span>
                  <span className="block text-[28px] font-extrabold leading-none">
                    {fa(1)} <span className="text-[14px] font-bold text-white/70">محفل</span>
                  </span>
                  <span className="mt-1.5 block text-[10.5px] font-bold text-white/50">
                    {upcoming ? `بعدی: ${upcoming.title}` : "حضور یا تشکیل یک محفل تلاوت"}
                  </span>
                </span>
              </span>
            </span>
          </button>
        </motion.section>

        {/* ═══ ۴. سه کارت آمار ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="grid grid-cols-3 gap-3"
        >
          {[
            { label: "موجودی", icon: <Coins className="h-4 w-4" />, value: fa(credit), unit: "نور", go: "buy-credits" as const },
            { label: "امتیاز", icon: <Sparkles className="h-4 w-4" />, value: fa(noorPoints), unit: "امتیاز", go: "dashboard" as const },
            { label: "محافل", icon: <Mic className="h-4 w-4" />, value: fa(attended), unit: "حضور", go: "sessions" as const },
          ].map((c) => (
            <button
              key={c.label}
              onClick={() => setView(c.go)}
              className="n-glass flex flex-col items-start p-3.5 text-right transition active:scale-[0.96]"
            >
              <span className="flex items-center gap-1.5 text-[9.5px] font-extrabold tracking-wide text-white/50">
                <span className="text-lime">{c.icon}</span>
                {c.label}
              </span>
              <span className="mt-3.5 text-[26px] font-extrabold leading-none">{c.value}</span>
              <span className="mt-1.5 text-[10px] font-bold text-white/45">{c.unit}</span>
            </button>
          ))}
        </motion.section>

        {/* ═══ ۵. دکمهٔ بزرگ شروع ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
        >
          <button
            onClick={() => setView("create-session")}
            className="n-cta flex h-[60px] w-full items-center justify-center gap-2.5 rounded-full text-[17px] font-extrabold"
          >
            شروع تلاوت
            <ArrowLeft className="h-5 w-5" strokeWidth={2.6} />
          </button>
        </motion.div>

        {/* ═══ ۶. دسترسی سریع ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="grid grid-cols-4 gap-3 pt-1"
        >
          {[
            { label: "تشکیل محفل", icon: <Plus className="h-5 w-5" strokeWidth={2.6} />, view: "create-session" as const, tint: "#C8F51E" },
            { label: "محفل‌ها", icon: <Mic className="h-5 w-5" />, view: "sessions" as const, tint: "#9B7BFF" },
            { label: "چالش قرآنی", icon: <Swords className="h-5 w-5" />, view: "challenge" as const, tint: "#FF6B4A" },
            { label: "کیف امتیاز", icon: <Wallet className="h-5 w-5" />, view: "buy-credits" as const, tint: "#4D9EFF" },
          ].map((t) => (
            <button key={t.label} onClick={() => setView(t.view)} className="flex flex-col items-center gap-2">
              <span
                className="grid aspect-square w-full place-items-center rounded-[1.2rem] border transition active:scale-90"
                style={{
                  color: t.tint,
                  background: `linear-gradient(155deg, ${t.tint}26, ${t.tint}0D)`,
                  borderColor: `${t.tint}40`,
                  boxShadow: `0 10px 24px -14px ${t.tint}`,
                }}
              >
                {t.icon}
              </span>
              <span className="text-[10.5px] font-bold text-white/65">{t.label}</span>
            </button>
          ))}
        </motion.section>

        {/* ═══ ۷. محفل بعدی ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
        >
          <DSectionHeader title="محفل بعدی" actionLabel="همه محفل‌ها" onAction={() => setView("sessions")} />
          {upcoming ? (
            <DCard tone="white" className="mt-2.5 flex items-center gap-3 p-3.5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-lime text-ink shadow-[0_0_24px_-4px_rgba(200,245,30,0.5)]">
                <span className="text-center leading-none">
                  <span className="block text-[9px] font-extrabold text-ink/60">{dateTile(upcoming.startedAt).month}</span>
                  <span className="mt-0.5 block text-lg font-black">{dateTile(upcoming.startedAt).day}</span>
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <DBadge tone="lemon">
                    <CalendarDays className="h-3 w-3" />
                    {daysLeft(upcoming.startedAt) ?? "در حال اجرا"}
                  </DBadge>
                  {upcoming.status === "live" && (
                    <DBadge tone="coral">
                      <Radio className="h-3 w-3" /> زنده
                    </DBadge>
                  )}
                </div>
                <p className="mt-1.5 truncate text-sm font-extrabold">{upcoming.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-white/50">
                  <Users className="h-3 w-3" />
                  {fa(upcoming.attendees)}/{fa(upcoming.capacity)} · {upcoming.hostName}
                </p>
              </div>
              <DButton
                variant="lime"
                size="sm"
                loading={joining === upcoming.id}
                onClick={() => joinRoom(upcoming.id)}
                className="shrink-0"
              >
                پیوستن
              </DButton>
            </DCard>
          ) : (
            <button
              onClick={() => setView("create-session")}
              className="mt-2.5 flex w-full items-center gap-3 rounded-[1.4rem] border border-dashed border-white/20 bg-white/[0.03] p-4 text-right transition hover:border-lime/50"
            >
              <ArtLantern className="h-14 w-auto shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold">هنوز محفلی در راه نیست</span>
                <span className="mt-0.5 block text-[11px] font-medium text-white/50">اولین محفل را شما تشکیل دهید</span>
              </span>
              <ChevronLeft className="h-4 w-4 shrink-0 text-white/40" />
            </button>
          )}
        </motion.section>

        {/* ═══ ۸. قاریان آنلاین ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <DSectionHeader title="قاریان آنلاین" actionLabel="همه" onAction={() => setView("sessions")} />
          <div className="mt-2.5">
            <DQuickRow
              addLabel="دعوت"
              onAdd={() => setView("sessions")}
              items={online.slice(0, 8).map((u) => ({
                id: u.id,
                fullName: u.fullName,
                avatarUrl: u.avatarUrl,
                avatarColor: u.avatarColor,
                onClick: () => openProfile(u.id),
              }))}
            />
          </div>
        </motion.section>

        {/* ═══ ۹. محافل زندهٔ همین حالا ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.35 }}
        >
          <DSectionHeader title="همین حالا زنده است" actionLabel="همه" onAction={() => setView("sessions")} />
          {rooms.length > 0 ? (
            <div className="mt-2.5 space-y-3">
              {rooms.slice(0, 3).map((room, i) => {
                const tones = ["mint", "pink", "lav"] as const;
                return (
                  <DCard key={room.id} tone={tones[i % 3]} className="flex items-center gap-3 p-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/[0.07]">
                      <Mic className="h-5 w-5 text-lime" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">{room.title || room.name || "محفل تلاوت"}</p>
                      <p className="mt-0.5 text-[11px] font-bold text-white/50">
                        {room.hostName} · {fa(room.attendees ?? 0)} شنونده
                      </p>
                    </div>
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF3B30] opacity-60" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF3B30]" />
                    </span>
                    <DButton
                      variant="white"
                      size="sm"
                      loading={joining === room.id}
                      onClick={() => joinRoom(room.id)}
                      className="shrink-0"
                    >
                      پیوستن
                    </DButton>
                  </DCard>
                );
              })}
            </div>
          ) : (
            <DCard tone="white" className="mt-2.5 flex flex-col items-center gap-2 p-6 text-center">
              <ArtMic className="h-28 w-auto" />
              <p className="text-sm font-extrabold">الان محفل زنده‌ای نیست</p>
              <p className="text-[11px] font-medium text-white/50">وقتی محفلی شروع شود همین‌جا می‌بینید</p>
            </DCard>
          )}
        </motion.section>

        {/* ═══ ۱۰. تازه‌های بلاگ ═══ */}
        {posts.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <DSectionHeader title="تازه‌های قرآنی" actionLabel="بلاگ" onAction={() => setView("blog")} />
            <div className="mt-2.5 space-y-3">
              {posts.map((post, i) => {
                const tones = ["lemon", "sky", "white"] as const;
                return (
                  <button key={post.id} onClick={() => setView("blog")} className="block w-full text-right">
                    <DCard tone={tones[i % 3]} className="flex items-center gap-3 p-3.5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/[0.07] text-lime">
                        <BookOpen className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold">{post.title}</span>
                        <span className="mt-0.5 line-clamp-1 text-[11px] font-medium text-white/50">{post.excerpt}</span>
                      </span>
                      <ChevronLeft className="h-4 w-4 shrink-0 text-white/40" />
                    </DCard>
                  </button>
                );
              })}
            </div>
          </motion.section>
        )}

        <ArtBanner kind="mosque" height={120} className="pt-2" />
      </div>
    </div>
  );
}
