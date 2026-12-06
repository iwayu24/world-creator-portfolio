"use client";

import React, { useEffect, useRef } from "react";

export type Direction = "down" | "up" | "left" | "right";

type Palette = Record<string, string>;

// Shared 16x18 / 16x20 sprite matrix renderer with offscreen caching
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
  H: "#1f293d", // spiky dark hair
  h: "#33415c", // hair highlight
  G: "#f5c451", // gold circlet / buckle
  S: "#ffd4b2", // skin
  s: "#e6ab82", // skin shadow
  E: "#161d2e", // eyes
  R: "#d63b3b", // red scarf / cape
  r: "#9e2323", // cape shadow
  B: "#1d7a9c", // hero teal-blue tunic
  b: "#14536e", // tunic shadow
  L: "#6e472b", // leather belt / boots / satchel
  l: "#9a6842", // leather highlight
  C: "#d9e2ec", // camera metallic silver
  P: "#303647", // pants
};

// 16x18 Male Hero (exact 1-tile villager proportion)
const HERO_DOWN_IDLE = [
  ".....OOOOOO.....",
  "....OHHHHHHO....",
  "...OHhHHHHhHO...",
  "...OOGGGGGGOO...",
  "..OHSSSSSSSSHO..",
  "..OOSESSSSESOO..",
  "...OSSSSSSSSO...",
  "...OORRRRRROO...",
  "..OrRBBBBBBRO...",
  "..OrOBBLBBBOlO..",
  "..O.OBBGBBBOLO..",
  "....OBBBBBBLCO..",
  "....OBBBBBBOOO..",
  "....OPPPPPPO....",
  "....OPO..OPO....",
  "....OLO..OLO....",
  "....OOO..OOO....",
  "................",
];

const HERO_DOWN_WALK1 = [
  ".....OOOOOO.....",
  "....OHHHHHHO....",
  "...OHhHHHHhHO...",
  "...OOGGGGGGOO...",
  "..OHSSSSSSSSHO..",
  "..OOSESSSSESOO..",
  "...OSSSSSSSSO...",
  "...OORRRRRROO...",
  "..OrRBBBBBBRO...",
  "..OrOBBLBBBOlO..",
  "..O.OBBGBBBOLO..",
  "....OBBBBBBLCO..",
  "....OBBBBBBOOO..",
  "....OPPPPPPO....",
  "...OLOO..OPO....",
  "...OOO...OLO....",
  ".........OOO....",
  "................",
];

const HERO_DOWN_WALK2 = [
  ".....OOOOOO.....",
  "....OHHHHHHO....",
  "...OHhHHHHhHO...",
  "...OOGGGGGGOO...",
  "..OHSSSSSSSSHO..",
  "..OOSESSSSESOO..",
  "...OSSSSSSSSO...",
  "...OORRRRRROO...",
  "..OrRBBBBBBRO...",
  "..OrOBBLBBBOlO..",
  "..O.OBBGBBBOLO..",
  "....OBBBBBBLCO..",
  "....OBBBBBBOOO..",
  "....OPPPPPPO....",
  "....OPO..OOLO...",
  "....OLO...OOO...",
  "....OOO.........",
  "................",
];

const HERO_UP_IDLE = [
  ".....OOOOOO.....",
  "....OHHHHHHO....",
  "...OHHHHHHHHO...",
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
  ".....OOOOOO.....",
  "....OHHHHHHO....",
  "...OHhHHHHHHO...",
  "...OOGGGGGGOO...",
  "...OHSSSSSSSO...",
  "...OHSSSESSSO...",
  "....OSSSSSSO....",
  "...OORRRRRRO....",
  "..OrRBBBBBRO....",
  "..OrOBBBLBBO....",
  "..OrOBBLGBBCO...",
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

const HERO_BATTLE_POSE = [
  ".....OOOOOO.....",
  "....OHHHHHHO....",
  "...OHhHHHHHHO...",
  "...OOGGGGGGOO...",
  "...OHSSSSSSSO...",
  "...OHSSSESSSO...",
  "....OSSSSSSO.OO.",
  "..OOORRRRRROOCCO",
  ".OrRBBBBBBROOCLO",
  "OrROBBBLBBOO.OO.",
  "O.OOBBLGBBBO....",
  "..OOBBBBBBBO....",
  "....OBBBBBBO....",
  "....OPPPPPPO....",
  "...OLOO..OPOO...",
  "...OOO....OLOO..",
  "..........OOOO..",
  "................",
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
      "hero-battle",
      HERO_BATTLE_POSE,
      HERO_PALETTE
    );
    ctx.drawImage(sprite, dx, dy, dw, dh);
    ctx.restore();
    return;
  }

  const walkFrame = frameIndex % 4; // 0 idle, 1 step1, 2 idle, 3 step2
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

  const key = `hero-${direction}-${walkFrame}`;
  const sprite = renderMatrixToCanvas(key, rows, HERO_PALETTE);
  ctx.drawImage(sprite, dx, dy, dw, dh);
  ctx.restore();
}

