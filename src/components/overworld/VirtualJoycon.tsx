"use client";

import React, { useRef, useState } from "react";

interface VirtualJoyconProps {
  onVectorChange: (dx: number, dy: number) => void;
  onAction: () => void;
  actionLabel?: string;
}

export function VirtualJoycon({
  onVectorChange,
  onAction,
  actionLabel = "しらべる",
}: VirtualJoyconProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const maxRadius = 28;

  const updateFromClientPos = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnobOffset({ x: dx, y: dy });

    const normX = Math.abs(dx) < 6 ? 0 : dx / maxRadius;
    const normY = Math.abs(dy) < 6 ? 0 : dy / maxRadius;
    onVectorChange(normX, normY);
  };

  const resetStick = () => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onVectorChange(0, 0);
  };

  return (
    <div
      className="fixed bottom-[82px] right-3 sm:bottom-[76px] sm:right-5 z-30 flex items-end gap-2.5 select-none pointer-events-auto"
      aria-label="バーチャルジョイコン操作"
    >
      {/* Action A Button placed cleanly beside the bottom-right Joycon */}
      <button
        type="button"
        onClick={onAction}
        className="rpg-window w-14 h-14 rounded-full flex flex-col items-center justify-center active:scale-95 transition-transform shadow-lg border-2 border-white"
        aria-label={actionLabel}
      >
        <span className="font-pixel text-base text-rpg-gold leading-none">
          A
        </span>
        <span className="font-pixel text-[9px] text-white/90 mt-0.5">
          {actionLabel}
        </span>
      </button>

      {/* Bottom-Right Joycon Stick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.preventDefault();
          activePointerId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientPos(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          updateFromClientPos(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          resetStick();
        }}
        onPointerCancel={resetStick}
        style={{ touchAction: "none" }}
        className="relative w-24 h-24 rounded-full bg-[#0b1633]/85 border-[3px] border-white shadow-[0_6px_20px_rgba(0,0,0,0.65)] flex items-center justify-center cursor-grab active:cursor-grabbing"
        role="application"
        aria-label="移動ジョイコン"
      >
        {/* Crosshair pixel guide */}
        <span className="absolute top-1.5 text-[10px] font-pixel text-white/50 pointer-events-none">
          ▲
        </span>
        <span className="absolute bottom-1.5 text-[10px] font-pixel text-white/50 pointer-events-none">
          ▼
        </span>
        <span className="absolute left-2 text-[10px] font-pixel text-white/50 pointer-events-none">
          ◀
        </span>
        <span className="absolute right-2 text-[10px] font-pixel text-white/50 pointer-events-none">
          ▶
        </span>

        {/* Movable Stick Cap */}
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
          className="w-10 h-10 rounded-full bg-gradient-to-b from-sky-400 to-blue-700 border-2 border-white shadow-md pointer-events-none"
        />
      </div>
    </div>
  );
}
