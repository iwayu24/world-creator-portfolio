"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Image as ImageIcon,
  Camera,
  BookOpen,
  Gamepad2,
  Mail,
  Map as MapIcon,
} from "lucide-react";
import { sound } from "@/lib/sound";

const COMMANDS = [
  { href: "/profile", label: "PROFILE", Icon: User },
  { href: "/works", label: "WORKS", Icon: ImageIcon },
  { href: "/photo", label: "PHOTO", Icon: Camera },
  { href: "/diary", label: "DIARY", Icon: BookOpen },
  { href: "/game", label: "GAME", Icon: Gamepad2 },
  { href: "/contact", label: "POST", Icon: Mail },
];

export function QuickCommandBar({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const items = isHome
    ? COMMANDS
    : [{ href: "/", label: "MAP", Icon: MapIcon }, ...COMMANDS];

  return (
    <nav
      aria-label="冒険コマンドメニュー"
      className="rpg-window px-2.5 py-2 sm:px-5 sm:py-2.5 w-fit max-w-full mx-auto"
    >
      <ul className="flex items-center justify-center gap-2 sm:gap-5 overflow-x-auto">
        {items.map(({ href, label, Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                onClick={() => sound.playConfirm()}
                className={`group flex flex-col items-center gap-1 px-1.5 py-0.5 sm:px-2 rounded transition-colors ${
                  isActive
                    ? "text-rpg-gold"
                    : "text-white hover:text-rpg-gold"
                }`}
              >
                <Icon
                  className={`${
                    compact ? "w-4 h-4 sm:w-5 sm:h-5" : "w-5 h-5"
                  } stroke-[2.2]`}
                />
                <div className="flex items-center gap-0.5 font-pixel text-[10px] sm:text-xs tracking-wider">
                  <span
                    className={`${
                      isActive
                        ? "dq-cursor text-rpg-gold"
                        : "opacity-0 group-hover:opacity-100 text-white"
                    } text-[9px]`}
                  >
                    ▶
                  </span>
                  <span>{label}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
