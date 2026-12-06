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

export interface SignSpotDef {
  id: string;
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
  // Bridge + Main east-west cobblestone plaza
  { x: 0.02, y: 0.42, w: 0.88, h: 0.13 },
  // Central cobblestone square bulge
  { x: 0.35, y: 0.39, w: 0.25, h: 0.19 },
  // Path north to Photo Studio doorway
  { x: 0.34, y: 0.30, w: 0.075, h: 0.15 },
  // Path north to Inn / Tavern doorway & outdoor seating
  { x: 0.63, y: 0.32, w: 0.13, h: 0.15 },
  // Central southern lantern avenue
  { x: 0.465, y: 0.52, w: 0.075, h: 0.46 },
  // Southern front lane across Guild Hall & Battle Arena
  { x: 0.26, y: 0.88, w: 0.54, h: 0.10 },
  // Eastern road toward Workshop cottage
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

export const SIGN_SPOTS: SignSpotDef[] = [
  {
    id: "sign-photo",
    speaker: "写真好きの村人",
    x: 0.30,
    y: 0.435,
    lines: [
      "ようこそ！ここは World Creator『YUUKI』の冒険の村だよ。",
      "すぐ上の『PHOTO STUDIO』写真館では、ドット絵の額縁をクリックすると本物の高解像度写真が見られるんだ！",
    ],
  },
  {
    id: "sign-inn",
    speaker: "宿屋のお客さん",
    x: 0.655,
    y: 0.445,
    lines: [
      "右上の『INN / TAVERN』では、焚き火を囲みながら旅の日誌（ブログ）を読めるよ。",
      "南の『BATTLE ARENA』では、きみの勇者キャラでそのままコマンドバトルも遊べるぞ！",
    ],
  },
];

export function isNormalizedWalkable(nx: number, ny: number): boolean {
  if (nx < 0.02 || nx > 0.96 || ny < 0.28 || ny > 0.96) return false;
  return WALKABLE_ZONES.some(
    (z) => nx >= z.x && nx <= z.x + z.w && ny >= z.y && ny <= z.y + z.h
  );
}
