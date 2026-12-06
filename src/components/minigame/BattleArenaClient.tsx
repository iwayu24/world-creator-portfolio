"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Trophy, RotateCcw, Swords } from "lucide-react";
import {
  ENEMIES,
  EnemyDef,
  HERO_ITEMS,
  HERO_SKILLS,
} from "@/game/minigame/battleData";
import { drawMaleHero, drawMonsterSprite } from "@/game/sprites/pixelSprites";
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
  const fxRef = useRef<{
    flashAlpha: number;
    shakeFrames: number;
    heroAttackFrames: number;
    floats: FloatingText[];
  }>({
    flashAlpha: 0,
    shakeFrames: 0,
    heroAttackFrames: 0,
    floats: [],
  });

  // Sync initial stats if localStorage hydrates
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
    fxRef.current.floats.push({ text, color, x, y, ttl: 46 });
  };

  // Canvas battle scene loop (same male hero sprite vs pixel monster)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;

    const render = (now: number) => {
      const W = 480;
      const H = 220;
      ctx.imageSmoothingEnabled = false;

      ctx.save();
      if (fxRef.current.shakeFrames > 0) {
        fxRef.current.shakeFrames -= 1;
        const sx = (Math.random() - 0.5) * 8;
        const sy = (Math.random() - 0.5) * 6;
        ctx.translate(sx, sy);
      }

      // Bright anime JRPG sky & distant mountains
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 140);
      skyGrad.addColorStop(0, "#38bdf8");
      skyGrad.addColorStop(1, "#bae6fd");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, 140);

      // Fluffy pixel clouds
      const cloudShift = Math.floor((now / 90) % 480);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect((60 + cloudShift) % 520 - 40, 26, 56, 14);
      ctx.fillRect((74 + cloudShift) % 520 - 40, 18, 28, 10);
      ctx.fillRect((260 + cloudShift * 0.6) % 520 - 40, 40, 68, 14);

      // Distant mountains
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath();
      ctx.moveTo(0, 140);
      ctx.lineTo(110, 82);
      ctx.lineTo(220, 140);
      ctx.lineTo(350, 74);
      ctx.lineTo(480, 130);
      ctx.lineTo(480, 140);
      ctx.closePath();
      ctx.fill();

      // Sunlit grassy hillside
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(0, 132, W, 88);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(0, 152, W, 68);
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(0, 185, W, 35);

      // Grass blades
      ctx.fillStyle = "#86efac";
      for (let gx = 16; gx < W; gx += 44) {
        ctx.fillRect(gx, 146 + (gx % 12), 6, 3);
      }

      // Hero on left (same male hero character!)
      const lunge = fxRef.current.heroAttackFrames > 0 ? 18 : 0;
      if (fxRef.current.heroAttackFrames > 0) {
        fxRef.current.heroAttackFrames -= 1;
      }
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(92 + lunge, 174, 42, 8);
      drawMaleHero(ctx, 88 + lunge, 122, 48, 54, "right", 0, true);

      // Monster on right (if still alive)
      if (enemyHp > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(326, 174, 56, 8);
        drawMonsterSprite(ctx, currentEnemy.id, 322, 114, 64, 62, now);
      }

      // Flash overlay
      if (fxRef.current.flashAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${fxRef.current.flashAlpha})`;
        ctx.fillRect(0, 0, W, H);
        fxRef.current.flashAlpha = Math.max(0, fxRef.current.flashAlpha - 0.08);
      }

      // Floating damage/heal numbers
      fxRef.current.floats = fxRef.current.floats.filter((f) => f.ttl > 0);
      for (const f of fxRef.current.floats) {
        f.y -= 0.7;
        f.ttl -= 1;
        ctx.font = "bold 18px monospace";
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
      setItemQtys(Object.fromEntries(HERO_ITEMS.map((i) => [i.id, i.initialQty])));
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
            ? `${currentEnemy.name} を たおした！ EXP +${currentEnemy.exp}！ レベルが ${res.newLevel} に あがった！`
            : `${currentEnemy.name} を たおした！ EXP +${currentEnemy.exp} / SCORE +${currentEnemy.score}！`
        );
        return;
      }

      window.setTimeout(() => {
        const raw = Math.max(
          4,
          currentEnemy.atk - Math.floor(player.def * 0.35) + Math.floor(Math.random() * 5)
        );
        sound.playHit();
        fxRef.current.shakeFrames = 8;
        spawnFloat(`-${raw}`, "#f87171", 112, 118);

        const afterHp = Math.max(0, currentHeroHp - raw);
        setHeroHp(afterHp);
        if (afterHp <= 0) {
          setPhase("defeat");
          setMessage(`${player.name} は ちからつきた…… 宿屋で休んで再挑戦しよう！`);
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

    fxRef.current.heroAttackFrames = 12;
    if (isCrit) {
      sound.playCrit();
      fxRef.current.flashAlpha = 0.7;
      fxRef.current.shakeFrames = 10;
      spawnFloat(`会心 ${dmg}!`, "#facc15", 354, 108);
    } else {
      sound.playHit();
      fxRef.current.shakeFrames = 5;
      spawnFloat(`-${dmg}`, "#ffffff", 354, 114);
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
      spawnFloat(`+${healAmount}`, "#4ade80", 112, 116);
      setMessage(`${player.name} は ${skill.name} を となえた！ HPが ${healAmount} かいふく！`);
      runEnemyTurn(enemyHp, nextHp);
    } else {
      const dmg = Math.round(
        (player.atk + atkBonus) * skill.power + Math.random() * 8
      );
      sound.playCrit();
      fxRef.current.heroAttackFrames = 14;
      fxRef.current.flashAlpha = 0.8;
      fxRef.current.shakeFrames = 10;
      spawnFloat(`-${dmg}!`, "#38bdf8", 354, 106);

      const nextEnemyHp = Math.max(0, enemyHp - dmg);
      setEnemyHp(nextEnemyHp);
      setMessage(`${skill.name}！ ${currentEnemy.name} に ${dmg} の 大ダメージ！`);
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
      spawnFloat(`+${item.amount}`, "#4ade80", 112, 116);
      setMessage(`${item.name} を つかった！ HPが ${item.amount} かいふく！`);
    } else if (item.kind === "mp") {
      const nextMp = Math.min(player.maxMp, heroMp + item.amount);
      setHeroMp(nextMp);
      sound.playHeal();
      spawnFloat(`+${item.amount}MP`, "#38bdf8", 112, 116);
      setMessage(`${item.name} を つかった！ MPが ${item.amount} かいふく！`);
    } else {
      setAtkBonus((b) => b + item.amount);
      sound.playShutter();
      spawnFloat(`ATK+${item.amount}`, "#facc15", 112, 116);
      setMessage(`${item.name} を 装填した！ こうげきりょくが ${item.amount} あがった！`);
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
    <div className="space-y-3">
      {/* Opponent Selector */}
      <div className="rpg-window p-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-pixel text-xs text-slate-300 mr-1">
            あいてを選ぶ:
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
                  : "bg-[#0e1b3d] text-slate-200 border-white/30 hover:border-white"
              }`}
            >
              {enemy.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 font-pixel text-xs text-rpg-gold">
          <Trophy className="w-4 h-4" />
          <span>HIGH SCORE: {player.highScore}</span>
        </div>
      </div>

      {/* Main DQ Battle Frame */}
      <div className="rpg-window max-w-3xl mx-auto p-3 sm:p-4 space-y-3">
        {/* Top Status Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="sm:col-span-2 rpg-window bg-[#0e1b3d] px-3 py-1.5 flex flex-wrap items-center justify-between gap-3 font-pixel text-xs sm:text-sm">
            <span className="text-white">{player.name}</span>
            <span className="text-rpg-gold">LV {player.level}</span>
            <span className={heroHp <= player.maxHp * 0.25 ? "text-red-400" : "text-emerald-300"}>
              HP {heroHp}/{player.maxHp}
            </span>
            <span className="text-sky-300">
              MP {heroMp}/{player.maxMp}
            </span>
          </div>
          <div className="rpg-window bg-[#0e1b3d] px-3 py-1.5 flex items-center justify-between font-pixel text-xs sm:text-sm">
            <span className="text-slate-300">SCORE</span>
            <span className="text-rpg-gold">{score}</span>
          </div>
        </div>

        {/* Center Pixel Battle Canvas */}
        <div className="relative border-2 border-white rounded overflow-hidden bg-[#0b1633]">
          <canvas
            ref={canvasRef}
            width={480}
            height={220}
            className="w-full max-h-[210px] object-contain mx-auto block pixelated"
          />
          {/* Enemy HP floating bar */}
          <div className="absolute top-2 right-2 rpg-window px-2.5 py-1 text-[11px] font-pixel">
            <div className="text-white">{currentEnemy.name}</div>
            <div className="w-28 h-2 bg-slate-800 border border-white/50 mt-1 overflow-hidden">
              <div
                className="h-full bg-rose-500 transition-all duration-300"
                style={{
                  width: `${Math.round((enemyHp / currentEnemy.maxHp) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom Command & Message Area */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Command Box */}
          <div className="md:col-span-5 rpg-window bg-[#0e1b3d] p-3">
            {phase === "victory" || phase === "defeat" ? (
              <div className="space-y-2">
                {phase === "victory" && enemyIdx + 1 < ENEMIES.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playConfirm();
                      startEnemy(enemyIdx + 1, false);
                    }}
                    className="w-full text-left px-3 py-2 rounded bg-white/10 hover:bg-white/20 font-pixel text-sm text-rpg-gold flex items-center gap-2"
                  >
                    <Swords className="w-4 h-4" />
                    <span>つぎの強敵（{ENEMIES[enemyIdx + 1].name}）へ！</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    sound.playConfirm();
                    startEnemy(enemyIdx, phase === "defeat");
                  }}
                  className="w-full text-left px-3 py-2 rounded bg-white/5 hover:bg-white/15 font-pixel text-sm text-white flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4 text-sky-300" />
                  <span>もういちど たたかう</span>
                </button>
              </div>
            ) : menuMode === "root" ? (
              <div className="grid grid-cols-2 gap-2 font-pixel text-sm">
                <button
                  type="button"
                  disabled={phase !== "player"}
                  onClick={handleBasicAttack}
                  className="group text-left px-3 py-2 rounded hover:bg-white/10 text-white hover:text-rpg-gold disabled:opacity-50"
                >
                  <span className="dq-cursor text-rpg-gold mr-1.5">▶</span>
                  たたかう
                </button>
                <button
                  type="button"
                  disabled={phase !== "player"}
                  onClick={() => {
                    sound.playCursor();
                    setMenuMode("skill");
                  }}
                  className="group text-left px-3 py-2 rounded hover:bg-white/10 text-white hover:text-rpg-gold disabled:opacity-50"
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
                  className="group text-left px-3 py-2 rounded hover:bg-white/10 text-white hover:text-rpg-gold disabled:opacity-50"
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
                  className="group text-left px-3 py-2 rounded hover:bg-white/10 text-white hover:text-rpg-gold disabled:opacity-50"
                >
                  <span className="opacity-0 group-hover:opacity-100 text-rpg-gold mr-1.5">
                    ▶
                  </span>
                  にげる
                </button>
              </div>
            ) : menuMode === "skill" ? (
              <div className="space-y-1.5 font-pixel text-xs sm:text-sm">
                {HERO_SKILLS.map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => handleUseSkill(sk.id)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-white/10 text-left text-white hover:text-rpg-gold"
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
                  className="w-full text-left px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                >
                  ◀ もどる
                </button>
              </div>
            ) : (
              <div className="space-y-1.5 font-pixel text-xs sm:text-sm">
                {HERO_ITEMS.map((it) => {
                  const qty = itemQtys[it.id] || 0;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      disabled={qty <= 0}
                      onClick={() => handleUseItem(it.id)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-white/10 text-left text-white hover:text-rpg-gold disabled:opacity-40"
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
                  className="w-full text-left px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                >
                  ◀ もどる
                </button>
              </div>
            )}
          </div>

          {/* Battle Message Log */}
          <div className="md:col-span-7 rpg-window bg-[#0e1b3d] p-3.5 flex flex-col justify-between">
            <div>
              <div className="font-pixel text-[11px] text-sky-300 mb-1">
                バトルログ
              </div>
              <p className="font-pixel text-sm sm:text-base text-white leading-relaxed">
                {message}
              </p>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {currentEnemy.desc}
            </p>
          </div>
        </div>
      </div>

      {/* Monster Encyclopedia */}
      <div className="rpg-window p-4">
        <div className="font-pixel text-sm text-rpg-gold mb-3">
          討伐ずかん（{player.defeatedMonsters.length} / {ENEMIES.length} 種類）
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {ENEMIES.map((e) => {
            const defeated = player.defeatedMonsters.includes(e.id);
            return (
              <div
                key={e.id}
                className={`p-2.5 rounded border text-xs font-pixel ${
                  defeated
                    ? "bg-emerald-950/40 border-emerald-400/60 text-emerald-200"
                    : "bg-slate-900/60 border-white/15 text-slate-400"
                }`}
              >
                <div>{defeated ? `★ ${e.name}` : "？？？？？"}</div>
                <div className="text-[10px] mt-0.5 opacity-80">
                  {defeated ? `EXP ${e.exp} / ${e.score}pts` : "未討伐"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
