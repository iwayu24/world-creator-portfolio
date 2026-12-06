"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import { PhotoItem } from "@/lib/content";
import { DePixelImage } from "@/components/gallery/DePixelImage";
import { QuickCommandBar } from "@/components/rpg-ui/QuickCommandBar";
import { sound } from "@/lib/sound";

export function PhotoGalleryClient({ photos }: { photos: PhotoItem[] }) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"hd" | "pixel">("hd");

  const activePhoto = selectedIdx !== null ? photos[selectedIdx] : null;

  const openPhoto = (idx: number) => {
    sound.playShutter();
    setViewMode("hd");
    setSelectedIdx(idx);
  };

  const closeModal = useCallback(() => {
    sound.playCancel();
    setSelectedIdx(null);
  }, []);

  const goPrev = useCallback(() => {
    if (selectedIdx === null) return;
    sound.playCursor();
    setViewMode("hd");
    setSelectedIdx((selectedIdx - 1 + photos.length) % photos.length);
  }, [photos.length, selectedIdx]);

  const goNext = useCallback(() => {
    if (selectedIdx === null) return;
    sound.playCursor();
    setViewMode("hd");
    setSelectedIdx((selectedIdx + 1) % photos.length);
  }, [photos.length, selectedIdx]);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeModal, goNext, goPrev, selectedIdx]);

  return (
    <div className="min-h-screen flex flex-col bg-[#222836] text-slate-100 relative overflow-x-hidden">
      {/* Overhead Warm Museum Spotlights matching mockup_02 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-12 h-[420px] opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 18% 55% at 18% 0%, rgba(255,210,125,0.55), transparent 75%), radial-gradient(ellipse 18% 55% at 50% 0%, rgba(255,210,125,0.55), transparent 75%), radial-gradient(ellipse 18% 55% at 82% 0%, rgba(255,210,125,0.55), transparent 75%)",
        }}
      />

      {/* Lower Wood Wainscoting Paneling matching mockup_02 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 border-t-4 border-[#1b120b]"
        style={{
          background:
            "repeating-linear-gradient(90deg, #3a2315 0px, #3a2315 34px, #2b190f 34px, #2b190f 38px)",
        }}
      />

      {/* Full-Width Mockup-02 Top RPG Header Bar */}
      <header className="relative z-20 p-2 sm:p-3">
        <div className="rpg-window px-3 py-2 sm:px-5 sm:py-2.5 flex items-center justify-between">
          <Link
            href="/"
            onClick={() => sound.playCancel()}
            className="font-pixel text-xs sm:text-sm text-slate-200 hover:text-rpg-gold flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">村へもどる</span>
          </Link>

          <h1 className="font-pixel text-base sm:text-xl tracking-widest text-white">
            PHOTO GALLERY
          </h1>

          <span className="font-pixel text-xs text-rpg-gold">
            {photos.length} WORKS
          </span>
        </div>
      </header>

      {/* 3x2 Museum Wooden-Framed Pixel Paintings */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-4 pb-28">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openPhoto(idx)}
              className="group relative text-left transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
              aria-label={`${photo.title} を高解像度で開く`}
            >
              {/* Multi-beveled Carved Wooden Frame */}
              <div
                className="p-3 sm:p-3.5 rounded-sm bg-[#59351e] border-[3px] border-[#29150a]"
                style={{
                  boxShadow:
                    "inset 0 0 0 3px #7a4b2b, inset 0 0 0 6px #3a2011, 0 14px 28px rgba(0,0,0,0.65)",
                }}
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-[#0b1633] border-2 border-[#1f1008]">
                  <img
                    src={photo.pixelSrc}
                    alt={`${photo.title}（ドット絵）`}
                    className="w-full h-full object-cover pixelated group-hover:scale-[1.03] transition-transform duration-300"
                  />

                  {/* Subtle hover plaque */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1633]/95 via-[#0b1633]/75 to-transparent px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between">
                    <span className="font-pixel text-xs text-white truncate">
                      {photo.title}
                    </span>
                    <span className="font-pixel text-[11px] text-rpg-gold shrink-0 ml-2">
                      ▶ HD
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>

      {/* Bottom Quick Command Bar */}
      <footer className="fixed bottom-2.5 inset-x-2 z-30 pointer-events-none">
        <div className="pointer-events-auto">
          <QuickCommandBar compact />
        </div>
      </footer>

      {/* Centered Mockup-02 RPG Lightbox Modal */}
      {activePhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-6"
          onClick={closeModal}
        >
          <div
            className="rpg-window w-full max-w-2xl p-4 sm:p-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top-Right Close Button */}
            <button
              type="button"
              onClick={closeModal}
              aria-label="閉じる"
              className="absolute top-2 right-2.5 z-10 text-white/90 hover:text-rpg-gold p-1"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Crisp White Inner Border Around Real HD Photo */}
            <div className="mt-2 border-2 border-white bg-[#081026] overflow-hidden">
              <DePixelImage
                hdSrc={activePhoto.hdSrc}
                pixelSrc={activePhoto.pixelSrc}
                alt={activePhoto.title}
                mode={viewMode}
              />
            </div>

            {/* Bottom Metadata + PIXEL / HD Pill Toggle (matching mockup_02) */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="font-pixel text-xs sm:text-sm text-white tracking-wide flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>{activePhoto.settings}</span>
                <span className="text-sky-300 text-xs">
                  {activePhoto.title}（{activePhoto.location}）
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (viewMode === "hd") {
                    sound.playCursor();
                    setViewMode("pixel");
                  } else {
                    sound.playShutter();
                    setViewMode("hd");
                  }
                }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border-2 border-white bg-[#081026] font-pixel text-xs text-white hover:border-rpg-gold transition-colors"
                aria-label="PIXEL表示とHD表示を切り替える"
              >
                <span
                  className={
                    viewMode === "pixel" ? "text-rpg-gold" : "text-slate-300"
                  }
                >
                  PIXEL
                </span>
                <span className="text-slate-400">/</span>
                <span
                  className={
                    viewMode === "hd" ? "text-white font-bold" : "text-slate-400"
                  }
                >
                  HD
                </span>
                <span
                  className={`w-3.5 h-3.5 rounded-full transition-colors ${
                    viewMode === "hd" ? "bg-white" : "bg-rpg-gold"
                  }`}
                />
              </button>
            </div>

            {/* Compact Story & Prev/Next Row */}
            <div className="mt-2.5 pt-2.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <p className="flex-1 min-w-[200px] line-clamp-2 leading-relaxed">
                {activePhoto.story}
              </p>
              <div className="flex items-center gap-2 shrink-0 font-pixel">
                <button
                  type="button"
                  onClick={goPrev}
                  className="px-2 py-1 border border-white/50 rounded hover:border-rpg-gold hover:text-rpg-gold flex items-center gap-0.5"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>PREV</span>
                </button>
                <span className="text-slate-400">
                  {selectedIdx !== null ? selectedIdx + 1 : 0}/{photos.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  className="px-2 py-1 border border-white/50 rounded hover:border-rpg-gold hover:text-rpg-gold flex items-center gap-0.5"
                >
                  <span>NEXT</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
