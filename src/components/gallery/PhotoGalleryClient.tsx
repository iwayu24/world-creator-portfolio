"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, MapPin, Sparkles, X } from "lucide-react";
import { PhotoItem } from "@/lib/content";
import { DePixelImage } from "@/components/gallery/DePixelImage";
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
    <div>
      <div className="rpg-window p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-pixel text-sky-200">
          <Sparkles className="w-4 h-4 text-rpg-gold shrink-0" />
          <span>
            ドット絵の額縁をクリックすると、ピントが合うように本物の高解像度写真が開きます！
          </span>
        </div>
        <span className="font-pixel text-xs text-rpg-gold">
          全 {photos.length} 作品
        </span>
      </div>

      {/* Museum Pixel Wall Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => openPhoto(idx)}
            className="group text-left bg-[#1b1410] border-4 border-[#6e472b] shadow-[0_10px_24px_rgba(0,0,0,0.5)] p-3 rounded hover:-translate-y-1 hover:border-rpg-gold transition-all"
          >
            <div className="relative aspect-[3/2] overflow-hidden border-2 border-[#3f2716] bg-[#0b1633]">
              <img
                src={photo.pixelSrc}
                alt={`${photo.title}（ドット絵サムネイル）`}
                className="w-full h-full object-cover pixelated group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#0b1633]/90 border border-white/80 text-[10px] font-pixel text-rpg-gold">
                PIXEL
              </div>
              <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-1 bg-[#0b1633]/95 border border-white text-xs font-pixel text-white">
                <span className="dq-cursor text-rpg-gold mr-1">▶</span>
                みる（HD）
              </div>
            </div>

            <div className="mt-3 px-1">
              <h2 className="font-pixel text-base text-white group-hover:text-rpg-gold transition-colors">
                {photo.title}
              </h2>
              <div className="mt-1 flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-sky-400" />
                  {photo.location}
                </span>
                <span className="font-pixel text-[11px] text-slate-400">
                  {photo.date}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* High-Resolution Lightbox Modal */}
      {activePhoto ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={closeModal}
        >
          <div
            className="rpg-window max-w-4xl w-full p-4 sm:p-6 relative max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="font-pixel text-lg sm:text-xl text-white">
                  {activePhoto.title}
                </h3>
                <p className="text-xs sm:text-sm text-sky-300 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{activePhoto.location}</span>
                  <span className="text-slate-400">•</span>
                  <span>{activePhoto.date}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="閉じる"
                className="p-1.5 rounded border border-white/50 text-white hover:text-rpg-gold hover:border-rpg-gold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Display with De-Pixelation Reveal */}
            <div className="border-2 border-white/80 rounded bg-black/50 p-1">
              <DePixelImage
                hdSrc={activePhoto.hdSrc}
                pixelSrc={activePhoto.pixelSrc}
                alt={activePhoto.title}
                mode={viewMode}
              />
            </div>

            {/* Metadata + PIXEL / HD Toggle Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-pixel text-slate-200">
                <span className="flex items-center gap-1.5 text-rpg-gold">
                  <Camera className="w-3.5 h-3.5" />
                  {activePhoto.camera}
                </span>
                <span className="text-slate-300">{activePhoto.lens}</span>
                <span className="text-sky-300">{activePhoto.settings}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded border-2 border-white bg-[#081026] p-0.5 font-pixel text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playCursor();
                      setViewMode("pixel");
                    }}
                    className={`px-2.5 py-1 rounded-sm transition-colors ${
                      viewMode === "pixel"
                        ? "bg-rpg-gold text-rpg-navy font-bold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    PIXEL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playShutter();
                      setViewMode("hd");
                    }}
                    className={`px-2.5 py-1 rounded-sm transition-colors ${
                      viewMode === "hd"
                        ? "bg-sky-400 text-rpg-navy font-bold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    HD
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-200 leading-relaxed bg-white/5 p-3 rounded border border-white/10">
              {activePhoto.story}
            </p>

            {/* Prev / Next Navigation */}
            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={goPrev}
                className="rpg-window px-3 py-1.5 text-xs font-pixel flex items-center gap-1 hover:text-rpg-gold"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>まえの写真</span>
              </button>
              <span className="font-pixel text-xs text-slate-400">
                {selectedIdx !== null ? selectedIdx + 1 : 0} / {photos.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="rpg-window px-3 py-1.5 text-xs font-pixel flex items-center gap-1 hover:text-rpg-gold"
              >
                <span>つぎの写真</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
