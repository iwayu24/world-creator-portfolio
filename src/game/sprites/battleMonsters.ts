type Palette = Record<string, string>;

const monsterCache = new Map<string, HTMLCanvasElement>();

function toCanvas(key: string, rows: string[], palette: Palette): HTMLCanvasElement {
  const hit = monsterCache.get(key);
  if (hit) return hit;

  const h = rows.length;
  const w = rows[0]?.length || 28;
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
  monsterCache.set(key, canvas);
  return canvas;
}

const SLIME_PAL: Palette = {
  O: "#0b1428", // crisp dark outline
  W: "#ffffff", // specular highlight
  L: "#a5f3fc", // top cyan highlight
  C: "#22d3ee", // bright cyan body
  c: "#06b6d4", // mid cyan
  D: "#0e7490", // bottom shadow cyan
  E: "#0f172a", // eyes
  K: "#fda4af", // rosy cheeks
  M: "#e11d48", // cheerful mouth inside
  m: "#fb7185", // tongue
};

const SLIME_ROWS = [
  ".............OO.............",
  "............OCCO............",
  "...........OCLLCO...........",
  "..........OCLLCCcO..........",
  ".........OCLLCCCCcO.........",
  "........OCLCCCCCCCcO........",
  ".......OCLCCCCCCCCCCcO......",
  "......OCWWLCCCCCCCCCCcO.....",
  ".....OCWWWLCCCCCCCCCCCcO....",
  "....OCLCCCCCCCCCCCCCCCCcO...",
  "...OCLCCCCCCCCCCCCCCCCCCcO..",
  "...OCCCCCWOCCCCCCWOCCCCCCcO.",
  "..OCCCCCWEOCCCCCWEOCCCCCCcO.",
  "..OCCCCCEEOCCCCCEEOCCCCCCcO.",
  "..OCCKKCCCCCCCCCCCCCCHKKCcO.".replace("H", "C"),
  "..OCCCCCCCCCMMMMMCCCCCCCCcO.",
  "..OCCCCCCCCCMmmmMCCCCCCCCcO.",
  "...OCcCCCCCCCMMMCCCCCCCCcO..",
  "...OCccCCCCCCCCCCCCCCCCccO..",
  "....OCccDDDDDDDDDDDDDDccO...",
  ".....OOccDDDDDDDDDDDDccOO...",
  ".......OOOccDDDDDDcccOOO....",
  "..........OOOOOOOOOOO.......",
];

const GHOST_PAL: Palette = {
  O: "#181438",
  W: "#f8fafc",
  L: "#e0e7ff",
  B: "#a5b4fc",
  D: "#4f46e5",
  d: "#312e81",
  E: "#ef4444",
  Y: "#fde047",
};

const GHOST_ROWS = [
  "...........OOOOOOO..............",
  ".........OOBLLLLLBOO............",
  "........OBLLLLLLLLLBO...........",
  ".......OBLLWWWWWWLLLBO..........",
  "......OBLLWWWWWWWWLLLBO.........",
  ".....OBLLWWddddddWWLLLBO........",
  ".....OBLWddEEddEEddWLBO.........",
  ".....OBLWddYEddEYddWLBO.........",
  ".....OBLLWddddddddWLLBO.........",
  ".....OBLLWWWWWWWWWWLLBO.........",
  "....OBBBLWWWWWWWWWWLBBBO........",
  "....OBBBLWddddddddWLBBBO........",
  "...OBBBBLWddWWWWddWLBDBBO.......",
  "...OBBBBLWWWWWWWWWWLBBBBO.......",
  "..OBBBBBBBBBBBBBBBBBBBBBBO......",
  "..ODBBBBBBBBBBBBBBBBBBBBDO......",
  "..ODDbbBBBBBBBBBBBBBBbbDDO......",
  "...OODbOOBBBBOOBBBBOObDOO.......",
  ".....OO..OBBO..OBBO..OO.........",
  "..........OO....OO..............",
];

const BAT_PAL: Palette = {
  O: "#0f172a",
  P: "#8b5cf6",
  p: "#6d28d9",
  D: "#4c1d95",
  L: "#c4b5fd",
  Y: "#facc15",
  W: "#ffffff",
  C: "#38bdf8",
};

const BAT_WING_UP = [
  "OO........................OO",
  "OLOO.......OOOOOO.......OOLO",
  "OPLOO.....OPPPPPPO.....OOLPO",
  "OPPLOO...OPPPllPPPO...OOLPPO".replace(/l/g, "L"),
  "OPPPLOO.OPPPYPPYPPPO.OOLPPPO",
  ".OPPPLLOOPPPYYYYPPPOOOLPPPO.",
  "..OPPPPPPPPPCCCCPPPPPPPPPO..",
  "...OPPPPPPPCWWWWCPPPPPPPO...",
  "....ODDDDDPCWWWWCPDDDDDO....",
  ".....OOOOOOPCCCCPOOOOOO.....",
  "..........OPPPPPPO..........",
  "..........ODpOOppO..........",
  "...........OO..OO...........",
];

