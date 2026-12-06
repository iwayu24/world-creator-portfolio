"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Swords, Trophy } from "lucide-react";
import {
  ENEMIES,
  EnemyDef,
  HERO_ITEMS,
  HERO_SKILLS,
} from "@/game/minigame/battleData";
import { drawMaleHero } from "@/game/sprites/pixelSprites";
import { drawBattleMonster } from "@/game/sprites/battleMonsters";
import { QuickCommandBar } from "@/components/rpg-ui/QuickCommandBar";
import { usePlayer } from "@/lib/playerStore";
import { sound } from "@/lib/sound";

type MenuMode = "root" | "skill" | "item";
type BattlePhase = "player" | "busy" | "victory" | "defeat";

interface FloatingText {
  text: string;
  color: string;
  x: number;
  y: number;
  ttl: number;
}

interface BattleVfx {
  kind: "slash" | "shutter" | "world-create" | "heal" | "dissolve";
  x: number;
  y: number;
  ttl: number;
  maxTtl: number;
}

export function BattleArenaClient() {
  const { player, recordBattleWin } = usePlayer();

  const [enemyIdx, setEnemyIdx] = useState(0);
  const currentEnemy: EnemyDef = ENEMIES[enemyIdx];

  const [heroHp, setHeroHp] = useState(player.maxHp);
  const [heroMp, setHeroMp] = useState(player.maxMp);
  const [atkBonus, setAtkBonus] = useState(0);
  const [enemyHp, setEnemyHp] = useState(currentEnemy.maxHp);
  const [score, setScore] = useState(0);
  const [itemQtys, setItemQtys] = useState<Record<string, number>>(() =>
    Object.fromEntries(HERO_ITEMS.map((i) => [i.id, i.initialQty]))
  );

  const [menuMode, setMenuMode] = useState<MenuMode>("root");
  const [phase, setPhase] = useState<BattlePhase>("player");
  const [message, setMessage] = useState(
    `${currentEnemy.name} が あらわれた！`
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  const fxRef = useRef<{
    flashAlpha: number;
    shakeFrames: number;
    heroAttackFrames: number;
    heroHitFrames: number;
    enemyAttackFrames: number;
    enemyHitFrames: number;
    floats: FloatingText[];
    vfx: BattleVfx[];
  }>({
    flashAlpha: 0,
    shakeFrames: 0,
    heroAttackFrames: 0,
    heroHitFrames: 0,
    enemyAttackFrames: 0,
    enemyHitFrames: 0,
    floats: [],
    vfx: [],
  });

  useEffect(() => {
    const bg = new Image();
    bg.src = "/art/battle-bg.jpg";
    bg.onload = () => {
      bgImgRef.current = bg;
    };

    const hero = new Image();
    hero.src = "/art/hero-battle.png";
    hero.onload = () => {
      heroImgRef.current = hero;
    };
  }, []);

  useEffect(() => {
    setHeroHp((hp) => Math.min(player.maxHp, Math.max(hp, player.maxHp)));
    setHeroMp((mp) => Math.min(player.maxMp, Math.max(mp, player.maxMp)));
  }, [player.maxHp, player.maxMp]);

  useEffect(() => {
    if (player.soundEnabled) {
      sound.startBgm("battle");
    }
    return () => {
      sound.stopBgm();
    };
  }, [player.soundEnabled]);

  const spawnFloat = (text: string, color: string, x: number, y: number) => {
    fxRef.current.floats.push({ text, color, x, y, ttl: 48 });
  };

  const spawnVfx = (kind: BattleVfx["kind"], x: number, y: number, ttl = 26) => {
    fxRef.current.vfx.push({ kind, x, y, ttl, maxTtl: ttl });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;

    const render = (now: number) => {
      const W = 720;
      const H = 370;
      ctx.imageSmoothingEnabled = false;

      ctx.save();
      if (fxRef.current.shakeFrames > 0) {
        fxRef.current.shakeFrames -= 1;
        const sx = (Math.random() - 0.5) * 10;
        const sy = (Math.random() - 0.5) * 7;
        ctx.translate(sx, sy);
      }

      if (bgImgRef.current) {
        ctx.drawImage(bgImgRef.current, 0, 0, W, H);
      } else {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(0, 210, W, 160);
      }

      // Hero animation offsets
      let heroXOffset = 0;
      if (fxRef.current.heroAttackFrames > 0) {
        fxRef.current.heroAttackFrames -= 1;
        heroXOffset = 36;
      }
      if (fxRef.current.heroHitFrames > 0) {
        fxRef.current.heroHitFrames -= 1;
        heroXOffset = -12;
      }
      const heroBob = Math.round(Math.sin(now / 360) * 2);

      // Ground shadow under hero
      ctx.fillStyle = "rgba(11, 22, 51, 0.30)";
      ctx.beginPath();
      ctx.ellipse(212 + heroXOffset, 290, 44, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw high-craft extracted battle hero (fallback to vector matrix while loading)
      const heroVisible =
        fxRef.current.heroHitFrames === 0 ||
        Math.floor(fxRef.current.heroHitFrames / 2) % 2 === 0;
      if (heroVisible) {
        if (heroImgRef.current) {
          const targetH = 148;
          const targetW = Math.round(
            (heroImgRef.current.width / Math.max(1, heroImgRef.current.height)) *
              targetH
          );
          ctx.drawImage(
            heroImgRef.current,
            152 + heroXOffset,
            148 + heroBob,
            targetW,
            targetH
          );
        } else {
          drawMaleHero(
            ctx,
            162 + heroXOffset,
            168 + heroBob,
            112,
            118,
            "right",
            0,
            true
          );
        }
      }

      // Enemy animation offsets
      let enemyXOffset = 0;
      if (fxRef.current.enemyAttackFrames > 0) {
        fxRef.current.enemyAttackFrames -= 1;
        enemyXOffset = -28;
      }
      if (fxRef.current.enemyHitFrames > 0) {
        fxRef.current.enemyHitFrames -= 1;
        enemyXOffset = 10;
      }

      const enemyVisible =
        enemyHp > 0 &&
        (fxRef.current.enemyHitFrames === 0 ||
          Math.floor(fxRef.current.enemyHitFrames / 2) % 2 === 0);

      if (enemyVisible) {
        ctx.fillStyle = "rgba(11, 22, 51, 0.28)";
        ctx.beginPath();
        ctx.ellipse(508 + enemyXOffset, 268, 40, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        drawBattleMonster(
          ctx,
          currentEnemy.id,
          456 + enemyXOffset,
          168,
          104,
          96,
          now
        );
      }

      // Render crisp Pixel Battle VFX
      fxRef.current.vfx = fxRef.current.vfx.filter((v) => v.ttl > 0);
      for (const v of fxRef.current.vfx) {
        const progress = 1 - v.ttl / v.maxTtl;
        v.ttl -= 1;

        if (v.kind === "slash") {
          const arcLen = 68;
          ctx.strokeStyle = progress < 0.4 ? "#ffffff" : "#facc15";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(v.x - arcLen * 0.5, v.y - arcLen * 0.5 + progress * 24);
          ctx.lineTo(v.x + arcLen * 0.5, v.y + arcLen * 0.4 + progress * 12);
          ctx.stroke();

          ctx.fillStyle = "#fde047";
          for (let i = 0; i < 6; i++) {
            const ang = (Math.PI * 2 * i) / 6;
            const dist = 14 + progress * 38;
            ctx.fillRect(
              Math.round(v.x + Math.cos(ang) * dist),
              Math.round(v.y + Math.sin(ang) * dist),
              5,
              5
            );
          }
        } else if (v.kind === "shutter") {
          const size = Math.round(28 + progress * 90);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.strokeRect(
            Math.round(v.x - size / 2),
            Math.round(v.y - size / 2),
            size,
            size
          );
          ctx.fillStyle = `rgba(254, 240, 138, ${(1 - progress) * 0.6})`;
          ctx.fillRect(
            Math.round(v.x - size / 2),
            Math.round(v.y - size / 2),
            size,
            size
          );
        } else if (v.kind === "world-create") {
          for (let i = -2; i <= 2; i++) {
            const px = v.x + i * 24;
            const pillarH = Math.round((1 - progress) * 140);
            ctx.fillStyle = i % 2 === 0 ? "rgba(56, 189, 248, 0.78)" : "rgba(250, 204, 21, 0.78)";
            ctx.fillRect(px - 6, v.y + 40 - pillarH, 12, pillarH);
          }
        } else if (v.kind === "heal") {
          for (let i = 0; i < 8; i++) {
            const sx = v.x - 36 + i * 11;
            const sy = v.y + 30 - progress * 70 - (i % 3) * 14;
            ctx.fillStyle = i % 2 === 0 ? "#4ade80" : "#fef08a";
            ctx.fillRect(Math.round(sx), Math.round(sy), 5, 5);
          }
        } else if (v.kind === "dissolve") {
          for (let i = 0; i < 16; i++) {
            const ang = (Math.PI * 2 * i) / 16;
            const dist = progress * 75;
            ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#67e8f9";
            ctx.fillRect(
              Math.round(v.x + Math.cos(ang) * dist),
              Math.round(v.y + Math.sin(ang) * dist - progress * 20),
              5,
              5
            );
          }
        }
      }

      // Screen flash overlay
      if (fxRef.current.flashAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${fxRef.current.flashAlpha})`;
        ctx.fillRect(0, 0, W, H);
        fxRef.current.flashAlpha = Math.max(0, fxRef.current.flashAlpha - 0.08);
      }

      // Floating damage/heal numbers
      fxRef.current.floats = fxRef.current.floats.filter((f) => f.ttl > 0);
      for (const f of fxRef.current.floats) {
        f.y -= 0.9;
        f.ttl -= 1;
        ctx.font = "bold 24px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#0b1633";
        ctx.fillText(f.text, f.x + 2, f.y + 2);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }

      ctx.restore();
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [currentEnemy.id, enemyHp]);

  const startEnemy = useCallback(
    (idx: number, resetScore = false) => {
      const target = ENEMIES[idx];
      setEnemyIdx(idx);
      setEnemyHp(target.maxHp);
      setHeroHp(player.maxHp);
      setHeroMp(player.maxMp);
      setAtkBonus(0);
      setItemQtys(
        Object.fromEntries(HERO_ITEMS.map((i) => [i.id, i.initialQty]))
      );
      if (resetScore) setScore(0);
      setMenuMode("root");
      setPhase("player");
      setMessage(`${target.name} が あらわれた！`);
    },
    [player.maxHp, player.maxMp]
  );

  const runEnemyTurn = useCallback(
    (nextEnemyHp: number, currentHeroHp: number) => {
      if (nextEnemyHp <= 0) {
        spawnVfx("dissolve", 508, 212, 32);
        const nextScore = score + currentEnemy.score;
        setScore(nextScore);
        const res = recordBattleWin(
          nextScore,
          currentEnemy.id,
          currentEnemy.exp
        );
        sound.playLevelUp();
        setPhase("victory");
        setMessage(
          res.leveledUp
            ? `${currentEnemy.name} を たおした！ EXP +${currentEnemy.exp}！ LV ${res.newLevel} に あがった！`
            : `${currentEnemy.name} を たおした！ EXP +${currentEnemy.exp} / SCORE +${currentEnemy.score}！`
        );
        return;
      }

      window.setTimeout(() => {
        const raw = Math.max(
          4,
          currentEnemy.atk -
            Math.floor(player.def * 0.35) +
            Math.floor(Math.random() * 5)
        );
        sound.playHit();
        fxRef.current.enemyAttackFrames = 12;
        fxRef.current.heroHitFrames = 14;
        fxRef.current.shakeFrames = 8;
        spawnFloat(`-${raw}`, "#f87171", 216, 148);

        const afterHp = Math.max(0, currentHeroHp - raw);
        setHeroHp(afterHp);
        if (afterHp <= 0) {
          setPhase("defeat");
          setMessage(`${player.name} は ちからつきた…… もういちど 挑戦しよう！`);
        } else {
          setPhase("player");
          setMessage(`${currentEnemy.name} の こうげき！ ${raw} の ダメージ！`);
        }
      }, 650);
    },
    [currentEnemy, player.def, player.name, recordBattleWin, score]
  );

  const handleBasicAttack = () => {
    if (phase !== "player") return;
    setPhase("busy");
    setMenuMode("root");

    const isCrit = Math.random() < 0.22;
    const base = player.atk + atkBonus + Math.floor(Math.random() * 7);
    const dmg = isCrit ? Math.round(base * 1.7) : base;

    fxRef.current.heroAttackFrames = 14;
    fxRef.current.enemyHitFrames = 14;
    spawnVfx("slash", 508, 214, 22);

    if (isCrit) {
      sound.playCrit();
      fxRef.current.flashAlpha = 0.7;
      fxRef.current.shakeFrames = 10;
      spawnFloat(`会心 ${dmg}!`, "#facc15", 506, 152);
    } else {
      sound.playHit();
      fxRef.current.shakeFrames = 5;
      spawnFloat(`-${dmg}`, "#ffffff", 506, 160);
    }

    const nextEnemyHp = Math.max(0, enemyHp - dmg);
    setEnemyHp(nextEnemyHp);
    setMessage(
      isCrit
        ? `かいしんの いちげき！ ${currentEnemy.name} に ${dmg} の ダメージ！`
        : `${player.name} の こうげき！ ${currentEnemy.name} に ${dmg} の ダメージ！`
    );

    runEnemyTurn(nextEnemyHp, heroHp);
  };

  const handleUseSkill = (skillId: string) => {
    if (phase !== "player") return;
    const skill = HERO_SKILLS.find((s) => s.id === skillId);
    if (!skill || heroMp < skill.mpCost) {
      sound.playCancel();
      setMessage("MP が たりない！");
      return;
    }

    setPhase("busy");
    setMenuMode("root");
    const nextMp = heroMp - skill.mpCost;
    setHeroMp(nextMp);

    if (skill.kind === "heal") {
      const healAmount = Math.round(player.maxHp * skill.power);
      const nextHp = Math.min(player.maxHp, heroHp + healAmount);
      setHeroHp(nextHp);
      sound.playHeal();
      spawnVfx("heal", 214, 220, 28);
      spawnFloat(`+${healAmount}`, "#4ade80", 216, 148);
      setMessage(
        `${player.name} は ${skill.name} を となえた！ HPが ${healAmount} かいふく！`
      );
      runEnemyTurn(enemyHp, nextHp);
    } else {
      const dmg = Math.round(
        (player.atk + atkBonus) * skill.power + Math.random() * 8
      );
      sound.playCrit();
      fxRef.current.heroAttackFrames = 16;
      fxRef.current.enemyHitFrames = 16;
      fxRef.current.flashAlpha = 0.8;
      fxRef.current.shakeFrames = 10;
      spawnVfx(
        skill.id === "shutter-flash" ? "shutter" : "world-create",
        508,
        214,
        28
      );
      spawnFloat(`-${dmg}!`, "#38bdf8", 506, 150);

      const nextEnemyHp = Math.max(0, enemyHp - dmg);
      setEnemyHp(nextEnemyHp);
      setMessage(
        `${skill.name}！ ${currentEnemy.name} に ${dmg} の 大ダメージ！`
      );
      runEnemyTurn(nextEnemyHp, heroHp);
    }
  };

  const handleUseItem = (itemId: string) => {
    if (phase !== "player") return;
    const item = HERO_ITEMS.find((i) => i.id === itemId);
    const qty = itemQtys[itemId] || 0;
    if (!item || qty <= 0) {
      sound.playCancel();
      return;
    }

    setPhase("busy");
    setMenuMode("root");
    setItemQtys((prev) => ({ ...prev, [itemId]: qty - 1 }));

    let nextHp = heroHp;
    if (item.kind === "hp") {
      nextHp = Math.min(player.maxHp, heroHp + item.amount);
      setHeroHp(nextHp);
      sound.playHeal();
      spawnVfx("heal", 214, 220, 26);
      spawnFloat(`+${item.amount}`, "#4ade80", 216, 148);
      setMessage(`${item.name} を つかった！ HPが ${item.amount} かいふく！`);
    } else if (item.kind === "mp") {
      const nextMp = Math.min(player.maxMp, heroMp + item.amount);
      setHeroMp(nextMp);
      sound.playHeal();
      spawnVfx("heal", 214, 220, 26);
      spawnFloat(`+${item.amount}MP`, "#38bdf8", 216, 148);
      setMessage(`${item.name} を つかった！ MPが ${item.amount} かいふく！`);
    } else {
      setAtkBonus((b) => b + item.amount);
      sound.playShutter();
      spawnVfx("shutter", 214, 210, 22);
      spawnFloat(`ATK+${item.amount}`, "#facc15", 216, 148);
      setMessage(
        `${item.name} を 装填！ こうげきりょくが ${item.amount} あがった！`
      );
    }

    runEnemyTurn(enemyHp, nextHp);
  };

  const handleRun = () => {
    if (phase !== "player") return;
    sound.playCancel();
    setMessage(`${player.name} は 華麗に ステップを踏んで 仕切り直した！`);
    startEnemy(0, false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b1633] text-slate-100 pb-28">
      <header className="px-3 sm:px-6 pt-3 pb-2 flex items-center justify-between max-w-4xl w-full mx-auto">
        <Link
          href="/"
          onClick={() => sound.playCancel()}
          className="font-pixel text-xs sm:text-sm text-slate-300 hover:text-rpg-gold flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>村へもどる</span>
        </Link>
        <div className="font-pixel text-xs sm:text-sm text-rpg-gold flex items-center gap-1.5">
          <Trophy className="w-4 h-4" />
          <span>HIGH SCORE: {player.highScore}</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 flex flex-col justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
          <div className="sm:col-span-9 rpg-window px-3.5 py-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 font-pixel text-xs sm:text-base">
            <span className="text-white tracking-wider">{player.name}</span>
            <span className="text-rpg-gold">LV {player.level}</span>
            <span
              className={
                heroHp <= player.maxHp * 0.25 ? "text-rose-400" : "text-white"
              }
            >
              HP {heroHp}/{player.maxHp}
            </span>
            <span className="text-sky-300">
              MP {heroMp}/{player.maxMp}
            </span>
          </div>
          <div className="sm:col-span-3 rpg-window px-3.5 py-2 flex items-center justify-between sm:justify-center gap-2 font-pixel text-xs sm:text-base">
            <span className="text-slate-300 sm:hidden">SCORE</span>
            <span className="text-white tracking-wider">SCORE {score}</span>
          </div>
        </div>

        <div className="relative mt-1 border-[3px] border-white shadow-[0_12px_32px_rgba(0,0,0,0.65)] bg-[#081026] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={720}
            height={370}
            className="w-full max-h-[52vh] sm:max-h-[430px] object-cover block pixelated"
          />

          <div className="absolute top-2.5 right-2.5 rpg-window px-2.5 py-1 text-[11px] font-pixel">
            <div className="text-white">{currentEnemy.name}</div>
            <div className="w-28 h-2 bg-slate-900 border border-white/60 mt-1 overflow-hidden">
              <div
                className="h-full bg-rose-500 transition-all duration-300"
                style={{
                  width: `${Math.round((enemyHp / currentEnemy.maxHp) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="absolute top-2.5 left-2.5 max-w-[65%] sm:max-w-md rpg-window px-3 py-1.5">
            <p className="font-pixel text-xs sm:text-sm text-white leading-snug">
              {message}
            </p>
          </div>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[88%] sm:w-[340px] z-10">
            <div className="rpg-window px-4 py-3">
              {phase === "victory" || phase === "defeat" ? (
                <div className="space-y-1.5 font-pixel text-xs sm:text-sm">
                  {phase === "victory" && enemyIdx + 1 < ENEMIES.length ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playConfirm();
                        startEnemy(enemyIdx + 1, false);
                      }}
                      className="w-full text-left px-2 py-1 rounded hover:bg-white/10 text-rpg-gold flex items-center gap-2"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>つぎ（{ENEMIES[enemyIdx + 1].name}）へ！</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      sound.playConfirm();
                      startEnemy(enemyIdx, phase === "defeat");
                    }}
                    className="w-full text-left px-2 py-1 rounded hover:bg-white/10 text-white flex items-center gap-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-sky-300" />
                    <span>もういちど たたかう</span>
                  </button>
                </div>
              ) : menuMode === "root" ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 font-pixel text-sm sm:text-base">
                  <button
                    type="button"
                    disabled={phase !== "player"}
                    onClick={handleBasicAttack}
                    className="group text-left px-1.5 py-0.5 text-white hover:text-rpg-gold disabled:opacity-50"
                  >
                    <span className="dq-cursor text-white group-hover:text-rpg-gold mr-1.5">
                      ▶
                    </span>
                    たたかう
                  </button>
                  <button
                    type="button"
                    disabled={phase !== "player"}
                    onClick={() => {
                      sound.playCursor();
                      setMenuMode("skill");
                    }}
                    className="group text-left px-1.5 py-0.5 text-white hover:text-rpg-gold disabled:opacity-50"
                  >
                    <span className="opacity-0 group-hover:opacity-100 text-rpg-gold mr-1.5">
                      ▶
                    </span>
                    スキル
                  </button>
                  <button
                    type="button"
                    disabled={phase !== "player"}
                    onClick={() => {
                      sound.playCursor();
                      setMenuMode("item");
                    }}
                    className="group text-left px-1.5 py-0.5 text-white hover:text-rpg-gold disabled:opacity-50"
                  >
                    <span className="opacity-0 group-hover:opacity-100 text-rpg-gold mr-1.5">
                      ▶
                    </span>
                    どうぐ
                  </button>
                  <button
                    type="button"
                    disabled={phase !== "player"}
                    onClick={handleRun}
                    className="group text-left px-1.5 py-0.5 text-white hover:text-rpg-gold disabled:opacity-50"
                  >
                    <span className="opacity-0 group-hover:opacity-100 text-rpg-gold mr-1.5">
                      ▶
                    </span>
                    にげる
                  </button>
                </div>
              ) : menuMode === "skill" ? (
                <div className="space-y-1 font-pixel text-xs sm:text-sm">
                  {HERO_SKILLS.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => handleUseSkill(sk.id)}
                      className="w-full flex items-center justify-between px-1.5 py-1 hover:bg-white/10 text-white hover:text-rpg-gold"
                    >
                      <span>▶ {sk.name}</span>
                      <span className="text-sky-300">MP {sk.mpCost}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      sound.playCancel();
                      setMenuMode("root");
                    }}
                    className="w-full text-left px-1.5 py-0.5 text-xs text-slate-400 hover:text-white"
                  >
                    ◀ もどる
                  </button>
                </div>
              ) : (
                <div className="space-y-1 font-pixel text-xs sm:text-sm">
                  {HERO_ITEMS.map((it) => {
                    const qty = itemQtys[it.id] || 0;
                    return (
                      <button
                        key={it.id}
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => handleUseItem(it.id)}
                        className="w-full flex items-center justify-between px-1.5 py-1 hover:bg-white/10 text-white hover:text-rpg-gold disabled:opacity-40"
                      >
                        <span>▶ {it.name}</span>
                        <span className="text-rpg-gold">×{qty}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      sound.playCancel();
                      setMenuMode("root");
                    }}
                    className="w-full text-left px-1.5 py-0.5 text-xs text-slate-400 hover:text-white"
                  >
                    ◀ もどる
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-pixel text-xs text-slate-400 mr-1">
              あいて:
            </span>
            {ENEMIES.map((enemy, idx) => (
              <button
                key={enemy.id}
                type="button"
                onClick={() => {
                  sound.playCursor();
                  startEnemy(idx, false);
                }}
                className={`px-2.5 py-1 rounded text-xs font-pixel border transition-colors ${
                  enemyIdx === idx
                    ? "bg-rpg-gold text-rpg-navy border-white font-bold"
                    : "bg-[#132347] text-slate-200 border-white/25 hover:border-white"
                }`}
              >
                {enemy.name}
              </button>
            ))}
          </div>

          <span className="font-pixel text-xs text-emerald-300">
            討伐ずかん: {player.defeatedMonsters.length} / {ENEMIES.length}
          </span>
        </div>
      </main>

      <footer className="fixed bottom-2.5 inset-x-2 z-30 pointer-events-none">
        <div className="pointer-events-auto">
          <QuickCommandBar compact />
        </div>
      </footer>
    </div>
  );
}
