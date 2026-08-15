"use client";

import { useEffect, useState } from "react";
import RadioPlayer from "./components/RadioPlayer";

export default function Home() {
  const [time, setTime] = useState("");
  const [online, setOnline] = useState(18);

  useEffect(() => {
    const updateTime = () => {
      setTime(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date())
      );
    };

    updateTime();

    const timeInterval = setInterval(updateTime, 1000);

    // Start with a random number between 15 and 22
    setOnline(
      Math.floor(Math.random() * 8) + 15
    );

    // Slowly change the number
    const onlineInterval = setInterval(() => {
      setOnline((current) => {
        const change =
          Math.random() > 0.5 ? 1 : -1;

        const next = current + change;

        // Keep it between 12 and 28
        if (next < 12) return 12;
        if (next > 28) return 28;

        return next;
      });
    }, 30000 + Math.random() * 30000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(onlineInterval);
    };
  }, []);

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#160d09] text-white">

      {/* Background artwork */}
      <div className="hero-bg fixed inset-0 z-0" />

      {/* Main dark overlay */}
      <div className="fixed inset-0 z-[1] bg-gradient-to-b from-black/30 via-black/5 to-black/80" />

      {/* Warm Rajasthani tint */}
      <div className="pointer-events-none fixed inset-0 z-[2] bg-[#8f4328]/10 mix-blend-color" />

      {/* Top navigation */}
      <header className="fixed left-0 right-0 top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-6">

        <div className="flex items-start justify-between">

          {/* Clock */}
          <div className="rounded-full border border-[#f1d7a2]/15 bg-[#24150f]/30 px-3 py-1.5 text-xs font-medium text-[#fff1d2] backdrop-blur-md">
            {time}
          </div>

          {/* Online indicator */}
          <div className="absolute left-1/2 -translate-x-1/2 rounded-full border border-[#f1d7a2]/20 bg-[#24150f]/40 px-4 py-2 text-[10px] font-semibold tracking-[0.12em] text-[#f1d7a2] backdrop-blur-md">
            <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#d9573f]" />
            {online} online
          </div>

          {/* Social links */}
          <div className="hidden items-center gap-3 rounded-full border border-[#f1d7a2]/15 bg-[#24150f]/30 px-3 py-1.5 text-[10px] text-[#e1cda7] backdrop-blur-md sm:flex">
            <span>Instagram</span>
            <span className="text-[#806b50]">•</span>
            <span>YouTube</span>
          </div>

        </div>
      </header>

      {/* Logo */}
      <div className="fixed left-1/2 top-[15%] z-20 w-[190px] -translate-x-1/2 sm:top-[13%] sm:w-[260px] md:w-[300px]">
        <img
          src="/logo.png"
          alt="Rajasthani Lok Geet"
          className="h-auto w-full drop-shadow-[0_8px_20px_rgba(0,0,0,0.55)]"
        />
      </div>

      {/* Radio player */}
      <div className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-[680px] -translate-x-1/2 sm:bottom-6 sm:w-[calc(100%-3rem)]">
        <RadioPlayer />
      </div>

      {/* Bottom decoration */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 h-24 bg-gradient-to-t from-black/40 to-transparent" />

    </main>
  );
}