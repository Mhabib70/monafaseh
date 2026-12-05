"use client";

// ============================================================
// نوار ناوبری پایین — کپسول شناور شیشه‌ای (Neon)
// ۵ مقصد: خانه / محافل / [تلاوت جدید — مرکزی] / چالش / داشبورد
// تب فعال: کپسول لیمویی با برچسب · دکمهٔ مرکزی: دایرهٔ لیمویی درخشان
// پروفایل از آواتار بالای صفحه‌ها در دسترس است
// ============================================================

import { motion } from "framer-motion";
import { useNoorStore } from "@/store/noor-store";
import { cn } from "@/lib/utils";
import { IconHome, IconMic, IconSwords, IconDashboard } from "./app-icons";

type TabView = "feed" | "sessions" | "challenge" | "dashboard";

function tap() {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(8);
    } catch {}
  }
}

export function BottomNav() {
  const user = useNoorStore((s) => s.user);
  const view = useNoorStore((s) => s.view);
  const setView = useNoorStore((s) => s.setView);

  if (!user) return null;

  const go = (v: Parameters<typeof setView>[0]) => {
    tap();
    setView(v);
  };

  const tabs: { label: string; icon: React.ReactNode; view: TabView }[] = [
    { label: "خانه", icon: <IconHome size={21} />, view: "feed" },
    { label: "محافل", icon: <IconMic size={21} />, view: "sessions" },
    { label: "چالش", icon: <IconSwords size={21} />, view: "challenge" },
    { label: "داشبورد", icon: <IconDashboard size={21} />, view: "dashboard" },
  ];

  return (
    <nav
      className="pointer-events-none fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4 pb-[max(env(safe-area-inset-bottom),14px)]"
      aria-label="ناوبری اصلی"
    >
      <div className="pointer-events-auto flex items-center justify-between rounded-full border border-white/10 bg-[#0A0C06]/85 p-1.5 shadow-[0_20px_44px_-10px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
        {tabs.slice(0, 2).map((t) => (
          <TabButton key={t.view} t={t} active={view === t.view} go={go} />
        ))}

        {/* دکمهٔ مرکزی: تلاوت جدید */}
        <button
          onClick={() => go("create-session")}
          aria-label="تشکیل محفل جدید"
          className={cn(
            "n-cta grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full",
            view === "create-session" && "ring-4 ring-lime/30",
          )}
        >
          <IconMic size={24} />
        </button>

        {tabs.slice(2).map((t) => (
          <TabButton key={t.view} t={t} active={view === t.view} go={go} />
        ))}
      </div>
    </nav>
  );
}

function TabButton({
  t,
  active,
  go,
}: {
  t: { label: string; icon: React.ReactNode; view: TabView };
  active: boolean;
  go: (v: TabView) => void;
}) {
  return (
    <button
      onClick={() => go(t.view)}
      aria-label={t.label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-[46px] items-center justify-center gap-1.5 rounded-full transition-colors",
        active ? "px-4 text-ink" : "w-[46px] text-white/55 hover:text-white/80",
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-pill"
          className="absolute inset-0 rounded-full bg-lime shadow-[0_0_26px_-2px_rgba(200,245,30,0.55)]"
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
        />
      )}
      <span className="relative z-10">{t.icon}</span>
      {active && <span className="relative z-10 text-[12px] font-extrabold leading-none">{t.label}</span>}
    </button>
  );
}
