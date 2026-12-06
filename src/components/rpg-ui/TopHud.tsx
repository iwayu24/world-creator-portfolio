"use client";

import React from "react";
import { Volume2, VolumeX, Sun, Sunset, Moon, Gamepad2 } from "lucide-react";
import { HeroPortraitCanvas } from "@/game/sprites/pixelSprites";
import { usePlayer } from "@/lib/playerStore";

interface TopHudProps {
  showPadToggle?: boolean;
}

export function TopHud({ showPadToggle = false }: TopHudProps) {
  const { player, toggleSound, cycleTimeOfDay, toggleDesktopPad } = usePlayer();

  const TimeIcon =
    player.timeOfDay === "day"
      ? Sun
      : player.timeOfDay === "sunset"
      ? Sunset
      : Moon;

  const timeLabel =
    player.timeOfDay === "day"
      ? "ひる"
      : player.timeOfDay === "sunset"
      ? "ゆうがた"
      : "よる";

  return (
    <div className="flex flex-wrap items-start gap-2">
      {/* Classic Mockup-01 Top-Left RPG Portrait + LV Box */}
      <div className="rpg-window px-2.5 py-2 flex items-center gap-3">
        <HeroPortraitCanvas size={48} />
        <div className="leading-tight pr-1">
          <div className="font-pixel text-sm sm:text-base text-white tracking-wider">
            {player.name}
          </div>
          <div className="font-pixel text-xs sm:text-sm text-rpg-gold mt-0.5">
            LV {player.level}
          </div>
          <div className="text-[10px] font-pixel text-sky-300">
            {player.job}
          </div>
        </div>
      </div>

      {/* Compact Utility Pills */}
      <div className="flex items-center gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={toggleSound}
          title={player.soundEnabled ? "BGM/SEをOFFにする" : "BGM/SEをONにする"}
          className="rpg-window px-2.5 py-1.5 text-xs font-pixel flex items-center gap-1.5 hover:text-rpg-gold transition-colors"
        >
          {player.soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-rpg-mint" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span className="hidden sm:inline">
            {player.soundEnabled ? "ON" : "MUTE"}
          </span>
        </button>

        <button
          type="button"
          onClick={cycleTimeOfDay}
          title="時間帯を切り替える"
          className="rpg-window px-2.5 py-1.5 text-xs font-pixel flex items-center gap-1.5 hover:text-rpg-gold transition-colors"
        >
          <TimeIcon className="w-3.5 h-3.5 text-rpg-gold" />
          <span className="hidden sm:inline">{timeLabel}</span>
        </button>

        {showPadToggle ? (
          <button
            type="button"
            onClick={toggleDesktopPad}
            title="バーチャルジョイコンの表示切替"
            className={`hidden md:flex rpg-window px-2.5 py-1.5 text-xs font-pixel items-center gap-1.5 transition-colors ${
              player.showPadOnDesktop
                ? "text-rpg-gold border-rpg-gold"
                : "text-slate-200 hover:text-rpg-gold"
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>PAD {player.showPadOnDesktop ? "ON" : "OFF"}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
