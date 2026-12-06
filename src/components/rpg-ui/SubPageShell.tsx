"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TopHud } from "@/components/rpg-ui/TopHud";
import { QuickCommandBar } from "@/components/rpg-ui/QuickCommandBar";
import { sound } from "@/lib/sound";

interface SubPageShellProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

export function SubPageShell({
  title,
  subtitle,
  badge,
  children,
}: SubPageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#081026] text-slate-100">
      <header className="sticky top-0 z-30 bg-[#081026]/90 backdrop-blur border-b border-white/15 px-3 py-2.5 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <TopHud />
          <Link
            href="/"
            onClick={() => sound.playCancel()}
            className="rpg-window px-3 py-1.5 text-xs sm:text-sm font-pixel text-white hover:text-rpg-gold flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>村へもどる</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-6 pb-36 sm:pb-32">
        <div className="mb-6 sm:mb-8">
          {badge ? (
            <span className="inline-block px-2.5 py-0.5 mb-2 text-xs font-pixel bg-rpg-navyLight border border-rpg-gold/70 text-rpg-gold rounded">
              {badge}
            </span>
          ) : null}
          <h1 className="text-2xl sm:text-3xl font-pixel tracking-wide text-white">
            {title}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-300">
            {subtitle}
          </p>
        </div>

        {children}
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-30 px-2 pb-2 sm:px-4 sm:pb-3 pointer-events-none">
        <div className="pointer-events-auto">
          <QuickCommandBar />
        </div>
      </footer>
    </div>
  );
}
