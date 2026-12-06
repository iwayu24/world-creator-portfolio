"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BUILDINGS,
  BuildingDef,
  CHESTS,
  MAP_COLS,
  MAP_ROWS,
  NPCS,
  TILE_SIZE,
  TileKind,
  createVillageGrid,
  isTileWalkable,
} from "@/game/maps/villageMap";
import {
  Direction,
  drawChestSprite,
  drawMaleHero,
  drawVillager,
} from "@/game/sprites/pixelSprites";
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

const TITLE_DISMISSED_KEY = "world-creator-title-dismissed";

export function VillageOverworld() {
  const router = useRouter();
  const { player, openChest } = usePlayer();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grid = useMemo(() => createVillageGrid(), []);

  // Show title overlay once per browser session
  const [showTitle, setShowTitle] = useState(true);
  const [titleCursor, setTitleCursor] = useState(0);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [nearbyBuilding, setNearbyBuilding] = useState<BuildingDef | null>(null);

  // Mutable game refs for 60fps Canvas loop
  const heroPos = useRef({ x: 11 * TILE_SIZE, y: 6 * TILE_SIZE });
  const heroDir = useRef<Direction>("down");
  const walkTick = useRef(0);
  const keysPressed = useRef<Set<string>>(new Set());
  const joyVec = useRef({ dx: 0, dy: 0 });
  const targetPoint = useRef<{ x: number; y: number; routeOnArrive?: string } | null>(
    null
  );
  const dialogRef = useRef<DialogState | null>(null);
  const showTitleRef = useRef(true);
  const foundChestsRef = useRef<string[]>([]);
  const timeOfDayRef = useRef(player.timeOfDay);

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

  const dismissTitle = useCallback((goProfile = false) => {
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
  }, [router]);

  const checkNearbyBuilding = useCallback((px: number, py: number) => {
    const col = Math.floor((px + TILE_SIZE / 2) / TILE_SIZE);
    const row = Math.floor((py + TILE_SIZE / 2) / TILE_SIZE);
    const match = BUILDINGS.find(
      (b) =>
        (col === b.doorX && row === b.doorY) ||
        (Math.abs(col - b.doorX) <= 1 && Math.abs(row - b.doorY) <= 1 && row >= b.doorY)
    );
    setNearbyBuilding((prev) => (prev?.id === match?.id ? prev : match || null));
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

    const col = Math.floor((heroPos.current.x + TILE_SIZE / 2) / TILE_SIZE);
    const row = Math.floor((heroPos.current.y + TILE_SIZE / 2) / TILE_SIZE);

    // 1. Check doorway
    const doorBuilding = BUILDINGS.find(
      (b) => Math.abs(col - b.doorX) <= 1 && Math.abs(row - b.doorY) <= 1
    );
    if (doorBuilding) {
      sound.playConfirm();
      router.push(doorBuilding.route);
      return;
    }

    // 2. Check adjacent NPC
    const npc = NPCS.find(
      (n) => Math.abs(n.x - col) + Math.abs(n.y - row) <= 1
    );
    if (npc) {
      sound.playConfirm();
      setDialog({ speaker: npc.name, lines: npc.lines, index: 0 });
      return;
    }

    // 3. Check adjacent Chest
    const chest = CHESTS.find(
      (c) => Math.abs(c.x - col) + Math.abs(c.y - row) <= 1
    );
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

    sound.playCursor();
  }, [dismissTitle, openChest, router, titleCursor]);

  // Keyboard listeners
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

  // Main 60fps Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const canMoveToPixel = (px: number, py: number) => {
      // Slightly forgiving hitbox inside 1 tile so hero walks smoothly
      const corners = [
        [px + 10, py + 16],
        [px + TILE_SIZE - 10, py + 16],
        [px + 10, py + TILE_SIZE - 6],
        [px + TILE_SIZE - 10, py + TILE_SIZE - 6],
      ];
      return corners.every(([cx, cy]) => {
        const col = Math.floor(cx / TILE_SIZE);
        const row = Math.floor(cy / TILE_SIZE);
        return isTileWalkable(grid, col, row);
      });
    };

    const drawTile = (
      kind: TileKind,
      col: number,
      row: number,
      sx: number,
      sy: number,
      timeMs: number
    ) => {
      if (kind === "grass" || kind === "flower" || kind === "tree") {
        ctx.fillStyle = (col + row) % 2 === 0 ? "#5fa84d" : "#569c45";
        ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
        // subtle grass blades
        ctx.fillStyle = "#70bd5b";
        ctx.fillRect(sx + 8, sy + 12, 4, 4);
        ctx.fillRect(sx + 30, sy + 32, 4, 4);

        if (kind === "flower") {
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(sx + 14, sy + 16, 6, 6);
          ctx.fillStyle = "#f472b6";
          ctx.fillRect(sx + 28, sy + 28, 6, 6);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(sx + 16, sy + 18, 2, 2);
        } else if (kind === "tree") {
          // Trunk
          ctx.fillStyle = "#5c3a21";
          ctx.fillRect(sx + 18, sy + 28, 12, 16);
          // Leafy canopy
          ctx.fillStyle = "#22543d";
          ctx.fillRect(sx + 6, sy + 8, 36, 26);
          ctx.fillStyle = "#2f855a";
          ctx.fillRect(sx + 10, sy + 4, 28, 24);
          ctx.fillStyle = "#48bb78";
          ctx.fillRect(sx + 14, sy + 8, 16, 12);
        }
      } else if (kind === "road") {
        ctx.fillStyle = "#d9c7a3";
        ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "#c7b28a";
        ctx.fillRect(sx + 4, sy + 6, 16, 10);
        ctx.fillRect(sx + 26, sy + 24, 16, 12);
        ctx.fillStyle = "#e6d8ba";
        ctx.fillRect(sx + 6, sy + 8, 10, 4);
      } else if (kind === "water") {
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
        const shift = Math.floor(timeMs / 360) % 2 === 0 ? 0 : 8;
        ctx.fillStyle = "#60a5fa";
        ctx.fillRect(sx + 6 + shift, sy + 14, 16, 3);
        ctx.fillRect(sx + 16 - shift, sy + 32, 18, 3);
      } else if (kind === "bridge") {
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "#854d0e";
        ctx.fillRect(sx, sy + 4, TILE_SIZE, TILE_SIZE - 8);
        ctx.fillStyle = "#a16207";
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(sx + i * 12 + 2, sy + 6, 9, TILE_SIZE - 12);
        }
        ctx.fillStyle = "#422006";
        ctx.fillRect(sx, sy + 4, TILE_SIZE, 3);
        ctx.fillRect(sx, sy + TILE_SIZE - 7, TILE_SIZE, 3);
      }
    };

    const drawBuilding = (b: BuildingDef, camX: number, camY: number) => {
      const bx = Math.round(b.x * TILE_SIZE - camX);
      const by = Math.round(b.y * TILE_SIZE - camY);
      const bw = b.w * TILE_SIZE;
      const bh = b.h * TILE_SIZE;

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(bx + 6, by + 10, bw, bh);

      // Wall body
      ctx.fillStyle = b.wallColor;
      ctx.fillRect(bx + 4, by + Math.floor(bh * 0.44), bw - 8, Math.ceil(bh * 0.56));
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 4, by + Math.floor(bh * 0.44), bw - 8, Math.ceil(bh * 0.56));

      // Roof
      ctx.fillStyle = b.roofColor;
      ctx.fillRect(bx, by + 6, bw, Math.floor(bh * 0.45));
      ctx.fillStyle = b.roofDark;
      ctx.fillRect(bx, by + Math.floor(bh * 0.4), bw, 8);
      ctx.strokeStyle = "#0f172a";
      ctx.strokeRect(bx, by + 6, bw, Math.floor(bh * 0.45));

      // Doorway aligned with b.doorX
      const doorWorldX = Math.round(b.doorX * TILE_SIZE - camX) + 10;
      const doorWorldY = Math.round((b.y + b.h) * TILE_SIZE - camY) - 30;
      ctx.fillStyle = "#451a03";
      ctx.fillRect(doorWorldX, doorWorldY, 28, 30);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(doorWorldX + 3, doorWorldY + 3, 22, 27);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(doorWorldX + 20, doorWorldY + 15, 3, 3);

      // Windows
      if (b.w >= 4) {
        ctx.fillStyle = timeOfDayRef.current === "night" ? "#fde047" : "#7dd3fc";
        ctx.fillRect(bx + 18, by + bh - 34, 20, 18);
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 18, by + bh - 34, 20, 18);
      }

      // Signboard badge on roof
      ctx.fillStyle = "#0b1633";
      const badgeW = Math.max(66, b.label.length * 11 + 14);
      const badgeX = bx + Math.floor((bw - badgeW) / 2);
      const badgeY = by + 16;
      ctx.fillRect(badgeX, badgeY, badgeW, 20);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(badgeX, badgeY, badgeW, 20);
      ctx.fillStyle = "#f5c451";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.label, bx + bw / 2, badgeY + 10);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Resize canvas crisp to container
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
          canvas.width = Math.floor(rect.width);
          canvas.height = Math.floor(rect.height);
        }
      }

      // Update Hero movement if title & dialog are closed
      if (!showTitleRef.current && !dialogRef.current) {
        let vx = joyVec.current.dx;
        let vy = joyVec.current.dy;

        const keys = keysPressed.current;
        if (keys.has("arrowleft") || keys.has("a")) vx -= 1;
        if (keys.has("arrowright") || keys.has("d")) vx += 1;
        if (keys.has("arrowup") || keys.has("w")) vy -= 1;
        if (keys.has("arrowdown") || keys.has("s")) vy += 1;

        if (vx === 0 && vy === 0 && targetPoint.current) {
          const dx = targetPoint.current.x - heroPos.current.x;
          const dy = targetPoint.current.y - heroPos.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 6) {
            const route = targetPoint.current.routeOnArrive;
            targetPoint.current = null;
            if (route) {
              sound.playConfirm();
              router.push(route);
            }
          } else {
            vx = dx / dist;
            vy = dy / dist;
          }
        }

        const mag = Math.hypot(vx, vy);
        if (mag > 0.08) {
          const speed = 158; // px per sec
          const nx = (vx / Math.max(1, mag)) * speed * dt;
          const ny = (vy / Math.max(1, mag)) * speed * dt;

          if (Math.abs(vx) > Math.abs(vy)) {
            heroDir.current = vx > 0 ? "right" : "left";
          } else {
            heroDir.current = vy > 0 ? "down" : "up";
          }

          const nextX = heroPos.current.x + nx;
          const nextY = heroPos.current.y + ny;

          if (canMoveToPixel(nextX, heroPos.current.y)) {
            heroPos.current.x = nextX;
          }
          if (canMoveToPixel(heroPos.current.x, nextY)) {
            heroPos.current.y = nextY;
          }

          walkTick.current += dt * 9;
          checkNearbyBuilding(heroPos.current.x, heroPos.current.y);
        } else {
          walkTick.current = 0;
        }
      }

      // Compute camera centered on hero, clamped to map
      const vw = canvas.width;
      const vh = canvas.height;
      const worldW = MAP_COLS * TILE_SIZE;
      const worldH = MAP_ROWS * TILE_SIZE;

      let camX = heroPos.current.x + TILE_SIZE / 2 - vw / 2;
      let camY = heroPos.current.y + TILE_SIZE / 2 - vh / 2;

      if (worldW <= vw) {
        camX = -(vw - worldW) / 2;
      } else {
        camX = Math.max(0, Math.min(worldW - vw, camX));
      }

      if (worldH <= vh) {
        camY = -(vh - worldH) / 2;
      } else {
        camY = Math.max(0, Math.min(worldH - vh, camY));
      }

      // Clear background
      ctx.fillStyle = "#14261c";
      ctx.fillRect(0, 0, vw, vh);
      ctx.imageSmoothingEnabled = false;

      // Draw map tiles
      for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
          const sx = Math.round(c * TILE_SIZE - camX);
          const sy = Math.round(r * TILE_SIZE - camY);
          if (sx > vw || sy > vh || sx + TILE_SIZE < 0 || sy + TILE_SIZE < 0) {
            continue;
          }
          drawTile(grid[r][c], c, r, sx, sy, now);
        }
      }

      // Draw buildings
      for (const b of BUILDINGS) {
        drawBuilding(b, camX, camY);
      }

      // Draw chests
      for (const chest of CHESTS) {
        const cx = Math.round(chest.x * TILE_SIZE - camX) + 8;
        const cy = Math.round(chest.y * TILE_SIZE - camY) + 10;
        drawChestSprite(
          ctx,
          cx,
          cy,
          32,
          foundChestsRef.current.includes(chest.id)
        );
      }

      // Draw NPCs and Male Hero sorted by Y for natural depth overlap
      // Both use the exact same villager scale (~38x42px inside a 48x48 tile)!
      const SPRITE_W = 38;
      const SPRITE_H = 42;
      const actors: { y: number; draw: () => void }[] = NPCS.map((npc, idx) => ({
        y: npc.y * TILE_SIZE,
        draw: () => {
          const nx = Math.round(npc.x * TILE_SIZE - camX) + 5;
          const ny = Math.round(npc.y * TILE_SIZE - camY) + 2;
          const bob = Math.floor((now / 450 + idx) % 2) === 0 ? 0 : -1;
          ctx.fillStyle = "rgba(0,0,0,0.25)";
          ctx.fillRect(nx + 7, ny + 38, 24, 5);
          drawVillager(ctx, nx, ny, SPRITE_W, SPRITE_H, npc.variant, bob);
        },
      }));

      actors.push({
        y: heroPos.current.y,
        draw: () => {
          const hx = Math.round(heroPos.current.x - camX) + 5;
          const hy = Math.round(heroPos.current.y - camY) + 2;
          ctx.fillStyle = "rgba(0,0,0,0.28)";
          ctx.fillRect(hx + 7, hy + 38, 24, 5);
          drawMaleHero(
            ctx,
            hx,
            hy,
            SPRITE_W,
            SPRITE_H,
            heroDir.current,
            Math.floor(walkTick.current),
            false
          );
        },
      });

      actors.sort((a, b) => a.y - b.y);
      actors.forEach((a) => a.draw());

      // Ambient Time-of-Day tint
      if (timeOfDayRef.current === "sunset") {
        ctx.fillStyle = "rgba(249, 115, 22, 0.17)";
        ctx.fillRect(0, 0, vw, vh);
      } else if (timeOfDayRef.current === "night") {
        ctx.fillStyle = "rgba(8, 15, 42, 0.42)";
        ctx.fillRect(0, 0, vw, vh);
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [checkNearbyBuilding, grid, router]);

  // Click / Tap on Canvas to walk or click a building directly
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (showTitle || dialog) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const vw = canvas.width;
    const vh = canvas.height;
    const worldW = MAP_COLS * TILE_SIZE;
    const worldH = MAP_ROWS * TILE_SIZE;
    let camX = heroPos.current.x + TILE_SIZE / 2 - vw / 2;
    let camY = heroPos.current.y + TILE_SIZE / 2 - vh / 2;
    camX = worldW <= vw ? -(vw - worldW) / 2 : Math.max(0, Math.min(worldW - vw, camX));
    camY = worldH <= vh ? -(vh - worldH) / 2 : Math.max(0, Math.min(worldH - vh, camY));

    const worldX = clickX + camX;
    const worldY = clickY + camY;
    const col = Math.floor(worldX / TILE_SIZE);
    const row = Math.floor(worldY / TILE_SIZE);

    const clickedBuilding = BUILDINGS.find(
      (b) =>
        col >= b.x &&
        col < b.x + b.w &&
        row >= b.y &&
        row <= b.y + b.h
    );

    if (clickedBuilding) {
      sound.playConfirm();
      router.push(clickedBuilding.route);
      return;
    }

    targetPoint.current = {
      x: col * TILE_SIZE,
      y: row * TILE_SIZE,
    };
  };

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#0b1633] select-none">
      {/* Main Pixel-Art Village Canvas */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="w-full h-full block pixelated cursor-pointer"
        aria-label="冒険者の村の回遊マップ"
      />

      {/* Top HUD */}
      <div className="fixed top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto">
          <TopHud showPadToggle />
        </div>

        {/* Helpful tiny controls hint on desktop */}
        <div className="hidden lg:block rpg-window px-3 py-1.5 text-xs font-pixel text-slate-200 pointer-events-auto">
          移動: WASD / 矢印 / クリック ｜ 決定: Enter / Space
        </div>
      </div>

      {/* Nearby Doorway Floating Prompt */}
      {nearbyBuilding && !showTitle && !dialog ? (
        <div className="fixed bottom-[86px] left-3 sm:left-6 z-20">
          <button
            type="button"
            onClick={() => {
              sound.playConfirm();
              router.push(nearbyBuilding.route);
            }}
            className="rpg-window px-4 py-2 font-pixel text-sm text-white hover:text-rpg-gold flex items-center gap-2 shadow-xl"
          >
            <span className="dq-cursor text-rpg-gold">▶</span>
            <span>
              {nearbyBuilding.jaLabel} へはいる
            </span>
          </button>
        </div>
      ) : null}

      {/* NPC / Chest Dialogue Window */}
      {dialog ? (
        <div
          onClick={triggerInteract}
          className="fixed bottom-[84px] inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-xl z-40 cursor-pointer"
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

      {/* Bottom-Right Virtual Joycon (visible on mobile, toggleable on desktop) */}
      {!showTitle ? (
        <div
          className={
            player.showPadOnDesktop ? "block" : "block md:hidden"
          }
        >
          <VirtualJoycon
            onVectorChange={(dx, dy) => {
              joyVec.current = { dx, dy };
              if (dx !== 0 || dy !== 0) targetPoint.current = null;
            }}
            onAction={triggerInteract}
            actionLabel={nearbyBuilding ? "はいる" : "しらべる"}
          />
        </div>
      ) : null}

      {/* Persistent DQ Quick Command Menu at Bottom */}
      <div className="fixed bottom-2 inset-x-2 z-20 pointer-events-none">
        <div className="pointer-events-auto">
          <QuickCommandBar compact />
        </div>
      </div>

      {/* First-Visit Title Screen Overlay */}
      {showTitle ? (
        <div className="fixed inset-0 z-50 bg-[#081026]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="rpg-window max-w-md w-full p-6 sm:p-8 text-center">
            <div className="inline-block px-3 py-1 mb-3 text-xs font-pixel bg-rpg-navyLight border border-rpg-gold text-rpg-gold rounded">
              PIXEL ADVENTURE PORTFOLIO
            </div>
            <h1 className="font-pixel text-2xl sm:text-4xl text-white tracking-wider drop-shadow">
              WORLD CREATOR
              <span className="block text-rpg-gold mt-1">QUEST</span>
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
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
