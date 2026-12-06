export const TILE_SIZE = 48;
export const MAP_COLS = 24;
export const MAP_ROWS = 16;

export type TileKind =
  | "grass"
  | "flower"
  | "road"
  | "water"
  | "bridge"
  | "tree"
  | "wall"
  | "door"
  | "fence";

export interface BuildingDef {
  id: string;
  label: string;
  jaLabel: string;
  route: string;
  x: number; // top-left tile col
  y: number; // top-left tile row
  w: number;
  h: number;
  doorX: number;
  doorY: number;
  roofColor: string;
  roofDark: string;
  wallColor: string;
  icon: "guild" | "works" | "photo" | "diary" | "arena" | "post";
}

export interface NpcDef {
  id: string;
  name: string;
  variant: "guild" | "photo" | "inn";
  x: number;
  y: number;
  lines: string[];
}

export interface ChestDef {
  id: string;
  x: number;
  y: number;
  title: string;
  message: string;
  bonusExp: number;
}

export const BUILDINGS: BuildingDef[] = [
  {
    id: "photo",
    label: "PHOTO",
    jaLabel: "写真館",
    route: "/photo",
    x: 4,
    y: 2,
    w: 4,
    h: 3,
    doorX: 6,
    doorY: 5,
    roofColor: "#2563eb",
    roofDark: "#1d4ed8",
    wallColor: "#f3e8d2",
    icon: "photo",
  },
  {
    id: "diary",
    label: "DIARY",
    jaLabel: "宿屋・旅の日誌",
    route: "/diary",
    x: 14,
    y: 2,
    w: 5,
    h: 3,
    doorX: 16,
    doorY: 5,
    roofColor: "#d97706",
    roofDark: "#b45309",
    wallColor: "#f5ebd6",
    icon: "diary",
  },
  {
    id: "guild",
    label: "GUILD",
    jaLabel: "ギルド (Profile)",
    route: "/profile",
    x: 4,
    y: 9,
    w: 4,
    h: 3,
    doorX: 6,
    doorY: 12,
    roofColor: "#7c3aed",
    roofDark: "#5b21b6",
    wallColor: "#ede4d3",
    icon: "guild",
  },
  {
    id: "works",
    label: "WORKS",
    jaLabel: "工房 (制作実績)",
    route: "/works",
    x: 10,
    y: 9,
    w: 4,
    h: 3,
    doorX: 12,
    doorY: 12,
    roofColor: "#0d9488",
    roofDark: "#0f766e",
    wallColor: "#f1e8d6",
    icon: "works",
  },
  {
    id: "arena",
    label: "ARENA",
    jaLabel: "闘技場 (ミニゲーム)",
    route: "/game",
    x: 16,
    y: 9,
    w: 4,
    h: 3,
    doorX: 18,
    doorY: 12,
    roofColor: "#dc2626",
    roofDark: "#991b1b",
    wallColor: "#ebe2d0",
    icon: "arena",
  },
  {
    id: "post",
    label: "POST",
    jaLabel: "伝書鳩ポスト",
    route: "/contact",
    x: 20,
    y: 5,
    w: 2,
    h: 2,
    doorX: 21,
    doorY: 7,
    roofColor: "#0284c7",
    roofDark: "#0369a1",
    wallColor: "#f8fafc",
    icon: "post",
  },
];

export const NPCS: NpcDef[] = [
  {
    id: "npc-guide",
    name: "村の案内人 ルカ",
    variant: "guild",
    x: 10,
    y: 6,
    lines: [
      "ようこそ！ここは World Creator「YUUKI」の冒険の村だよ。",
      "北の『PHOTO』写真館では、ドット絵の額縁をクリックすると本物の高解像度写真が見られるんだ！",
    ],
  },
  {
    id: "npc-cam",
    name: "写真好きの旅人",
    variant: "photo",
    x: 7,
    y: 6,
    lines: [
      "この村の勇者も、よくカメラを下げて旅に出てるよ。",
      "右下のジョイコンやキーボードで歩いて、好きな建物の入口で『A』かEnterを押してみてね。",
    ],
  },
  {
    id: "npc-inn",
    name: "宿屋のマスター",
    variant: "inn",
    x: 15,
    y: 6,
    lines: [
      "東の宿屋『DIARY』には、開発の裏話や旅の日記が『ぼうけんのしょ』として残されているぞ。",
      "腕試しがしたくなったら、南東の赤い屋根『ARENA』闘技場へ行くといい！",
    ],
  },
];

