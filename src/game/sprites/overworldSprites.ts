import { Direction } from "@/game/sprites/pixelSprites";

type Palette = Record<string, string>;

const cache = new Map<string, HTMLCanvasElement>();

function toCanvas(key: string, rows: string[], palette: Palette): HTMLCanvasElement {
  const hit = cache.get(key);
  if (hit) return hit;

  const h = rows.length;
  const w = rows[0]?.length || 24;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  cache.set(key, canvas);
  return canvas;
}

function flipX(rows: string[]): string[] {
  return rows.map((r) => r.split("").reverse().join(""));
}

const HERO_PAL: Palette = {
  O: "#0f1524", // crisp dark outline
  H: "#1e2336", // dark spiky hair
  h: "#3b4664", // hair highlight
  S: "#ffd4ae", // warm skin
  s: "#e09f74", // skin shadow
  E: "#121829", // iris
  W: "#ffffff", // eye shine
  R: "#d63838", // scarf red
  Q: "#f25c5c", // scarf highlight
  r: "#961e1e", // scarf shadow
  B: "#176d8d", // teal tunic
  T: "#2892b8", // tunic highlight
  b: "#0e465c", // tunic shadow
  L: "#784c2a", // leather satchel / boots
  l: "#ad7446", // leather highlight
  C: "#dbeafe", // buckle / camera silver
  P: "#ded7c2", // cream trousers
  p: "#b5ac94", // trouser shadow
};

// 24x28 Male Hero Down
const HERO_DOWN_TOP = [
  ".......O......OO........",
  "......OHO..OOOHHO.O.....",
  ".....OHhHOOOHHHhHOHO....",
  "....OHHHHHHHHHHHHHhHO...",
  "...OHhHHHHHHHHHHHHHHHO..",
  "...OHHHHHHhHHHHhHHHHHO..",
  "....OHHHSSHHHHHHSSSHO...",
  "....OHSSSWESSSSEWSSHO...",
  "....OSSSSESSssSESSsSO...",
  ".....OSSSSsSSSSsSSSO....",
  "......OSSSSSSSSSSSO.....",
  ".....OOORRRRRRRQROOO....",
  "....ORQRRRRRRRRRRRRRO...",
  "....OrRROOBTTTTBOOrRO...",
  "....O.rOOBBLBBTBOO.O....",
  ".....OllOBBBLBBBO.......",
  ".....OLlOBBBBLBBO.......",
  ".....OLlOBBBLCBBBO......",
  ".....OOlOBBBBBBBCO......",
  "......OOBBBBBBBBBO......",
  ".......OPPPPPPPPO.......",
  ".......OPpPO.OPpO.......",
];

const HERO_DOWN_LEGS_IDLE = [
  ".......OPpO...OPpO......",
  ".......OLLO...OLLO......",
  ".......OLlO...OLlO......",
  ".......OOOO...OOOO......",
  "........................",
  "........................",
];

const HERO_DOWN_LEGS_L = [
  "......OLLO....OPpO......",
  "......OLlO....OLLO......",
  "......OOOO....OOOO......",
  "........................",
  "........................",
  "........................",
];

const HERO_DOWN_LEGS_R = [
  ".......OPpO....OLLO.....",
  ".......OLLO....OLlO.....",
  ".......OOOO....OOOO.....",
  "........................",
  "........................",
  "........................",
];

// 24x28 Male Hero Up
const HERO_UP_TOP = [
  ".......O......OO........",
  "......OHO..OOOHHO.O.....",
  ".....OHHHHHHHHHHHHOHO...",
  "....OHHhHHHHHHHHHHhHO...",
  "...OHHHHHHHHHHHHHHHHHHO.",
  "...OHHHHHhHHHHHHhHHHHHO.",
  "....OHHHHHHHHHHHHHHHHO..",
  "....OHHHHHHHHHHHHHHHHO..",
  ".....OHHHHHHHHHHHHHHO...",
  "......OHHHHHHHHHHHHO....",
  ".....OOORRRRRRRRRROOO...",
  "....ORRRRRQRRRRRQRRRRO..",
  "....ORRRRRRRRRRRRRRRRO..",
  "....ORrRRRRRRRRRRRrRRO..",
  ".....ORRRRRRRRRRRRRRO...",
  ".....OORrRRRRRRRRrROO...",
  "......OOBBBBBBBBBBOO....",
  "......OllOBBBBBBOOO.....",
  "......OLLOBBBBBBO.......",
  ".......OOBBBBBBO........",
  ".......OPPPPPPPPO.......",
  ".......OPpPO.OPpO.......",
];

