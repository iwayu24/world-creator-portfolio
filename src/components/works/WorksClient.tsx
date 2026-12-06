"use client";

import React, { useState } from "react";
import { Hammer, Layers, X } from "lucide-react";
import { WorkItem } from "@/lib/content";
import { RpgWindow } from "@/components/rpg-ui/RpgWindow";
import { sound } from "@/lib/sound";

export function WorksClient({ works }: { works: WorkItem[] }) {
  const [category, setCategory] = useState("ALL");
  const [selected, setSelected] = useState<WorkItem | null>(null);

  const categories = ["ALL", ...Array.from(new Set(works.map((w) => w.category)))];
  const filtered =
    category === "ALL" ? works : works.filter((w) => w.category === category);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rpg-window p-3 flex flex-wrap items-center gap-2">
        <span className="font-pixel text-xs text-slate-300 mr-1">ジャンル:</span>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              sound.playCursor();
              setCategory(cat);
            }}
            className={`px-3 py-1 rounded font-pixel text-xs border transition-colors ${
              category === cat
                ? "bg-rpg-gold text-rpg-navy border-white font-bold"
                : "bg-[#132347] text-slate-200 border-white/25 hover:border-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Works Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((work) => (
          <button
            key={work.id}
            type="button"
            onClick={() => {
              sound.playConfirm();
              setSelected(work);
            }}
            className="text-left rpg-window p-5 hover:-translate-y-1 transition-transform group"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                className="px-2 py-0.5 rounded font-pixel text-[11px] text-rpg-navy font-bold"
                style={{ backgroundColor: work.accent }}
              >
                {work.category}
              </span>
              <span className="font-pixel text-xs text-slate-400">
                {work.year}
              </span>
            </div>

            <h2 className="font-pixel text-lg sm:text-xl text-white group-hover:text-rpg-gold transition-colors">
              {work.title}
            </h2>
            <div className="text-xs text-sky-300 mt-0.5">{work.subtitle}</div>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              {work.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {work.tech.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded bg-[#132347] border border-white/20 text-[11px] font-pixel text-slate-200"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-4 text-right font-pixel text-xs text-rpg-gold">
              <span className="dq-cursor mr-1">▶</span>
              くわしく見る
            </div>
          </button>
        ))}
      </div>

      {/* Detail Modal */}
      {selected ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            sound.playCancel();
            setSelected(null);
          }}
        >
          <div
            className="w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <RpgWindow className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <span
                    className="inline-block px-2 py-0.5 rounded font-pixel text-xs text-rpg-navy font-bold mb-1.5"
                    style={{ backgroundColor: selected.accent }}
                  >
                    {selected.category} • {selected.year}
                  </span>
                  <h3 className="font-pixel text-xl sm:text-2xl text-white">
                    {selected.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-sky-300 mt-0.5">
                    {selected.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playCancel();
                    setSelected(null);
                  }}
                  className="p-1.5 rounded border border-white/40 hover:border-rpg-gold hover:text-rpg-gold"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-4">
                {selected.summary}
              </p>

              <div className="bg-[#132347] border border-white/20 rounded p-4 space-y-3">
                <div className="flex items-center gap-1.5 font-pixel text-xs text-rpg-gold">
                  <Hammer className="w-3.5 h-3.5" />
                  <span>担当領域: {selected.role}</span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 font-pixel text-xs text-sky-300 mb-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>こだわりの設計ポイント</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-200">
                    {selected.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </RpgWindow>
          </div>
        </div>
      ) : null}
    </div>
  );
}