export const CHESTS: ChestDef[] = [
  {
    id: "chest-bridge",
    x: 2,
    y: 13,
    title: "かわべの たからばこ",
    message: "『オールドレンズの 設計メモ』を みつけた！ ボーナス EXP +35 を 獲得！",
    bonusExp: 35,
  },
  {
    id: "chest-forest",
    x: 21,
    y: 2,
    title: "もりの たからばこ",
    message: "『World Creator の ひみつの設計図』を みつけた！ ボーナス EXP +45 を 獲得！",
    bonusExp: 45,
  },
];

export function createVillageGrid(): TileKind[][] {
  const grid: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => "grass" as TileKind)
  );

  // Perimeter trees
  for (let x = 0; x < MAP_COLS; x++) {
    grid[0][x] = "tree";
    grid[MAP_ROWS - 1][x] = "tree";
  }
  for (let y = 0; y < MAP_ROWS; y++) {
    grid[y][0] = "tree";
    grid[y][MAP_COLS - 1] = "tree";
  }

  // River running down col 2 (left side), with wooden bridge at row 7
  for (let y = 1; y < MAP_ROWS - 1; y++) {
    grid[y][2] = y === 7 || y === 8 ? "bridge" : "water";
  }

  // Extra decorative trees
  const extraTrees: [number, number][] = [
    [1, 1], [1, 2], [3, 1], [9, 1], [10, 1], [12, 1], [13, 1],
    [20, 1], [22, 1], [22, 2], [22, 3], [22, 12], [22, 13], [1, 14],
    [9, 14], [14, 14], [21, 14],
  ];
  for (const [tx, ty] of extraTrees) {
    if (grid[ty]?.[tx]) grid[ty][tx] = "tree";
  }

  // Main cobblestone roads
  for (let x = 1; x <= 21; x++) {
    if (grid[7][x] !== "bridge") grid[7][x] = "road";
    if (x >= 4 && x <= 20) grid[8][x] = "road";
  }
  // Vertical central road
  for (let y = 2; y <= 13; y++) {
    grid[y][11] = "road";
    grid[y][12] = "road";
  }
  // Connect doors to main road
  for (const b of BUILDINGS) {
    grid[b.doorY][b.doorX] = "road";
    if (b.doorY < 7) {
      for (let y = b.doorY; y <= 7; y++) grid[y][b.doorX] = "road";
    } else if (b.doorY > 8) {
      for (let y = 8; y <= b.doorY; y++) grid[y][b.doorX] = "road";
    }
  }

  // Decorative flowers
  const flowers: [number, number][] = [
    [3, 4], [3, 10], [8, 4], [9, 5], [13, 5], [19, 3],
    [8, 13], [15, 13], [20, 11], [1, 10], [1, 12],
  ];
  for (const [fx, fy] of flowers) {
    if (grid[fy]?.[fx] === "grass") grid[fy][fx] = "flower";
  }

  // Building footprints (blocked walls) + doorway tile
  for (const b of BUILDINGS) {
    for (let dy = 0; dy < b.h; dy++) {
      for (let dx = 0; dx < b.w; dx++) {
        grid[b.y + dy][b.x + dx] = "wall";
      }
    }
  }

  return grid;
}

export function isTileWalkable(
  grid: TileKind[][],
  col: number,
  row: number
): boolean {
  if (col < 0 || col >= MAP_COLS || row < 0 || row >= MAP_ROWS) return false;
  const tile = grid[row][col];
  if (tile === "tree" || tile === "water" || tile === "wall" || tile === "fence") {
    return false;
  }
  for (const npc of NPCS) {
    if (npc.x === col && npc.y === row) return false;
  }
  for (const chest of CHESTS) {
    if (chest.x === col && chest.y === row) return false;
  }
  return true;
}