// 24x28 Male Hero Right (facing right with fluttering scarf tail)
const HERO_RIGHT_TOP = [
  ".......O....OOO.........",
  "......OHO.OOHHHOO.......",
  ".....OHhHOHHHHHHHHHO....",
  "....OHHHHHHHHHHHHHhHO...",
  "...OHhHHHHHHHHHHHHHHHO..",
  "...OHHHHHHHHhHHSSSHO....",
  "....OHHHHHHSSSSSWESO....",
  ".....OHHHHSSSSSSSESO....",
  "......OOHHSSSSsSSSO.....",
  ".......OSSSSSSSSSO......",
  "..OOOOOOORRRRRQROO......",
  ".ORQRRRRRRRRRRRRRRO.....",
  "OOrRRRRrOOBTTTTBBO......",
  "..OOOOO.OOBBLTTBBO......",
  ".......OllOBBLBBBO......",
  "......OLlLOBBBLBBO......",
  "......OLlLOBBLCBBCO.....",
  "......OOlOOBBBBBBBO.....",
  ".......OO.OBBBBBBBO.....",
  ".........OPPPPPPPPO.....",
  ".........OPpPOOPpO......",
  ".........OPpO.OPpO......",
];

const HERO_RIGHT_LEGS_IDLE = [
  ".........OLLO.OLLO......",
  ".........OLlO.OLlO......",
  ".........OOOO.OOOO......",
  "........................",
  "........................",
  "........................",
];

const HERO_RIGHT_LEGS_L = [
  "........OLLO...OPpO.....",
  "........OLlO...OLLO.....",
  "........OOOO...OOOO.....",
  "........................",
  "........................",
  "........................",
];

const HERO_RIGHT_LEGS_R = [
  ".........OPpO..OLLO.....",
  ".........OLLO..OLlO.....",
  ".........OOOO..OOOO.....",
  "........................",
  "........................",
  "........................",
];

export function drawOverworldHero(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  direction: Direction,
  frameIndex: number,
  bobOffset = 0
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const phase = frameIndex % 4; // 0 idle, 1 stepL, 2 idle, 3 stepR
  let rows: string[];

  if (direction === "down") {
    const legs =
      phase === 1
        ? HERO_DOWN_LEGS_L
        : phase === 3
        ? HERO_DOWN_LEGS_R
        : HERO_DOWN_LEGS_IDLE;
    rows = [...HERO_DOWN_TOP, ...legs];
  } else if (direction === "up") {
    const legs =
      phase === 1
        ? HERO_DOWN_LEGS_L
        : phase === 3
        ? HERO_DOWN_LEGS_R
        : HERO_DOWN_LEGS_IDLE;
    rows = [...HERO_UP_TOP, ...legs];
  } else if (direction === "right") {
    const legs =
      phase === 1
        ? HERO_RIGHT_LEGS_L
        : phase === 3
        ? HERO_RIGHT_LEGS_R
        : HERO_RIGHT_LEGS_IDLE;
    rows = [...HERO_RIGHT_TOP, ...legs];
  } else {
    const legs =
      phase === 1
        ? HERO_RIGHT_LEGS_L
        : phase === 3
        ? HERO_RIGHT_LEGS_R
        : HERO_RIGHT_LEGS_IDLE;
    rows = flipX([...HERO_RIGHT_TOP, ...legs]);
  }

  const sp = toCanvas(`hero24-${direction}-${phase}`, rows, HERO_PAL);
  ctx.drawImage(sp, dx, dy + bobOffset, dw, dh);
  ctx.restore();
}

export type NpcKind = "guide" | "photographer" | "mini-slime";

const GUIDE_PAL: Palette = {
  O: "#141824",
  H: "#7c4724",
  h: "#ad6a3b",
  S: "#ffd9b8",
  s: "#e3a67c",
  E: "#141824",
  W: "#ffffff",
  C: "#d97706", // amber guild cloak
  c: "#b45309",
  Y: "#fde68a", // cream tunic
  B: "#4b2e1b", // boots
};

const PHOTO_PAL: Palette = {
  O: "#141824",
  H: "#2e3a52", // dark beret + hair
  h: "#51648a",
  S: "#ffd9b8",
  s: "#e3a67c",
  E: "#141824",
  W: "#ffffff",
  C: "#2563eb", // cobalt jacket
  c: "#1d4ed8",
  Y: "#f1f5f9", // white tee + camera silver
  K: "#334155", // camera body
  B: "#4b2e1b",
};

const GUIDE_DOWN = [
  "........OOOOOOO.........",
  ".......OHHHHHHHO........",
  "......OHhHHHHHhHO.......",
  ".....OHHHHHHHHHHHO......",
  ".....OHHSSSSSSSHHO......",
  ".....OSSSWESSEWSSO......",
  ".....OSSSSsSSsSSSO......",
  "......OSSSSSSSSSO.......",
  ".....OOCCCCCCCCCOO......",
  "....OCcCCYYYYYCCcCO.....",
  "....OCcCCYYYYYCCcCO.....",
  "....OCCCCCYYYCCCCCO.....",
  ".....OCCCYYYYYCCCO......",
  ".....OCCCYYYYYCCCO......",
  "......OCCYYYYYCCO.......",
  "......OCCCCCCCCCO.......",
  ".......OYYO..OYYO.......",
  ".......OBBO..OBBO.......",
  ".......OOOO..OOOO.......",
];

