import React from "react";

interface RpgWindowProps {
  children: React.ReactNode;
  className?: string;
  variant?: "dark" | "light";
  title?: string;
}

export function RpgWindow({
  children,
  className = "",
  variant = "dark",
  title,
}: RpgWindowProps) {
  const baseClass =
    variant === "light" ? "rpg-window-light" : "rpg-window text-slate-100";

  return (
    <div className={`relative ${baseClass} ${className}`}>
      {title ? (
        <div
          className={`-top-3.5 left-4 absolute px-2.5 py-0.5 text-xs font-pixel tracking-wider border-2 ${
            variant === "light"
              ? "bg-rpg-navy text-white border-rpg-navy"
              : "bg-rpg-navy text-rpg-gold border-white"
          }`}
        >
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
}
