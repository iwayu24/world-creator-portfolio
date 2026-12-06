"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Calendar, Feather } from "lucide-react";
import { DiaryCategory, DiaryPost, PhotoItem } from "@/lib/content";
import { CampfireBannerCanvas } from "@/game/sprites/pixelSprites";
import { QuickCommandBar } from "@/components/rpg-ui/QuickCommandBar";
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
    <div className="min-h-screen flex flex-col bg-[#faf7f0] text-[#16213e]">
      {/* Mockup-04 Top Dark Navy Header Bar */}
      <header className="bg-[#0b1633] text-white px-4 sm:px-8 py-3 flex items-center justify-between border-b-2 border-[#1b2c59]">
        <h1 className="font-pixel text-sm sm:text-lg tracking-wider text-white">
          ADVENTURE LOG / DIARY
        </h1>
        <nav className="hidden sm:flex items-center gap-5 text-xs sm:text-sm font-sans text-slate-200">
          <Link href="/" className="hover:text-rpg-gold transition-colors">
            Home
          </Link>
          <Link
            href="/profile"
            className="hover:text-rpg-gold transition-colors"
          >
            Profile
          </Link>
          <Link href="/works" className="hover:text-rpg-gold transition-colors">
            Portfolio
          </Link>
          <Link href="/photo" className="hover:text-rpg-gold transition-colors">
            Photo
          </Link>
          <Link
            href="/contact"
            className="hover:text-rpg-gold transition-colors"
          >
            Contact
          </Link>
        </nav>
      </header>

      {/* Full-Bleed Starry Campfire Hero Banner matching mockup_04 */}
      <div className="w-full border-b-4 border-[#0b1633]">
        <CampfireBannerCanvas />
      </div>

      {/* Full-Bleed Warm Cream Page Body matching mockup_04 */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 pb-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
          {/* Left Sidebar with Pixel Book & Quill + Pill Filters */}
          <aside className="md:col-span-2 md:border-r-2 md:border-[#0b1633]/35 md:pr-5 flex md:flex-col items-center md:items-stretch gap-4">
            <div className="flex items-center justify-center gap-2 py-1 text-[#0b1633] shrink-0">
              <div className="w-9 h-9 rounded border-2 border-[#0b1633] bg-[#f5ebd6] flex items-center justify-center shadow-sm">
                <BookOpen className="w-5 h-5 text-amber-800" />
              </div>
              <div className="w-8 h-8 rounded border-2 border-[#0b1633] bg-white flex items-center justify-center shadow-sm">
                <Feather className="w-4 h-4 text-[#0b1633]" />
              </div>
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
                  className={`px-4 py-1.5 rounded-full font-pixel text-xs tracking-wider border-2 transition-colors text-center ${
                    filter === cat.id
                      ? "bg-[#0b1633] text-white border-[#0b1633]"
                      : "bg-white text-[#0b1633] border-[#0b1633] hover:bg-[#0b1633]/10"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <p className="hidden md:block mt-2 text-[11px] text-slate-600 leading-relaxed">
              <code className="bg-amber-100 px-1 rounded text-[#0b1633]">
                content/diary/
              </code>{" "}
              に MDX を追加して push で公開されます。
            </p>
          </aside>

          {/* Right Main Area: Horizontal Double-Bordered RPG Cards */}
          <div className="md:col-span-10 space-y-4">
            {filtered.map((post) => {
              const cover = post.coverPhotoId
                ? photoMap.get(post.coverPhotoId)
                : undefined;

              return (
                <Link
                  key={post.slug}
                  href={`/diary/${post.slug}`}
                  onClick={() => sound.playConfirm()}
                  className="block rpg-window-light p-3 sm:p-3.5 hover:-translate-y-0.5 transition-transform group"
                >
                  <div className="flex flex-col sm:flex-row gap-4 items-stretch">
                    {cover ? (
                      <div className="sm:w-56 aspect-[16/9] sm:aspect-[3/2] shrink-0 overflow-hidden rounded-sm border-2 border-[#0b1633] bg-[#0b1633]">
                        <img
                          src={cover.pixelSrc}
                          alt={post.title}
                          className="w-full h-full object-cover pixelated group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : null}

                    <div className="flex-1 min-w-0 flex flex-col justify-center py-0.5">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#0b1633] text-white font-pixel text-[10px] tracking-wider uppercase">
                          {post.category}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-600 font-pixel">
                          <Calendar className="w-3 h-3" />
                          {post.date}
                        </span>
                      </div>

                      <h2 className="font-sans font-bold text-base sm:text-xl text-[#0b1633] group-hover:text-blue-700 transition-colors">
                        {post.title}
                      </h2>

                      <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {post.summary}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Quick Command Bar */}
      <footer className="fixed bottom-2.5 inset-x-2 z-30 pointer-events-none">
        <div className="pointer-events-auto">
          <QuickCommandBar compact />
        </div>
      </footer>
    </div>
  );
}
