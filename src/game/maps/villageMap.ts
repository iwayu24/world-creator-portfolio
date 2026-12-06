import type { NpcKind } from "@/game/sprites/overworldSprites";

export const MAP_IMG_WIDTH = 1376;
export const MAP_IMG_HEIGHT = 768;

export interface NormalizedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BuildingDef {
  id: string;
  label: string;
  jaLabel: string;
  route: string;
  box: NormalizedRect;
  doorX: number;
  doorY: number;
}

export interface ChestDef {
  id: string;
  x: number;
  y: number;
  title: string;
  message: string;
  bonusExp: number;
}

export interface AnimatedNpcDef {
  id: string;
  kind: NpcKind;
  speaker: string;
  x: number;
  y: number;
  lines: string[];
}

export const BUILDINGS: BuildingDef[] = [
  {
    id: "photo",
    label: "PHOTO STUDIO",
    jaLabel: "写真館 (PHOTO)",
    route: "/photo",
    box: { x: 0.21, y: 0.04, w: 0.22, h: 0.30 },
    doorX: 0.375,
    doorY: 0.32,
  },
  {
    id: "diary",
    label: "INN / TAVERN",
    jaLabel: "宿屋・旅の日誌 (DIARY)",
    route: "/diary",
    box: { x: 0.62, y: 0.0, w: 0.30, h: 0.36 },
    doorX: 0.685,
    doorY: 0.35,
  },
  {
    id: "guild",
    label: "GUILD HALL",
    jaLabel: "ギルド (PROFILE)",
    route: "/profile",
    box: { x: 0.17, y: 0.49, w: 0.25, h: 0.44 },
    doorX: 0.30,
    doorY: 0.90,
  },
  {
    id: "arena",
    label: "BATTLE ARENA",
    jaLabel: "闘技場 (GAME)",
    route: "/game",
    box: { x: 0.56, y: 0.53, w: 0.23, h: 0.41 },
    doorX: 0.685,
    doorY: 0.91,
  },
  {
    id: "works",
    label: "WORKSHOP",
    jaLabel: "工房 (WORKS)",
    route: "/works",
    box: { x: 0.87, y: 0.46, w: 0.125, h: 0.29 },
    doorX: 0.905,
    doorY: 0.72,
  },
  {
    id: "post",
    label: "POST",
    jaLabel: "伝書鳩ポスト (CONTACT)",
    route: "/contact",
    box: { x: 0.745, y: 0.83, w: 0.06, h: 0.11 },
    doorX: 0.775,
    doorY: 0.90,
  },
];

// Walkable cobblestone paths, bridge, and front courtyards matching village-map.jpg
const WALKABLE_ZONES: NormalizedRect[] = [
  { x: 0.02, y: 0.42, w: 0.88, h: 0.13 },
  { x: 0.35, y: 0.39, w: 0.25, h: 0.19 },
  { x: 0.34, y: 0.30, w: 0.075, h: 0.15 },
  { x: 0.63, y: 0.32, w: 0.13, h: 0.15 },
  { x: 0.465, y: 0.52, w: 0.075, h: 0.46 },
  { x: 0.26, y: 0.88, w: 0.54, h: 0.10 },
  { x: 0.76, y: 0.48, w: 0.18, h: 0.10 },
  { x: 0.85, y: 0.54, w: 0.10, h: 0.22 },
];

export const CHESTS: ChestDef[] = [
  {
    id: "chest-bridge",
    x: 0.23,
    y: 0.435,
    title: "かわべの たからばこ",
    message:
      "『オールドレンズの 設計メモ』を みつけた！ ボーナス EXP +35 を 獲得！",
    bonusExp: 35,
  },
  {
    id: "chest-plaza",
    x: 0.84,
    y: 0.56,
    title: "こうぼうの たからばこ",
    message:
      "『World Creator の ひみつの設計図』を みつけた！ ボーナス EXP +45 を 獲得！",
    bonusExp: 45,
  },
];

export const ANIMATED_NPCS: AnimatedNpcDef[] = [
  {
    id: "npc-guide",
    kind: "guide",
    speaker: "ギルドの案内人 ルカ",
    x: 0.43,
    y: 0.535,
    lines: [
      "ようこそ！ここは World Creator『YUUKI』の冒険の村だよ。",
      "左下の『GUILD HALL』でプロフィール、右下の『BATTLE ARENA』ではミニゲームが遊べるよ！",
    ],
  },
  {
    id: "npc-photographer",
    kind: "photographer",
    speaker: "旅の写真家 ソラ",
    x: 0.355,
    y: 0.415,
    lines: [
      "すぐ北の『PHOTO STUDIO』写真館はもう覗いたかい？",
      "ドット絵の額縁をクリックすると、ピントが合うように高解像度の実写写真が開く仕掛けなんだ！",
    ],
  },
  {
    id: "npc-slime",
    kind: "mini-slime",
    speaker: "村の相棒 ミニスライム",
    x: 0.59,
    y: 0.48,
    lines: [
      "ぷるぷるっ！（ぼく わるいスライムじゃないよ！）",
      "東の『INN / TAVERN』には 焚き火を囲んで書いた『旅の日誌』が 置かれているみたい！",
    ],
  },
];

export function isNormalizedWalkable(nx: number, ny: number): boolean {
  if (nx < 0.02 || nx > 0.96 || ny < 0.28 || ny > 0.96) return false;
  return WALKABLE_ZONES.some(
    (z) => nx >= z.x && nx <= z.x + z.w && ny >= z.y && ny <= z.y + z.h
  );
}
