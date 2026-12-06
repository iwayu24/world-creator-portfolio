"use client";

import React, { useEffect, useRef, useState } from "react";

interface DePixelImageProps {
  hdSrc: string;
  pixelSrc: string;
  alt: string;
  mode: "hd" | "pixel";
}

export function DePixelImage({
  hdSrc,
  pixelSrc,
  alt,
  mode,
}: DePixelImageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [animating, setAnimating] = useState(true);

  useEffect(() => {
    if (mode === "pixel") {
      setAnimating(false);
      return;
    }

    let cancelled = false;
    setAnimating(true);

    const img = new Image();
    img.src = hdSrc;
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) {
        setAnimating(false);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setAnimating(false);
        return;
      }

      const w = 720;
      const h = Math.round((720 * img.height) / Math.max(1, img.width));
      canvas.width = w;
      canvas.height = h;

      const blockSizes = [26, 18, 12, 7, 4, 2, 1];
      let step = 0;

      const drawStep = () => {
        if (cancelled) return;
        const block = blockSizes[step];
        if (block <= 1) {
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(img, 0, 0, w, h);
          setAnimating(false);
          return;
        }

        const sw = Math.max(8, Math.floor(w / block));
        const sh = Math.max(6, Math.floor(h / block));

        const off = document.createElement("canvas");
        off.width = sw;
        off.height = sh;
        const octx = off.getContext("2d");
        if (octx) {
          octx.drawImage(img, 0, 0, sw, sh);
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(off, 0, 0, sw, sh, 0, 0, w, h);
        }

        step += 1;
        window.setTimeout(drawStep, 78);
      };

      drawStep();
    };

    img.onerror = () => {
      if (!cancelled) setAnimating(false);
    };

    return () => {
      cancelled = true;
    };
  }, [hdSrc, mode]);

  if (mode === "pixel") {
    return (
      <img
        src={pixelSrc}
        alt={`${alt}（ドット絵表示）`}
        className="w-full aspect-[3/2] max-h-[52vh] object-cover pixelated bg-[#081026]"
      />
    );
  }

  return (
    <div className="relative w-full aspect-[3/2] max-h-[52vh] flex items-center justify-center bg-[#081026] overflow-hidden">
      <canvas
        ref={canvasRef}
        className={`w-full h-full object-cover ${
          animating ? "block" : "hidden"
        }`}
      />
      <img
        src={hdSrc}
        alt={alt}
        className={`w-full h-full object-cover ${
          animating ? "hidden" : "block"
        }`}
      />
    </div>
  );
}
