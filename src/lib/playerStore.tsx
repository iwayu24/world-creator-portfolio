"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { sound } from "@/lib/sound";

export type TimeOfDay = "day" | "sunset" | "night";

export interface PlayerState {
  name: string;
  job: string;
  level: number;
  exp: number;
  nextExp: number;
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  highScore: number;
  defeatedMonsters: string[];
  foundChests: string[];
  soundEnabled: boolean;
  timeOfDay: TimeOfDay;
  showPadOnDesktop: boolean;
}

const STORAGE_KEY = "world-creator-quest-save-v1";

const DEFAULT_STATE: PlayerState = {
  name: "YUUKI",
  job: "World Creator",
  level: 12,
  exp: 40,
  nextExp: 120,
  maxHp: 110,
  maxMp: 42,
  atk: 26,
  def: 18,
  highScore: 0,
  defeatedMonsters: [],
  foundChests: [],
  soundEnabled: false,
  timeOfDay: "day",
  showPadOnDesktop: false,
};

interface PlayerContextValue {
  player: PlayerState;
  hydrated: boolean;
  gainExp: (amount: number) => { leveledUp: boolean; newLevel: number };
  recordBattleWin: (
    score: number,
    monsterId: string,
    expEarned: number
  ) => { leveledUp: boolean; newLevel: number };
  openChest: (chestId: string, bonusExp: number) => boolean;
  toggleSound: () => void;
  cycleTimeOfDay: () => void;
  toggleDesktopPad: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function applyExpGain(prev: PlayerState, amount: number): PlayerState {
  let level = prev.level;
  let exp = prev.exp + amount;
  let nextExp = prev.nextExp;
  let maxHp = prev.maxHp;
  let maxMp = prev.maxMp;
  let atk = prev.atk;
  let def = prev.def;

  while (exp >= nextExp) {
    exp -= nextExp;
    level += 1;
    nextExp = Math.round(nextExp * 1.28);
    maxHp += 12;
    maxMp += 5;
    atk += 3;
    def += 2;
  }

  return {
    ...prev,
    level,
    exp,
    nextExp,
    maxHp,
    maxMp,
    atk,
    def,
  };
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<PlayerState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PlayerState>;
        setPlayer((prev) => ({
          ...prev,
          ...parsed,
          soundEnabled: false, // Always default muted on page reload for browser etiquette
        }));
      }
    } catch {
      // Ignore invalid localStorage state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
    } catch {
      // Ignore quota errors
    }
  }, [player, hydrated]);

  useEffect(() => {
    sound.setEnabled(player.soundEnabled);
  }, [player.soundEnabled]);

  const gainExp = useCallback(
    (amount: number) => {
      let leveledUp = false;
      let newLevel = player.level;
      setPlayer((prev) => {
        const next = applyExpGain(prev, amount);
        leveledUp = next.level > prev.level;
        newLevel = next.level;
        return next;
      });
      return { leveledUp, newLevel };
    },
    [player.level]
  );

  const recordBattleWin = useCallback(
    (score: number, monsterId: string, expEarned: number) => {
      let leveledUp = false;
      let newLevel = player.level;
      setPlayer((prev) => {
        const withExp = applyExpGain(prev, expEarned);
        leveledUp = withExp.level > prev.level;
        newLevel = withExp.level;
        const defeated = prev.defeatedMonsters.includes(monsterId)
          ? prev.defeatedMonsters
          : [...prev.defeatedMonsters, monsterId];
        return {
          ...withExp,
          highScore: Math.max(prev.highScore, score),
          defeatedMonsters: defeated,
        };
      });
      return { leveledUp, newLevel };
    },
    [player.level]
  );

  const openChest = useCallback(
    (chestId: string, bonusExp: number) => {
      if (player.foundChests.includes(chestId)) return false;
      setPlayer((prev) => {
        if (prev.foundChests.includes(chestId)) return prev;
        const next = applyExpGain(prev, bonusExp);
        return {
          ...next,
          foundChests: [...prev.foundChests, chestId],
        };
      });
      return true;
    },
    [player.foundChests]
  );

  const toggleSound = useCallback(() => {
    setPlayer((prev) => {
      const next = !prev.soundEnabled;
      sound.setEnabled(next);
      if (next) sound.playConfirm();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const cycleTimeOfDay = useCallback(() => {
    sound.playCursor();
    setPlayer((prev) => {
      const order: TimeOfDay[] = ["day", "sunset", "night"];
      const next = order[(order.indexOf(prev.timeOfDay) + 1) % order.length];
      return { ...prev, timeOfDay: next };
    });
  }, []);

  const toggleDesktopPad = useCallback(() => {
    sound.playCursor();
    setPlayer((prev) => ({
      ...prev,
      showPadOnDesktop: !prev.showPadOnDesktop,
    }));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        player,
        hydrated,
        gainExp,
        recordBattleWin,
        openChest,
        toggleSound,
        cycleTimeOfDay,
        toggleDesktopPad,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error("usePlayer must be used inside PlayerProvider");
  }
  return ctx;
}
