"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ANIMATED_NPCS,
  AnimatedNpcDef,
  BUILDINGS,
  BuildingDef,
  CHESTS,
  MAP_IMG_HEIGHT,
  MAP_IMG_WIDTH,
  isNormalizedWalkable,
} from "@/game/maps/villageMap";
import { Direction, drawChestSprite } from "@/game/sprites/pixelSprites";
import {
  drawAnimatedNpc,
  drawOverworldHero,
} from "@/game/sprites/overworldSprites";
import { VirtualJoycon } from "@/components/overworld/VirtualJoycon";
import { TopHud } from "@/components/rpg-ui/TopHud";
import { QuickCommandBar } from "@/components/rpg-ui/QuickCommandBar";
import { usePlayer } from "@/lib/playerStore";
import { sound } from "@/lib/sound";

interface DialogState {
  speaker: string;
  lines: string[];
  index: number;
}

interface DustPuff {
  nx: number;
  ny: number;
  ttl: number;
  maxTtl: number;
}

const TITLE_DISMISSED_KEY = "world-creator-title-dismissed";

export function VillageOverworld() {
  const router = useRouter();
  const { player, openChest } = usePlayer();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapImgRef = useRef<HTMLImageElement | null>(null);

  const [showTitle, setShowTitle] = useState(true);
  const [titleCursor, setTitleCursor] = useState(0);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [nearbyBuilding, setNearbyBuilding] = useState<BuildingDef | null>(null);
  const [nearbyNpc, setNearbyNpc] = useState<AnimatedNpcDef | null>(null);
  const [hoveredBuilding, setHoveredBuilding] = useState<BuildingDef | null>(null);

  const heroPos = useRef({ nx: 0.5, ny: 0.485 });
  const heroDir = useRef<Direction>("down");
  const walkTick = useRef(0);
  const dustSpawnTimer = useRef(0);
  const dustPuffs = useRef<DustPuff[]>([]);
  const keysPressed = useRef<Set<string>>(new Set());
  const joyVec = useRef({ dx: 0, dy: 0 });
  const targetPoint = useRef<{ nx: number; ny: number } | null>(null);

  const dialogRef = useRef<DialogState | null>(null);
  const showTitleRef = useRef(true);
  const foundChestsRef = useRef<string[]>([]);
  const timeOfDayRef = useRef(player.timeOfDay);
  const hoveredRef = useRef<BuildingDef | null>(null);

  useEffect(() => {
    dialogRef.current = dialog;
  }, [dialog]);

  useEffect(() => {
    showTitleRef.current = showTitle;
  }, [showTitle]);

  useEffect(() => {
    foundChestsRef.current = player.foundChests;
  }, [player.foundChests]);

  useEffect(() => {
    timeOfDayRef.current = player.timeOfDay;
  }, [player.timeOfDay]);

  useEffect(() => {
    hoveredRef.current = hoveredBuilding;
  }, [hoveredBuilding]);

  useEffect(() => {
    const img = new Image();
    img.src = "/art/village-map.jpg";
    img.onload = () => {
      mapImgRef.current = img;
    };
  }, []);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(TITLE_DISMISSED_KEY) === "1") {
        setShowTitle(false);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!showTitle && player.soundEnabled) {
      sound.startBgm("village");
    }
    return () => {
      sound.stopBgm();
    };
  }, [showTitle, player.soundEnabled]);

  const dismissTitle = useCallback(
    (goProfile = false) => {
      sound.playConfirm();
      try {
        window.sessionStorage.setItem(TITLE_DISMISSED_KEY, "1");
      } catch {
        // ignore
      }
      setShowTitle(false);
      if (goProfile) {
        router.push("/profile");
      }
    },
    [router]
  );

  const checkNearbyTargets = useCallback((nx: number, ny: number) => {
    const matchBuilding = BUILDINGS.find(
      (b) => Math.hypot(nx - b.doorX, ny - b.doorY) < 0.055
    );
    setNearbyBuilding((prev) =>
      prev?.id === matchBuilding?.id ? prev : matchBuilding || null
    );

    const matchNpc = ANIMATED_NPCS.find(
      (n) => Math.hypot(nx - n.x, ny - n.y) < 0.065
    );
    setNearbyNpc((prev) => (prev?.id === matchNpc?.id ? prev : matchNpc || null));
  }, []);

  const triggerInteract = useCallback(() => {
    if (showTitleRef.current) {
      dismissTitle(titleCursor === 1);
      return;
    }

    if (dialogRef.current) {
      sound.playCursor();
      if (dialogRef.current.index + 1 < dialogRef.current.lines.length) {
        setDialog({
          ...dialogRef.current,
          index: dialogRef.current.index + 1,
        });
      } else {
        setDialog(null);
      }
      return;
    }

    const { nx, ny } = heroPos.current;

    const doorBuilding = BUILDINGS.find(
      (b) => Math.hypot(nx - b.doorX, ny - b.doorY) < 0.06
    );
    if (doorBuilding) {
      sound.playConfirm();
      router.push(doorBuilding.route);
      return;
    }

    const chest = CHESTS.find((c) => Math.hypot(nx - c.x, ny - c.y) < 0.06);
    if (chest) {
      const isNew = openChest(chest.id, chest.bonusExp);
      if (isNew) {
        sound.playChest();
        setDialog({
          speaker: chest.title,
          lines: [chest.message],
          index: 0,
        });
      } else {
        sound.playCursor();
        setDialog({
          speaker: chest.title,
          lines: ["たからばこは からっぽだ。"],
          index: 0,
        });
      }
      return;
    }

    const npc = ANIMATED_NPCS.find(
      (n) => Math.hypot(nx - n.x, ny - n.y) < 0.07
    );
    if (npc) {
      sound.playConfirm();
      setDialog({ speaker: npc.speaker, lines: npc.lines, index: 0 });
      return;
    }

    sound.playCursor();
  }, [dismissTitle, openChest, router, titleCursor]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)
      ) {
        e.preventDefault();
      }
      if (showTitleRef.current) {
        if (k === "arrowup" || k === "w" || k === "arrowdown" || k === "s") {
          sound.playCursor();
          setTitleCursor((c) => (c === 0 ? 1 : 0));
        } else if (k === "enter" || k === " ") {
          dismissTitle(titleCursor === 1);
        }
        return;
      }

      if (k === "enter" || k === " ") {
        triggerInteract();
        return;
      }
      if (k === "escape" && dialogRef.current) {
        sound.playCancel();
        setDialog(null);
        return;
      }

      keysPressed.current.add(k);
      targetPoint.current = null;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [dismissTitle, titleCursor, triggerInteract]);

  const computeViewportTransform = useCallback(
    (vw: number, vh: number) => {
      const imgAspect = MAP_IMG_WIDTH / MAP_IMG_HEIGHT;
      const isNarrow = vw < 768;

      let drawW: number;
      let drawH: number;

      if (isNarrow) {
        drawH = Math.max(vh * 1.05, 680);
        drawW = drawH * imgAspect;
      } else {
        const scale = Math.max(vw / MAP_IMG_WIDTH, vh / MAP_IMG_HEIGHT);
        drawW = MAP_IMG_WIDTH * scale;
        drawH = MAP_IMG_HEIGHT * scale;
      }

      const heroPx = heroPos.current.nx * drawW;
      const heroPy = heroPos.current.ny * drawH;
      const offsetX = Math.min(0, Math.max(vw - drawW, vw / 2 - heroPx));
      const offsetY = Math.min(0, Math.max(vh - drawH, vh / 2 - heroPy));

      return { drawW, drawH, offsetX, offsetY };
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const drawBubble = (
      bx: number,
      by: number,
      text: string,
      now: number
    ) => {
      const floatY = Math.round(Math.sin(now / 260) * 2);
      const w = 18;
      const h = 16;
      const x = Math.round(bx - w / 2);
      const y = Math.round(by - h + floatY);

      ctx.fillStyle = "#0b1633";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = "#f5c451";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + w / 2, y + h / 2 + 1);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        if (
          canvas.width !== Math.floor(rect.width) ||
          canvas.height !== Math.floor(rect.height)
        ) {
          canvas.width = Math.floor(rect.width);
          canvas.height = Math.floor(rect.height);
        }
      }

      let isMoving = false;
      if (!showTitleRef.current && !dialogRef.current) {
        let vx = joyVec.current.dx;
        let vy = joyVec.current.dy;

        const keys = keysPressed.current;
        if (keys.has("arrowleft") || keys.has("a")) vx -= 1;
        if (keys.has("arrowright") || keys.has("d")) vx += 1;
        if (keys.has("arrowup") || keys.has("w")) vy -= 1;
        if (keys.has("arrowdown") || keys.has("s")) vy += 1;

        if (vx === 0 && vy === 0 && targetPoint.current) {
          const dx = targetPoint.current.nx - heroPos.current.nx;
          const dy = targetPoint.current.ny - heroPos.current.ny;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.008) {
            targetPoint.current = null;
          } else {
            vx = dx / dist;
            vy = dy / dist;
          }
        }

        const mag = Math.hypot(vx, vy);
        if (mag > 0.08) {
          isMoving = true;
          const speedNormX = 0.14;
          const speedNormY = 0.24;
          const stepX = (vx / Math.max(1, mag)) * speedNormX * dt;
          const stepY = (vy / Math.max(1, mag)) * speedNormY * dt;

          if (Math.abs(vx) > Math.abs(vy)) {
            heroDir.current = vx > 0 ? "right" : "left";
          } else {
            heroDir.current = vy > 0 ? "down" : "up";
          }

          const nextX = heroPos.current.nx + stepX;
          const nextY = heroPos.current.ny + stepY;

          if (isNormalizedWalkable(nextX, heroPos.current.ny)) {
            heroPos.current.nx = nextX;
          }
          if (isNormalizedWalkable(heroPos.current.nx, nextY)) {
            heroPos.current.ny = nextY;
          }

          walkTick.current += dt * 9;
          dustSpawnTimer.current += dt;
          if (dustSpawnTimer.current > 0.18) {
            dustSpawnTimer.current = 0;
            dustPuffs.current.push({
              nx: heroPos.current.nx,
              ny: heroPos.current.ny + 0.005,
              ttl: 0.35,
              maxTtl: 0.35,
            });
          }
          checkNearbyTargets(heroPos.current.nx, heroPos.current.ny);
        } else {
          walkTick.current = 0;
        }
      }

      // Update dust puffs
      dustPuffs.current = dustPuffs.current.filter((p) => p.ttl > 0);
      for (const p of dustPuffs.current) {
        p.ttl -= dt;
      }

      const vw = canvas.width;
      const vh = canvas.height;
      const { drawW, drawH, offsetX, offsetY } = computeViewportTransform(
        vw,
        vh
      );

      ctx.fillStyle = "#162c1e";
      ctx.fillRect(0, 0, vw, vh);
      ctx.imageSmoothingEnabled = false;

      if (mapImgRef.current) {
        ctx.drawImage(mapImgRef.current, offsetX, offsetY, drawW, drawH);
      }

      // Live river water glints
      const glintPhase = Math.floor(now / 420) % 2;
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      const riverGlints = [
        [0.105, 0.24],
        [0.085, 0.34],
        [0.115, 0.62],
        [0.095, 0.74],
        [0.075, 0.86],
      ];
      riverGlints.forEach(([gx, gy], idx) => {
        const shift = (idx + glintPhase) % 2 === 0 ? 4 : -4;
        ctx.fillRect(
          Math.round(offsetX + gx * drawW + shift),
          Math.round(offsetY + gy * drawH),
          10,
          3
        );
      });

      // Subtle glowing doorway markers
      for (const b of BUILDINGS) {
        const isHovered = hoveredRef.current?.id === b.id;
        const dx = offsetX + b.doorX * drawW;
        const dy = offsetY + b.doorY * drawH;
        const pulse = 0.35 + Math.sin(now / 300) * 0.15;

        ctx.fillStyle = isHovered
          ? "rgba(245, 196, 81, 0.45)"
          : `rgba(245, 196, 81, ${pulse * 0.55})`;
        ctx.beginPath();
        ctx.ellipse(dx, dy, isHovered ? 16 : 11, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isHovered) {
          ctx.strokeStyle = "#f5c451";
          ctx.lineWidth = 2;
          ctx.strokeRect(
            offsetX + b.box.x * drawW,
            offsetY + b.box.y * drawH,
            b.box.w * drawW,
            b.box.h * drawH
          );
        }
      }

      // Dust puffs behind feet
      for (const p of dustPuffs.current) {
        const alpha = Math.max(0, p.ttl / p.maxTtl) * 0.65;
        const radius = 3 + (1 - p.ttl / p.maxTtl) * 4;
        ctx.fillStyle = `rgba(255, 250, 235, ${alpha.toFixed(2)})`;
        ctx.fillRect(
          Math.round(offsetX + p.nx * drawW - radius / 2),
          Math.round(offsetY + p.ny * drawH - radius / 2),
          Math.round(radius),
          Math.round(radius * 0.7)
        );
      }

      // Depth-sorted actors (Treasure Chests + Animated NPCs + Small Villager-Sized Male Hero)
      const charH = Math.max(30, Math.round(drawH * 0.052));
      const charW = Math.round(charH * 0.86);
      const chestSize = Math.max(20, Math.round(drawH * 0.036));

      const drawables: { y: number; draw: () => void }[] = [];

      for (const chest of CHESTS) {
        drawables.push({
          y: chest.y,
          draw: () => {
            const cx = Math.round(offsetX + chest.x * drawW - chestSize / 2);
            const cy = Math.round(offsetY + chest.y * drawH - chestSize / 2);
            const opened = foundChestsRef.current.includes(chest.id);
            drawChestSprite(ctx, cx, cy, chestSize, opened);
            if (
              !opened &&
              Math.hypot(heroPos.current.nx - chest.x, heroPos.current.ny - chest.y) < 0.065
            ) {
              drawBubble(cx + chestSize / 2, cy - 4, "!", now);
            }
          },
        });
      }

      for (const npc of ANIMATED_NPCS) {
        drawables.push({
          y: npc.y,
          draw: () => {
            const nxPx = Math.round(offsetX + npc.x * drawW - charW / 2);
            const nyPx = Math.round(offsetY + npc.y * drawH - charH * 0.85);
            const dist = Math.hypot(
              heroPos.current.nx - npc.x,
              heroPos.current.ny - npc.y
            );
            let facing: Direction = "down";
            if (dist < 0.1) {
              const dx = heroPos.current.nx - npc.x;
              const dy = heroPos.current.ny - npc.y;
              if (Math.abs(dx) > Math.abs(dy)) {
                facing = dx > 0 ? "right" : "left";
              } else {
                facing = dy < 0 ? "down" : "down";
              }
            }

            ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
            ctx.beginPath();
            ctx.ellipse(
              nxPx + charW / 2,
              nyPx + charH - 2,
              charW * 0.34,
              4,
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();

            drawAnimatedNpc(ctx, npc.kind, nxPx, nyPx, charW, charH, facing, now);

            if (dist < 0.075) {
              drawBubble(nxPx + charW / 2, nyPx - 4, "!", now);
            }
          },
        });
      }

      drawables.push({
        y: heroPos.current.ny,
        draw: () => {
          const hx = Math.round(offsetX + heroPos.current.nx * drawW - charW / 2);
          const hy = Math.round(offsetY + heroPos.current.ny * drawH - charH * 0.85);
          const idleBob = !isMoving && Math.floor(now / 460) % 2 === 1 ? -1 : 0;

          ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
          ctx.beginPath();
          ctx.ellipse(
            hx + charW / 2,
            hy + charH - 2,
            charW * 0.36,
            4,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();

          drawOverworldHero(
            ctx,
            hx,
            hy,
            charW,
            charH,
            heroDir.current,
            Math.floor(walkTick.current),
            idleBob
          );
        },
      });

      drawables.sort((a, b) => a.y - b.y);
      drawables.forEach((d) => d.draw());

      if (timeOfDayRef.current === "sunset") {
        ctx.fillStyle = "rgba(249, 115, 22, 0.16)";
        ctx.fillRect(0, 0, vw, vh);
      } else if (timeOfDayRef.current === "night") {
        ctx.fillStyle = "rgba(10, 18, 48, 0.44)";
        ctx.fillRect(0, 0, vw, vh);
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [checkNearbyTargets, computeViewportTransform]);

  const toNormalizedCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const { drawW, drawH, offsetX, offsetY } = computeViewportTransform(
      canvas.width,
      canvas.height
    );
    return {
      nx: (cx - offsetX) / drawW,
      ny: (cy - offsetY) / drawH,
    };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (showTitle || dialog) return;
    const pt = toNormalizedCoords(e.clientX, e.clientY);
    if (!pt) return;
    const b = BUILDINGS.find(
      (item) =>
        pt.nx >= item.box.x &&
        pt.nx <= item.box.x + item.box.w &&
        pt.ny >= item.box.y &&
        pt.ny <= item.box.y + item.box.h
    );
    setHoveredBuilding((prev) => (prev?.id === b?.id ? prev : b || null));
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (showTitle || dialog) return;
    const pt = toNormalizedCoords(e.clientX, e.clientY);
    if (!pt) return;

    // Clicking an NPC directly opens dialogue
    const clickedNpc = ANIMATED_NPCS.find(
      (n) => Math.hypot(pt.nx - n.x, pt.ny - n.y) < 0.045
    );
    if (clickedNpc) {
      sound.playConfirm();
      setDialog({ speaker: clickedNpc.speaker, lines: clickedNpc.lines, index: 0 });
      return;
    }

    const clickedBuilding = BUILDINGS.find(
      (b) =>
        pt.nx >= b.box.x &&
        pt.nx <= b.box.x + b.box.w &&
        pt.ny >= b.box.y &&
        pt.ny <= b.box.y + b.box.h
    );
    if (clickedBuilding) {
      sound.playConfirm();
      router.push(clickedBuilding.route);
      return;
    }

    targetPoint.current = pt;
  };

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#0b1633] select-none">
      <canvas
        ref={canvasRef}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={() => setHoveredBuilding(null)}
        onClick={handleCanvasClick}
        className={`w-full h-full block pixelated ${
          hoveredBuilding ? "cursor-pointer" : "cursor-default"
        }`}
        aria-label="冒険者の村の回遊マップ"
      />

      <div className="fixed top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto">
          <TopHud showPadToggle />
        </div>

        <div className="hidden lg:block rpg-window px-3 py-1.5 text-xs font-pixel text-slate-200 pointer-events-auto">
          移動: WASD / 矢印 / クリック ｜ 話す・入る: Enter / Space / クリック
        </div>
      </div>

      {/* Nearby Doorway or NPC Prompt */}
      {(nearbyBuilding || hoveredBuilding || nearbyNpc) && !showTitle && !dialog ? (
        <div className="fixed bottom-[184px] sm:bottom-[92px] left-3 sm:left-6 z-20 max-w-[calc(100vw-24px)]">
          <button
            type="button"
            onClick={() => {
              const target = nearbyBuilding || hoveredBuilding;
              if (target) {
                sound.playConfirm();
                router.push(target.route);
              } else if (nearbyNpc) {
                sound.playConfirm();
                setDialog({
                  speaker: nearbyNpc.speaker,
                  lines: nearbyNpc.lines,
                  index: 0,
                });
              }
            }}
            className="rpg-window px-4 py-2 font-pixel text-xs sm:text-sm text-white hover:text-rpg-gold flex items-center gap-2 shadow-xl"
          >
            <span className="dq-cursor text-rpg-gold">▶</span>
            <span>
              {nearbyBuilding || hoveredBuilding
                ? `${(nearbyBuilding || hoveredBuilding)?.jaLabel} へはいる`
                : `${nearbyNpc?.speaker} と はなす`}
            </span>
          </button>
        </div>
      ) : null}

      {dialog ? (
        <div
          onClick={triggerInteract}
          className="fixed bottom-[92px] inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-xl z-40 cursor-pointer"
        >
          <div className="rpg-window p-4 sm:p-5">
            <div className="text-xs font-pixel text-rpg-gold mb-1.5">
              {dialog.speaker}
            </div>
            <p className="font-pixel text-sm sm:text-base leading-relaxed text-white">
              {dialog.lines[dialog.index]}
            </p>
            <div className="mt-2 text-right font-pixel text-xs text-sky-300">
              <span className="dq-cursor">▼</span> タップ / Enter でつづく
            </div>
          </div>
        </div>
      ) : null}

      {!showTitle ? (
        <div className={player.showPadOnDesktop ? "block" : "block md:hidden"}>
          <VirtualJoycon
            onVectorChange={(dx, dy) => {
              joyVec.current = { dx, dy };
              if (dx !== 0 || dy !== 0) targetPoint.current = null;
            }}
            onAction={triggerInteract}
            actionLabel={
              nearbyBuilding ? "はいる" : nearbyNpc ? "はなす" : "しらべる"
            }
          />
        </div>
      ) : null}

      <div className="fixed bottom-2.5 inset-x-2 z-20 pointer-events-none">
        <div className="pointer-events-auto">
          <QuickCommandBar compact />
        </div>
      </div>

      {showTitle ? (
        <div className="fixed inset-0 z-50 bg-[#081026]/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="rpg-window max-w-md w-full p-6 sm:p-8 text-center">
            <div className="inline-block px-3 py-1 mb-3 text-xs font-pixel bg-rpg-navyLight border border-rpg-gold text-rpg-gold rounded">
              PIXEL ADVENTURE PORTFOLIO
            </div>
            <h1 className="font-pixel text-2xl sm:text-4xl text-white tracking-wider drop-shadow">
              WORLD CREATOR
              <span className="block text-rpg-gold mt-1">QUEST</span>
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
              ドット絵の小さな勇者となって村を歩き、作品・写真館・旅の日誌・コマンドバトルを体験できるポートフォリオ。
            </p>

            <div className="mt-6 rpg-window bg-[#0e1b3d] p-4 text-left space-y-2">
              <button
                type="button"
                onMouseEnter={() => setTitleCursor(0)}
                onClick={() => dismissTitle(false)}
                className={`w-full text-left px-3 py-2 rounded font-pixel text-base flex items-center gap-2 transition-colors ${
                  titleCursor === 0
                    ? "bg-white/10 text-rpg-gold"
                    : "text-white hover:bg-white/5"
                }`}
              >
                <span className={titleCursor === 0 ? "dq-cursor" : "opacity-0"}>
                  ▶
                </span>
                <span>ぼうけんを はじめる（村を歩く）</span>
              </button>
              <button
                type="button"
                onMouseEnter={() => setTitleCursor(1)}
                onClick={() => dismissTitle(true)}
                className={`w-full text-left px-3 py-2 rounded font-pixel text-base flex items-center gap-2 transition-colors ${
                  titleCursor === 1
                    ? "bg-white/10 text-rpg-gold"
                    : "text-white hover:bg-white/5"
                }`}
              >
                <span className={titleCursor === 1 ? "dq-cursor" : "opacity-0"}>
                  ▶
                </span>
                <span>さくっと プロフィールを見る</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