const GUIDE_RIGHT = [
  "........OOOOOOO.........",
  ".......OHHHHHHHO........",
  "......OHhHHHHHHHO.......",
  "......OHHHHHSSSHO.......",
  "......OHHHSSSSWEO.......",
  "......OHHSSSSSSSO.......",
  ".......OSSSSsSSO........",
  "......OOCCCCCCCOO.......",
  ".....OCCcYYYYCCcCO......",
  ".....OCCcYYYYCCcCO......",
  ".....OCCCCYYYCCCCO......",
  "......OCCCYYYCCCO.......",
  "......OCCCCCCCCC0.......".replace("0", "O"),
  ".......OCCCCCCC0........".replace("0", "O"),
  ".......OYYO.OYYO........",
  ".......OBBO.OBBO........",
  ".......OOOO.OOOO........",
];

const PHOTO_DOWN = [
  "......OOOOOOOOOO........",
  ".....OHhHHHHHHHHHO......",
  "....OHHHHHHHHHHHHHO.....",
  ".....OOOHHHHHHHOOO......",
  ".....OHSSSSSSSSSHO......",
  ".....OSSSWESSEWSSO......",
  ".....OSSSSsSSsSSSO......",
  "......OSSSSSSSSSO.......",
  ".....OOCCCCCCCCCOO......",
  "....OCcCCYYYYYCCcCO.....",
  "....OCcCCYKKKYCCcCO.....",
  "....OCCCCKYWYKCCCCO.....",
  ".....OCCCKKKKKCCCO......",
  ".....OCCCYYYYYCCCO......",
  "......OCCYYYYYCCO.......",
  "......OCCCCCCCCCO.......",
  ".......OYYO..OYYO.......",
  ".......OBBO..OBBO.......",
  ".......OOOO..OOOO.......",
];

const PHOTO_RIGHT = [
  "......OOOOOOOOOO........",
  ".....OHhHHHHHHHHHO......",
  "....OHHHHHHHHHHHHHO.....",
  ".....OOOHHHHHSSHO.......",
  "......OHHHSSSSWEO.......",
  "......OHHSSSSSSSO.......",
  ".......OSSSSsSSO........",
  "......OOCCCCCCCOO.......",
  ".....OCCcYYYYCCcCO......",
  ".....OCCcYKKKYCCCO......",
  ".....OCCCCKYWYKCCO......",
  "......OCCCKKKKCCCO......",
  "......OCCCCCCCCCO.......",
  ".......OCCCCCCCCO.......",
  ".......OYYO.OYYO........",
  ".......OBBO.OBBO........",
  ".......OOOO.OOOO........",
];

const MINI_SLIME_PAL: Palette = {
  O: "#0b1633",
  C: "#22d3ee",
  c: "#0891b2",
  L: "#a5f3fc",
  W: "#ffffff",
  E: "#0f172a",
  P: "#fda4af",
};

const MINI_SLIME = [
  ".......OO.......",
  "......OCCO......",
  ".....OCLLCO.....",
  "....OCLCCCcO....",
  "...OCLCCCCCcO...",
  "..OCLCCCCCCCcO..",
  ".OCCEWCCCCWECCcO",
  ".OCCEECCCCEECCcO",
  ".OCPPCCCCCCPPcCO",
  ".OCCCCCCCCCCCCcO",
  "..OCcCCCCCCccCO.",
  "...OOccccccOO...",
  ".....OOOOOO.....",
];

export function drawAnimatedNpc(
  ctx: CanvasRenderingContext2D,
  kind: NpcKind,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  facing: Direction,
  timeMs: number
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (kind === "mini-slime") {
    const hop = Math.abs(Math.sin(timeMs / 280)) * -4;
    const sw = Math.round(dw * 0.85);
    const sh = Math.round(dh * 0.72);
    const sx = dx + Math.round((dw - sw) / 2);
    const sy = dy + dh - sh + Math.round(hop);
    const sp = toCanvas("npc-mini-slime", MINI_SLIME, MINI_SLIME_PAL);
    ctx.drawImage(sp, sx, sy, sw, sh);

    // Tiny pixel sparkle
    if (Math.floor(timeMs / 350) % 2 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx - 2, sy + 2, 2, 2);
      ctx.fillRect(sx + sw, sy + 5, 2, 2);
    }
    ctx.restore();
    return;
  }

  const pal = kind === "guide" ? GUIDE_PAL : PHOTO_PAL;
  const bob = Math.floor(timeMs / 460) % 2 === 0 ? 0 : -1;

  let rows: string[];
  if (facing === "right") {
    rows = kind === "guide" ? GUIDE_RIGHT : PHOTO_RIGHT;
  } else if (facing === "left") {
    rows = flipX(kind === "guide" ? GUIDE_RIGHT : PHOTO_RIGHT);
  } else {
    rows = kind === "guide" ? GUIDE_DOWN : PHOTO_DOWN;
  }

  const sp = toCanvas(`npc-${kind}-${facing}`, rows, pal);
  ctx.drawImage(sp, dx, dy + bob, dw, dh);

  // Subtle camera lens glint on traveling photographer
  if (kind === "photographer" && Math.floor(timeMs / 900) % 4 === 0) {
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(dx + Math.round(dw * 0.45), dy + Math.round(dh * 0.56), 3, 3);
  }

  ctx.restore();
}