const BAT_WING_DOWN = [
  "..........OOOOOO............",
  ".........OPPPPPPO...........",
  "........OPPPllPPPO..........".replace(/l/g, "L"),
  ".......OPPPYPPYPPPO.........",
  "....OOOOPPPYYYYPPPOOOO......",
  "..OOPPPPPPCCCCCPPPPPPOOO....",
  ".OLPPPPPPPCWWWWCPPPPPPPLO...",
  "OPLPDDDDDPCWWWWCPDDDDDPLPO..",
  "OO.O..OOOOPCCCCPOOOO..O.OO..",
  "..........OPPPPPPO..........",
  "..........ODpOOppO..........",
  "...........OO..OO...........",
  "............................",
];

const DRAGON_PAL: Palette = {
  O: "#1a1110",
  R: "#dc2626",
  r: "#991b1b",
  L: "#f87171",
  Y: "#facc15",
  G: "#fb923c",
  W: "#fef08a",
  C: "#fef9c3",
};

const DRAGON_ROWS = [
  "....OOO.........................OOO.",
  "...OYYO....OO........OO........OYrRO",
  "..OYrRO...OYYO.OOOO.OYYO......OYrRRO",
  ".ORRrRO...OYROORRRRROORYO....ORRrRRO",
  ".ORRRRO....ORRRRRRRRRRRO....ORRRRRO.",
  ".ORrRRRO..ORRRYWRRRRWYRRO..ORrRRRO..",
  "..ORrRRROORRRRRRRRRRRRRRROORrRRRO...",
  "...ORrRRROOORRRYYYYYRRROOORrRRRO....",
  "....OOOrRRROGGYYYYYYYGGORrRRROO.....",
  "......OOORrROYYYYWYYYYORrROOO.......",
  "........OORrROYYWWWYYORrROO.........",
  ".........OORrROYYYYYORrRO...........",
  "..........ORRROOYYYOORRRRO..........",
  "..........ORrRRRRRRRRRrRRRO.........",
  ".........ORrRROOOOOOORrRRrRO........",
  "........ORrROO........OORrRRO.......",
  ".......OYYOO............OORrRO......",
  ".......OOO...............OOYYO......",
  "...........................OOO......",
];

export function drawBattleMonster(
  ctx: CanvasRenderingContext2D,
  monsterId: string,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  timeMs: number
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const bob = Math.round(Math.sin(timeMs / 260) * 4);

  if (monsterId === "blue-slime") {
    const sp = toCanvas("bm-slime", SLIME_ROWS, SLIME_PAL);
    // Subtle bouncy squash-and-stretch
    const sq = Math.sin(timeMs / 240) * 0.04;
    const drawW = Math.round(dw * (1 + sq));
    const drawH = Math.round(dh * (1 - sq));
    const offsetX = Math.round((dw - drawW) / 2);
    const offsetY = dh - drawH + bob;
    ctx.drawImage(sp, dx + offsetX, dy + offsetY, drawW, drawH);

    // Twinkling pixel sparkles matching mockup_03
    const phase = Math.floor(timeMs / 220) % 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(dx - 8, dy + 16 + phase * 4, 4, 4);
    ctx.fillRect(dx + dw + 6, dy + 22 - phase * 4, 4, 4);
    ctx.fillStyle = "#a5f3fc";
    ctx.fillRect(dx + dw - 10, dy - 6 + phase * 3, 3, 3);
    ctx.fillRect(dx + 6, dy - 8 - phase * 3, 3, 3);
  } else if (monsterId === "404-ghost") {
    const sp = toCanvas("bm-ghost", GHOST_ROWS, GHOST_PAL);
    ctx.drawImage(sp, dx, dy + bob * 1.4, dw, dh);
    // Floating digital glitch sparks
    if (Math.floor(timeMs / 180) % 2 === 0) {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(dx - 6, dy + 20, 6, 3);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(dx + dw + 2, dy + 38, 6, 3);
    }
  } else if (monsterId === "shutter-bat") {
    const flap = Math.floor(timeMs / 160) % 2 === 0;
    const sp = toCanvas(
      `bm-bat-${flap ? 1 : 0}`,
      flap ? BAT_WING_UP : BAT_WING_DOWN,
      BAT_PAL
    );
    ctx.drawImage(sp, dx, dy + bob, dw, dh);
  } else {
    const sp = toCanvas("bm-dragon", DRAGON_ROWS, DRAGON_PAL);
    ctx.drawImage(sp, dx - 8, dy + Math.round(bob * 0.7), dw + 16, dh + 8);
    // Flame embers around dragon
    const emberY = dy + dh - ((timeMs * 0.04) % 36);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(dx - 4, Math.round(emberY), 4, 4);
    ctx.fillStyle = "#fb923c";
    ctx.fillRect(dx + dw + 4, Math.round(emberY - 12), 4, 4);
  }

  ctx.restore();
}
