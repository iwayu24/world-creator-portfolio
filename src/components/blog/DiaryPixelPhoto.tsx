"use client";

import React, { useState } from "react";
import { Camera, Sparkles } from "lucide-react";
import { PhotoItem } from "@/lib/content";
import { DePixelImage } from "@/components/gallery/DePixelImage";
import { sound } from "@/lib/sound";

interface DiaryPixelPhotoProps {
  photo: PhotoItem;
  caption?: string;
}

export function DiaryPixelPhoto({ photo, caption }: DiaryPixelPhotoProps) {
  const [mode, setMode] = useState<"pixel" | "hd">("pixel");

  const toggle = () => {
    if (mode === "pixel") {
      sound.playShutter();
      setMode("hd");
    } else {
      sound.playCursor();
      setMode("pixel");
    }
  };

  return (
    <figure className="my-6 rpg-window p-3 sm:p-4 text-slate-100">
      <div
        onClick={toggle}
        className="cursor-pointer rounded overflow-hidden border border-white/60 bg-black/40"
      >
        <DePixelImage
          hdSrc={photo.hdSrc}
          pixelSrc={photo.pixelSrc}
          alt={photo.title}
          mode={mode}
        />
      </div>

      <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-200 font-sans">
          {caption || `${photo.title}（${photo.location}）`}
        </span>
        <button
          type="button"
          onClick={toggle}
          className="px-2.5 py-1 rounded border border-rpg-gold/80 bg-[#132347] text-rpg-gold font-pixel flex items-center gap-1.5 hover:bg-rpg-gold hover:text-rpg-navy transition-colors"
        >
          {mode === "pixel" ? (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>クリックで高解像度（HD）を見る</span>
            </>
          ) : (
            <>
              <Camera className="w-3.5 h-3.5" />
              <span>ドット絵表示にもどす</span>
            </>
          )}
        </button>
      </figcaption>
    </figure>
  );
}