// Same 16x18 villager proportion for NPCs!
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
  const bob = Math.round(Math.sin(timeMs / 280) * 3);

  if (monsterId === "blue-slime") {
    const pal: Palette = {
      O: "#0b1633",
      C: "#22d3ee",
      c: "#0891b2",
      L: "#a5f3fc",
      W: "#ffffff",
      E: "#0f172a",
      M: "#f43f5e",
    };
    const rows = [
      ".......OO.......",
      "......OCCO......",
      ".....OCCcCO.....",
      "....OCLCCCcO....",
      "...OCLCCCCCcO...",
      "..OCLCCCCCCCcO..",
      ".OCLCCCCCCCCCCcO",
      ".OCCEWCCCCWECCcO",
      ".OCCEECCCCEECCcO",
      ".OCCCCCCCCCCCCcO",
      ".OCCCCCWMCCCCCcO",
      "..OCCCCCCCCCCcO.",
      "..OCcCCCCCCccCO.",
      "...OOccccccOO...",
      ".....OOOOOO.....",
      "................",
    ];
    const sp = renderMatrixToCanvas("mob-slime", rows, pal);
    ctx.drawImage(sp, dx, dy + bob, dw, dh);
  } else if (monsterId === "404-ghost") {
    const pal: Palette = {
      O: "#1e1b4b",
      W: "#e0e7ff",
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
    // Legacy Dragon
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
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    const portraitRows = [
      "...OOOOOOOOOO...",
      "..OHHHHHHHHHHO..",
      ".OHhHHHHHHHHhHO.",
      ".OOGGGGGGGGGGOO.",
      ".OHSSSSSSSSSSHO.",
      ".OOSSEESSSSEESO.",
      ".OOSSSSSSSSSSOO.",
      "..OSSsSSSSsSSO..",
      "..OORRRRRRRROO..",
      ".OrRBBBBBBBBRO..",
      ".OrOBBBLGBBBRO..",
      ".O.OBBBBBBBBOO..",
    ];
    const sp = renderMatrixToCanvas("hero-portrait", portraitRows, HERO_PALETTE);
    ctx.drawImage(sp, 0, 0, canvas.width, canvas.height);
  }, []);

  return (
    <canvas
      ref={ref}
      width={16}
      height={12}
      style={{ width: size, height: Math.round(size * 0.85) }}
      className="pixelated rounded-sm bg-[#162754] border-2 border-white/80 shrink-0"
      aria-label="主人公 YUUKI のドット絵アイコン"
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
    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 73 + 19) % 320,
      y: (i * 31 + 7) % 62,
      phase: i * 0.7,
    }));

    const render = (t: number) => {
      ctx.imageSmoothingEnabled = false;

      // Night sky gradient bands
      ctx.fillStyle = "#080f26";
      ctx.fillRect(0, 0, 320, 110);
      ctx.fillStyle = "#0d1a3d";
      ctx.fillRect(0, 42, 320, 40);
      ctx.fillStyle = "#12244d";
      ctx.fillRect(0, 72, 320, 18);

      // Stars
      for (const s of stars) {
        const blink = Math.sin(t / 450 + s.phase);
        ctx.fillStyle = blink > 0.2 ? "#fff3b0" : "#7b93c9";
        ctx.fillRect(s.x, s.y, blink > 0.7 ? 2 : 1, blink > 0.7 ? 2 : 1);
      }

      // Distant hills
      ctx.fillStyle = "#0a1328";
      ctx.fillRect(0, 76, 320, 16);
      ctx.fillRect(20, 68, 70, 10);
      ctx.fillRect(190, 65, 95, 14);

      // Ground
      ctx.fillStyle = "#162d26";
      ctx.fillRect(0, 88, 320, 22);
      ctx.fillStyle = "#1f3f33";
      ctx.fillRect(0, 88, 320, 4);

      // Campfire warm glow
      const flicker = Math.sin(t / 110) * 3;
      ctx.fillStyle = "rgba(255, 150, 50, 0.14)";
      ctx.beginPath();
      ctx.arc(140, 84, 34 + flicker, 0, Math.PI * 2);
      ctx.fill();

      // Logs
      ctx.fillStyle = "#5c3820";
      ctx.fillRect(130, 88, 20, 5);
      ctx.fillStyle = "#3e2313";
      ctx.fillRect(133, 90, 14, 3);

      // Pixel flames
      const f = Math.floor(t / 130) % 3;
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(134, 78 - f, 12, 10 + f);
      ctx.fillStyle = "#f97316";
      ctx.fillRect(136, 75 + (f % 2), 8, 12);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(138, 79 - (f % 2), 4, 8);

      // Log bench & Hero writing in diary
      ctx.fillStyle = "#6e472b";
      ctx.fillRect(172, 82, 34, 9);
      ctx.fillStyle = "#4b2e1b";
      ctx.fillRect(172, 88, 34, 3);

      // Small pixel camera on rock
      ctx.fillStyle = "#475569";
      ctx.fillRect(92, 83, 18, 9);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(97, 78, 8, 6);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(99, 80, 4, 3);

      // Male hero sitting / facing campfire (small scale)
      drawMaleHero(ctx, 178, 65, 22, 25, "left", 0, false);

      // Open white journal in hands
      ctx.fillStyle = "#fef9c3";
      ctx.fillRect(173, 78, 7, 5);

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={ref}
      width={320}
      height={110}
      className="pixelated w-full h-36 sm:h-48 object-cover rounded border-2 border-white/80"
      aria-label="焚き火の前で旅の日誌を書く主人公のドット絵バナー"
    />
  );
}
