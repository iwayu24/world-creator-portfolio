"use client";

import React, { useEffect, useRef } from "react";

export type Direction = "down" | "up" | "left" | "right";

type Palette = Record<string, string>;

const spriteCache = new Map<string, HTMLCanvasElement>();

function renderMatrixToCanvas(
  key: string,
  rows: string[],
  palette: Palette
): HTMLCanvasElement {
  const existing = spriteCache.get(key);
  if (existing) return existing;

  const height = rows.length;
  const width = rows[0]?.length || 16;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    for (let y = 0; y < height; y++) {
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
  spriteCache.set(key, canvas);
  return canvas;
}

const HERO_PALETTE: Palette = {
  O: "#101626", // dark outline
  H: "#1f2433", // spiky dark hair
  h: "#3b4259", // hair highlight
  S: "#ffd4b2", // skin
  s: "#e6ab82", // skin shadow
  E: "#161d2e", // eyes
  W: "#ffffff", // eye shine / sword glint
  R: "#d63b3b", // red scarf / cape
  r: "#9e2323", // scarf shadow
  B: "#1d7a9c", // hero teal-blue tunic
  b: "#14536e", // tunic shadow
  T: "#2ea3c9", // tunic highlight
  L: "#6e472b", // leather belt / boots / satchel
  l: "#9a6842", // leather highlight
  C: "#cbd5e1", // camera silver
  P: "#dcd6c4", // hero trousers
  D: "#8b5a2b", // wooden sword blade
  d: "#b57d47", // wooden sword highlight
};

// 16x18 Male Hero for Overworld (matches small villager proportion!)
const HERO_DOWN_IDLE = [
  "....O.OOOO.O....",
  "...OHHHHHHHHO...",
  "..OHhHHHHHHhHO..",
  "...OHHHHHHHHO...",
  "..OSSSSSSSSSSO..",
  "..OOSESSSSESOO..",
  "...OSSSSSSSSO...",
  "...OORRRRRROO...",
  "..OrRBBBBBBRO...",
  "..OrOBBLBBBOlO..",
  "..O.OBBTBBBOLO..",
  "....OBBBBBBLCO..",
  "....OBBBBBBOOO..",
  "....OPPPPPPO....",
  "....OPO..OPO....",
  "....OLO..OLO....",
  "....OOO..OOO....",
  "................",
];

const HERO_DOWN_WALK1 = [
  ...HERO_DOWN_IDLE.slice(0, 14),
  "...OLOO..OPO....",
  "...OOO...OLO....",
  ".........OOO....",
  "................",
];

const HERO_DOWN_WALK2 = [
  ...HERO_DOWN_IDLE.slice(0, 14),
  "....OPO..OOLO...",
  "....OLO...OOO...",
  "....OOO.........",
  "................",
];

const HERO_UP_IDLE = [
  "....O.OOOO.O....",
  "...OHHHHHHHHO...",
  "..OHHHHHHHHHHO..",
  "...OHhHHHHhHO...",
  "..OHHHHHHHHHHO..",
  "..OHHHHHHHHHHO..",
  "...OHHHHHHHHO...",
  "...OORRRRRROO...",
  "..ORRRRRRRRRRO..",
  "..ORRrRRRRrRRO..",
  "..ORRRRRRRRRRO..",
  "...ORRRRRRRRO...",
  "...ORRrRRrRRO...",
  "....OPPPPPPO....",
  "....OPO..OPO....",
  "....OLO..OLO....",
  "....OOO..OOO....",
  "................",
];

const HERO_UP_WALK1 = [
  ...HERO_UP_IDLE.slice(0, 14),
  "...OLOO..OPO....",
  "...OOO...OLO....",
  ".........OOO....",
  "................",
];

const HERO_UP_WALK2 = [
  ...HERO_UP_IDLE.slice(0, 14),
  "....OPO..OOLO...",
  "....OLO...OOO...",
  "....OOO.........",
  "................",
];

const HERO_RIGHT_IDLE = [
  "....O.OOOO.O....",
  "...OHHHHHHHHO...",
  "..OHhHHHHHHHHO..",
  "...OHHHHHHHHO...",
  "...OHSSSSSSSO...",
  "...OHSSSESSSO...",
  "....OSSSSSSO....",
  "...OORRRRRRO....",
  "..OrRBBBBBRO....",
  "..OrOBBBLBBO....",
  "..OrOBBLTBBCO...",
  "...OOBBBBBBOO...",
  "....OBBBBBBO....",
  "....OPPPPPPO....",
  "....OPO..OPO....",
  "....OLO..OLO....",
  "....OOO..OOO....",
  "................",
];

const HERO_RIGHT_WALK1 = [
  ...HERO_RIGHT_IDLE.slice(0, 14),
  "...OLOO..OPO....",
  "...OOO....OLO...",
  "..........OOO...",
  "................",
];

const HERO_RIGHT_WALK2 = [
  ...HERO_RIGHT_IDLE.slice(0, 14),
  "....OPO..OOLO...",
  "....OLO...OOO...",
  "....OOO.........",
  "................",
];

// High-detail 26x26 Battle Pose matching mockup_03 (spiky hair, fluttering scarf, wooden sword, satchel)
const HERO_BATTLE_POSE = [
  ".........OOOOOOO..........",
  ".......OOHHHHHHHOO........",
  "......OHHhHHHHHHhHO.......",
  ".....OHHHHHHHHHHHHHO......",
  "......OOHHHHHHHSSSHO......",
  ".......OHHSSSSSSESOO......",
  "........OSSSSSSSESO.......",
  "........OSSSSSSSSO........",
  "..OOOOO..OORRRRRRO........",
  ".ORRRRRROORRRRRRRRO....OO.",
  "OOrRRRRrROOBBBBBBRO...OdDO",
  "..OOOOOO.OOBTBBBBLO..ODdDO",
  "........OOBBBBLBBBO.ODdDO.",
  ".......OllOBBBBBBBOODdDO..",
  "......OllLOBBBBBBBOLDDO...",
  "......OLLLOBBBBBBOOLLO....",
  "......OLLLOOBBBBOO.OO.....",
  ".......OOO.OPPPPPO........",
  "..........OPO..OPOO.......",
  ".........OPO....OPO.......",
  "........OLOO....OLOO......",
  ".......OLlO......OLlO.....",
  ".......OOO........OOO.....",
  "..........................",
];

function flipHorizontal(rows: string[]): string[] {
  return rows.map((row) => row.split("").reverse().join(""));
}

export function drawMaleHero(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  direction: Direction,
  frameIndex: number,
  battlePose = false
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (battlePose) {
    const sprite = renderMatrixToCanvas(
      "hero-battle-hd",
      HERO_BATTLE_POSE,
      HERO_PALETTE
    );
    ctx.drawImage(sprite, dx, dy, dw, dh);
    ctx.restore();
    return;
  }

  const walkFrame = frameIndex % 4;
  let rows = HERO_DOWN_IDLE;
  if (direction === "down") {
    rows =
      walkFrame === 1
        ? HERO_DOWN_WALK1
        : walkFrame === 3
        ? HERO_DOWN_WALK2
        : HERO_DOWN_IDLE;
  } else if (direction === "up") {
    rows =
      walkFrame === 1
        ? HERO_UP_WALK1
        : walkFrame === 3
        ? HERO_UP_WALK2
        : HERO_UP_IDLE;
  } else if (direction === "right") {
    rows =
      walkFrame === 1
        ? HERO_RIGHT_WALK1
        : walkFrame === 3
        ? HERO_RIGHT_WALK2
        : HERO_RIGHT_IDLE;
  } else {
    const base =
      walkFrame === 1
        ? HERO_RIGHT_WALK1
        : walkFrame === 3
        ? HERO_RIGHT_WALK2
        : HERO_RIGHT_IDLE;
    rows = flipHorizontal(base);
  }

  const key = `hero-v2-${direction}-${walkFrame}`;
  const sprite = renderMatrixToCanvas(key, rows, HERO_PALETTE);
  ctx.drawImage(sprite, dx, dy, dw, dh);
  ctx.restore();
}

export function drawVillager(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  variant: "guild" | "photo" | "inn",
  bobOffset = 0
) {
  const palettes: Record<"guild" | "photo" | "inn", Palette> = {
    guild: {
      O: "#101626",
      H: "#7b4b2a",
      h: "#a4683f",
      S: "#ffd9ba",
      E: "#1c2230",
      T: "#d97706",
      t: "#b45309",
      A: "#fef3c7",
      P: "#3b2f2f",
      L: "#5c4033",
    },
    photo: {
      O: "#101626",
      H: "#334155",
      h: "#64748b",
      S: "#ffd9ba",
      E: "#1c2230",
      T: "#2563eb",
      t: "#1d4ed8",
      A: "#e2e8f0",
      P: "#1e293b",
      L: "#5c4033",
    },
    inn: {
      O: "#101626",
      H: "#881337",
      h: "#be123c",
      S: "#ffd9ba",
      E: "#1c2230",
      T: "#15803d",
      t: "#166534",
      A: "#fef9c3",
      P: "#3f2e26",
      L: "#5c4033",
    },
  };

  const rows = [
    ".....OOOOOO.....",
    "....OHHHHHHO....",
    "...OHhHHHHhHO...",
    "...OHHHHHHHHO...",
    "..OSSSSSSSSSSO..",
    "..OOSESSSSESOO..",
    "...OSSSSSSSSO...",
    "...OOTTTTTTOO...",
    "..OTTTAAAATTTO..",
    "..OTTTAAAATTTO..",
    "..OtTTAAAATTtO..",
    "...OTTTTTTTTO...",
    "....OTTTTTTO....",
    "....OPPPPPPO....",
    "....OPO..OPO....",
    "....OLO..OLO....",
    "....OOO..OOO....",
    "................",
  ];

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const sprite = renderMatrixToCanvas(
    `villager-${variant}`,
    rows,
    palettes[variant]
  );
  ctx.drawImage(sprite, dx, dy + bobOffset, dw, dh);
  ctx.restore();
}

export function drawMonsterSprite(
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
  const bob = Math.round(Math.sin(timeMs / 260) * 3);

  if (monsterId === "blue-slime") {
    const pal: Palette = {
      O: "#0b1633",
      C: "#22d3ee",
      c: "#0891b2",
      D: "#0e7490",
      L: "#a5f3fc",
      W: "#ffffff",
      E: "#0f172a",
      K: "#fda4af", // rosy cheeks
      M: "#fb7185", // smile
    };
    const rows = [
      ".........OO.........",
      "........OCCO........",
      ".......OCLLCO.......",
      "......OCLLCCcO......",
      ".....OCLLCCCCcO.....",
      "....OCLCCCCCCCcO....",
      "...OCLCCCCCCCCCCcO..",
      "..OCLCCCCCCCCCCCCcO.",
      "..OCCCEWCCCCEWCCCcO.",
      ".OCCCCEECCCCEECCCCcO",
      ".OCCKCCCCCCCCCCKCCcO",
      ".OCCCCCCCWMCCCCCCCcO",
      ".OCCCCCCMMMMCCCCCCcO",
      "..OCCcCCCCCCCCccCCO.",
      "..OCccDDDDDDDDcccCO.",
      "...OOccDDDDDDcccOO..",
      ".....OOOOOOOOOOO....",
      "....................",
    ];
    const sp = renderMatrixToCanvas("mob-slime-v2", rows, pal);
    ctx.drawImage(sp, dx, dy + bob, dw, dh);

    // Cute pixel sparkles around slime (like mockup_03)
    const sparklePhase = Math.floor(timeMs / 240) % 2;
    ctx.fillStyle = "#ffffff";
    const s1x = dx - 4;
    const s1y = dy + 8 + sparklePhase * 3;
    ctx.fillRect(s1x, s1y, 3, 3);
    ctx.fillRect(dx + dw + 2, dy + 14 - sparklePhase * 3, 3, 3);
    ctx.fillStyle = "#a5f3fc";
    ctx.fillRect(dx + dw - 6, dy - 4 + sparklePhase * 2, 2, 2);
  } else if (monsterId === "404-ghost") {
    const pal: Palette = {
      O: "#1e1b4b",
      W: "#eef2ff",
      w: "#a5b4fc",
      E: "#ef4444",
      D: "#312e81",
    };
    const rows = [
      ".....OOOOOO.....",
      "...OOWWWWWWO....",
      "..OWWWWWWWWWWO..",
      ".OWWWwwwwWWWWWO.",
      ".OWWEOOWWOEEWWO.",
      ".OWWEOOWWOEEWWO.",
      ".OWWWWWWWWWWWWO.",
      ".OWWWDDDDDDWWWO.",
      ".OWWWDWWWWWDWWO.",
      ".OWWWWWWWWWWWWO.",
      ".OwwWWWWWWWWwwO.",
      ".OwWOOwWWOwWOwO.",
      "..OO..OOO..OOO..",
      "................",
    ];
    const sp = renderMatrixToCanvas("mob-ghost", rows, pal);
    ctx.drawImage(sp, dx, dy + bob * 1.4, dw, dh);
  } else if (monsterId === "shutter-bat") {
    const pal: Palette = {
      O: "#0f172a",
      P: "#7c3aed",
      p: "#5b21b6",
      Y: "#facc15",
      C: "#38bdf8",
      W: "#ffffff",
    };
    const flap = Math.floor(timeMs / 180) % 2 === 0;
    const rows = flap
      ? [
          "OO............OO",
          "OPOO..OOOO..OOPO",
          "OPPOOPPPPPPOOPPO",
          "OPPPPPPPPPPPPPPO",
          ".OPPPYPPPYPPPPO.",
          "..OPPPCCCPPPO...",
          "...OPWCWCPPPO...",
          "....OPPPPPPO....",
          ".....OOpPOO.....",
          "......OOOO......",
        ]
      : [
          "......OOOO......",
          "....OOPPPPOO....",
          "..OOPPPPPPPPOO..",
          ".OPPPYPPPYPPPPO.",
          "OPPPPPCCCPPPPPPO",
          "OPpPPWCWCPPpPPPO",
          "OO.OPPPPPPO..OO.",
          "....OOpPOO......",
          ".....OOOO.......",
          "................",
        ];
    const sp = renderMatrixToCanvas(`mob-bat-${flap ? 1 : 0}`, rows, pal);
    ctx.drawImage(sp, dx, dy + bob, dw, dh);
  } else {
    const pal: Palette = {
      O: "#1e1b18",
      R: "#dc2626",
      r: "#991b1b",
      Y: "#facc15",
      G: "#fb923c",
      W: "#fef08a",
    };
    const rows = [
      "..OO........OO..",
      ".OYRO..OO..ORYO.",
      "..ORROORROORRO..",
      "..ORRRRRRRRRRO..",
      ".ORRRYRRRRYRRRO.",
      ".ORRRRRRRRRRRRO.",
      "..OORROYYORROO..",
      ".OORGGYYYYGGROO.",
      "ORRRGYYYYYYGRRRO",
      "ORRROYYYYYYORRRO",
      ".OO.ORRRRRRO.OO.",
      "....ORrOOrrO....",
      "...OYOO..OOYO...",
      "...OOO....OOO...",
    ];
    const sp = renderMatrixToCanvas("mob-dragon", rows, pal);
    ctx.drawImage(sp, dx, dy + bob * 0.7, dw, dh);
  }

  ctx.restore();
}

export function drawChestSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  opened: boolean
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const pal: Palette = {
    O: "#1a120b",
    W: "#a16207",
    w: "#713f12",
    G: "#facc15",
    D: "#1e1b18",
  };
  const rows = opened
    ? [
        "..OOOOOOOOOOOO..",
        ".OGGGGGGGGGGGGO.",
        ".OwwwwwwwwwwwwO.",
        ".ODDDDDDDDDDDDO.",
        ".OGGGGGGGGGGGGO.",
        ".OWWWWWGGWWWWWO.",
        ".OWWWWWWWWWWWWO.",
        ".OwwwwwwwwwwwwO.",
        "..OOOOOOOOOOOO..",
      ]
    : [
        "................",
        "..OOOOOOOOOOOO..",
        ".OGGGGGGGGGGGGO.",
        ".OWWWWWWWWWWWWO.",
        ".OGGGGGGGGGGGGO.",
        ".OWWWWWGGWWWWWO.",
        ".OWWWWWWWWWWWWO.",
        ".OwwwwwwwwwwwwO.",
        "..OOOOOOOOOOOO..",
      ];
  const sp = renderMatrixToCanvas(
    opened ? "chest-open" : "chest-closed",
    rows,
    pal
  );
  ctx.drawImage(sp, x, y, size, size);
  ctx.restore();
}

