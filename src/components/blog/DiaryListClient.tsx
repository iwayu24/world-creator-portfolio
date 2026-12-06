"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Calendar, Feather } from "lucide-react";
import { DiaryCategory, DiaryPost, PhotoItem } from "@/lib/content";
import { CampfireBannerCanvas } from "@/game/sprites/pixelSprites";
import { sound } from "@/lib/sound";

interface DiaryListClientProps {
  posts: DiaryPost[];
  photos: PhotoItem[];
}

const CATEGORIES: { id: "all" | DiaryCategory; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "diary", label: "DIARY" },
  { id: "photo", label: "PHOTO" },
  { id: "dev", label: "DEV" },
];

export function DiaryListClient({ posts, photos }: DiaryListClientProps) {
  const [filter, setFilter] = useState<"all" | DiaryCategory>("all");
  const photoMap = new Map(photos.map((p) => [p.id, p]));

  const filtered =
    filter === "all" ? posts : posts.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      {/* Starry Campfire Banner */}
      <div className="rpg-window p-2 sm:p-3">
        <CampfireBannerCanvas />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <aside className="md:col-span-3 space-y-4">
          <div className="rpg-window-light p-4">
            <div className="flex items-center gap-2 font-pixel text-base text-rpg-navy mb-3">
              <BookOpen className="w-4 h-4 text-amber-700" />
              <span>カテゴリ</span>
            </div>
            <div className="flex md:flex-col flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    sound.playCursor();
                    setFilter(cat.id);
                  }}
                  className={`px-3 py-1.5 rounded text-left font-pixel text-xs sm:text-sm border-2 transition-colors ${
                    filter === cat.id
                      ? "bg-rpg-navy text-rpg-gold border-rpg-navy"
                      : "bg-white text-rpg-navy border-rpg-navy/40 hover:border-rpg-navy"
                  }`}
                >
                  {filter === cat.id ? "▶ " : ""}
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-rpg-navy/20 text-xs text-slate-700 leading-relaxed">
              <p className="flex items-center gap-1 font-bold text-rpg-navy mb-1">
                <Feather className="w-3.5 h-3.5" />
                Git + MDX 運用
              </p>
              <p>
                <code className="bg-slate-200 px-1 rounded">content/diary/</code>{" "}
                に Markdown を追加して push するだけで新しい日誌が公開されます。
              </p>
            </div>
          </div>
        </aside>

        {/* Right Post Cards */}
        <div className="md:col-span-9 space-y-4">
          {filtered.map((post) => {
            const cover = post.coverPhotoId
              ? photoMap.get(post.coverPhotoId)
              : undefined;

            return (
              <Link
                key={post.slug}
                href={`/diary/${post.slug}`}
                onClick={() => sound.playConfirm()}
                className="block rpg-window-light p-4 sm:p-5 hover:-translate-y-0.5 transition-transform group"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {cover ? (
                    <div className="sm:w-44 aspect-[3/2] shrink-0 overflow-hidden rounded border-2 border-rpg-navy bg-rpg-navy">
                      <img
                        src={cover.pixelSrc}
                        alt={post.title}
                        className="w-full h-full object-cover pixelated group-hover:scale-105 transition-transform"
                      />
                    </div>
                  ) : null}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded bg-rpg-navy text-rpg-gold font-pixel text-[11px] uppercase">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-600 font-pixel">
                        <Calendar className="w-3.5 h-3.5" />
                        {post.date}
                      </span>
                    </div>

                    <h2 className="font-sans font-bold text-lg sm:text-xl text-rpg-navy group-hover:text-blue-700 transition-colors">
                      {post.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed line-clamp-2">
                      {post.summary}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
