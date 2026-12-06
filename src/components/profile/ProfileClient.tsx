"use client";

import React from "react";
import { Award, Compass, MapPin, Shield, Sparkles } from "lucide-react";
import { ProfileData } from "@/lib/content";
import { HeroPortraitCanvas } from "@/game/sprites/pixelSprites";
import { usePlayer } from "@/lib/playerStore";
import { RpgWindow } from "@/components/rpg-ui/RpgWindow";

export function ProfileClient({ profile }: { profile: ProfileData }) {
  const { player } = usePlayer();
  const expPct = Math.min(100, Math.round((player.exp / player.nextExp) * 100));

  return (
    <div className="space-y-6">
      {/* Top DQ Status Card */}
      <RpgWindow title="つよさ / STATUS" className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="flex items-center gap-4">
            <HeroPortraitCanvas size={72} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-xl sm:text-2xl text-white">
                  {profile.name}
                </span>
                <span className="px-2 py-0.5 rounded bg-rpg-gold text-rpg-navy font-pixel text-xs font-bold">
                  LV {player.level}
                </span>
              </div>
              <div className="font-pixel text-base text-sky-300 mt-0.5">
                職業：{profile.title}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-300 mt-1">
                <MapPin className="w-3.5 h-3.5 text-rpg-gold" />
                <span>{profile.baseLocation}</span>
              </div>
            </div>
          </div>

          <div className="flex-1 w-full sm:w-auto grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-pixel text-xs">
            <div className="bg-[#132347] border border-white/25 rounded p-2.5">
              <div className="text-slate-400">HP</div>
              <div className="text-emerald-300 text-base mt-0.5">
                {player.maxHp}
              </div>
            </div>
            <div className="bg-[#132347] border border-white/25 rounded p-2.5">
              <div className="text-slate-400">MP</div>
              <div className="text-sky-300 text-base mt-0.5">
                {player.maxMp}
              </div>
            </div>
            <div className="bg-[#132347] border border-white/25 rounded p-2.5">
              <div className="text-slate-400">ATK / DEF</div>
              <div className="text-rpg-gold text-base mt-0.5">
                {player.atk} / {player.def}
              </div>
            </div>
            <div className="bg-[#132347] border border-white/25 rounded p-2.5">
              <div className="text-slate-400">EXP</div>
              <div className="text-white text-xs mt-1">
                {player.exp} / {player.nextExp}
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded mt-1 overflow-hidden">
                <div
                  className="h-full bg-rpg-gold"
                  style={{ width: `${expPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-sm sm:text-base text-slate-200 leading-relaxed border-t border-white/15 pt-4">
          {profile.bio}
        </p>
      </RpgWindow>

      {/* Parameter Bars + Equipment */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RpgWindow title="パラメータ" className="p-5">
          <div className="space-y-4">
            {profile.stats.map((st) => (
              <div key={st.label}>
                <div className="flex justify-between font-pixel text-xs sm:text-sm mb-1">
                  <span className="text-slate-100">{st.label}</span>
                  <span className="text-rpg-gold">
                    {st.value} / {st.max}
                  </span>
                </div>
                <div className="w-full h-3 bg-[#070f24] border border-white/40 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-emerald-400"
                    style={{ width: `${Math.round((st.value / st.max) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </RpgWindow>

        <RpgWindow title="そうび / EQUIPMENT" className="p-5">
          <ul className="space-y-3">
            {profile.equipment.map((eq) => (
              <li
                key={eq.slot}
                className="flex items-center justify-between gap-3 border-b border-white/10 pb-2 text-sm"
              >
                <span className="font-pixel text-xs px-2 py-0.5 rounded bg-[#132347] text-rpg-gold border border-white/25 shrink-0">
                  {eq.slot}
                </span>
                <span className="font-pixel text-white text-right">
                  {eq.name}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap gap-3 text-xs font-pixel text-sky-300">
            <span className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-rpg-gold" />
              たからばこ: {player.foundChests.length} / 2
            </span>
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-300" />
              討伐モンスター: {player.defeatedMonsters.length} / 4
            </span>
          </div>
        </RpgWindow>
      </div>

      {/* Skills & Career */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RpgWindow title="とくぎ / SKILLS" className="p-5">
          <div className="space-y-4">
            {profile.skills.map((group) => (
              <div key={group.category}>
                <div className="flex items-center gap-1.5 font-pixel text-xs text-rpg-gold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{group.category}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded bg-[#132347] border border-white/25 text-xs text-slate-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </RpgWindow>

        <RpgWindow title="ぼうけんのあゆみ" className="p-5">
          <ol className="space-y-4">
            {profile.career.map((c) => (
              <li key={c.period} className="relative pl-5 border-l-2 border-rpg-gold/60">
                <Compass className="w-3.5 h-3.5 text-rpg-gold absolute -left-[9px] top-0.5 bg-rpg-navy" />
                <div className="font-pixel text-xs text-rpg-gold">{c.period}</div>
                <div className="font-bold text-sm text-white mt-0.5">{c.title}</div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {c.desc}
                </p>
              </li>
            ))}
          </ol>
        </RpgWindow>
      </div>
    </div>
  );
}