export function HeroPortraitCanvas({ size = 44 }: { size?: number }) {
  return (
    <img
      src="/art/hero-portrait.jpg"
      alt="主人公 YUUKI のドット絵ポートレート"
      style={{ width: size, height: size }}
      className="pixelated rounded-sm object-cover bg-[#162754] border-2 border-white/90 shrink-0"
    />
  );
}

export function CampfireBannerCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const embers = Array.from({ length: 16 }, (_, i) => ({
      x: 330 + ((i * 23) % 70),
      speed: 0.4 + (i % 4) * 0.25,
      phase: i * 17,
    }));

    const render = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const pulse = 0.14 + Math.sin(t / 130) * 0.05;
      const grad = ctx.createRadialGradient(365, 210, 12, 365, 210, 160);
      grad.addColorStop(0, `rgba(255, 190, 80, ${pulse})`);
      grad.addColorStop(1, "rgba(255, 120, 40, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const e of embers) {
        const y = 230 - (((t * 0.04 * e.speed + e.phase) % 140));
        const alpha = Math.max(0, 1 - (230 - y) / 140);
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.fillRect(
          Math.round(e.x + Math.sin(t / 300 + e.phase) * 6),
          Math.round(y),
          3,
          3
        );
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="relative w-full h-44 sm:h-64 md:h-72 overflow-hidden bg-[#080f26]">
      <img
        src="/art/diary-campfire-banner.jpg"
        alt="星空の下、焚き火のそばで旅の日誌を書く主人公"
        className="w-full h-full object-cover object-[50%_72%] pixelated"
      />
      <canvas
        ref={ref}
        width={960}
        height={280}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
  );
}
