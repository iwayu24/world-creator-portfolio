"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sound } from "@/lib/sound";

const COMMANDS = [
  { href: "/", label: "MAP", ja: "村マップ" },
  { href: "/profile", label: "PROFILE", ja: "つよさ" },
  { href: "/works", label: "WORKS", ja: "工房" },
  { href: "/photo", label: "PHOTO", ja: "写真館" },
  { href: "/diary", label: "DIARY", ja: "日誌" },
  { href: "/game", label: "GAME", ja: "闘技場" },
  { href: "/contact", label: "POST", ja: "連絡" },
];

export function QuickCommandBar({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="冒険コマンドメニュー"
      className="rpg-window px-2 py-1.5 sm:px-4 sm:py-2 w-full max-w-4xl mx-auto"
    >
      <ul className="flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-between gap-1 sm:gap-2">
        {COMMANDS.map((cmd) => {
          const isActive =
            cmd.href === "/"
              ? pathname === "/"
              : pathname.startsWith(cmd.href);

          return (
            <li key={cmd.href}>
              <Link
                href={cmd.href}
                onClick={() => sound.playConfirm()}
                className={`group flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded text-xs sm:text-sm font-pixel transition-colors ${
                  isActive
                    ? "bg-white/15 text-rpg-gold"
                    : "text-slate-100 hover:bg-white/10 hover:text-rpg-gold"
                }`}
              >
                <span
                  className={`text-[10px] sm:text-xs ${
                    isActive
                      ? "dq-cursor text-rpg-gold"
                      : "opacity-0 group-hover:opacity-100 text-white"
                  }`}
                >
                  ▶
                </span>
                <span>{cmd.label}</span>
                {!compact ? (
                  <span className="hidden lg:inline text-[11px] text-slate-300/80 font-sans">
                    {cmd.ja}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
