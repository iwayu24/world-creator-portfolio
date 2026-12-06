import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC =
  "/Users/iwaiyuuki/.gemini/antigravity/brain/fe6f7727-e82d-49c4-9339-60c28dda2a61/mockup_03_minigame_1796548066866.jpg";
const OUT_DIR = path.join(ROOT, "public", "art");
const CHECK_OUT =
  "/Users/iwaiyuuki/.gemini/antigravity/brain/fe6f7727-e82d-49c4-9339-60c28dda2a61/scratch/sprite_cutout_check.png";

function isDarkOutline(r, g, b) {
  return r < 105 && g < 105 && b < 122;
}

function isGrassOrSky(r, g, b) {
  const isLimeGrass = g > r + 12 && g > b + 28 && g > 92;
  const isSkyBlue = b > 175 && r > 65 && r < 175 && g > 140 && b >= g;
  return isLimeGrass || isSkyBlue;
}

function isExteriorMountain(r, g, b) {
  return b > 115 && r < 95 && g > 70 && b > r + 32;
}

function keepLargestComponent(data, W, H, C) {
  const labels = new Int32Array(W * H);
  let label = 0;
  let bestLabel = 0;
  let bestCount = 0;
  const queue = new Int32Array(W * H);

  for (let i = 0; i < W * H; i++) {
    if (data[i * C + 3] === 0 || labels[i] !== 0) continue;
    label += 1;
    let head = 0;
    let tail = 0;
    labels[i] = label;
    queue[tail++] = i;

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % W;
      const y = Math.floor(idx / W);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const nIdx = ny * W + nx;
          if (labels[nIdx] === 0 && data[nIdx * C + 3] > 0) {
            labels[nIdx] = label;
            queue[tail++] = nIdx;
          }
        }
      }
    }

    if (tail > bestCount) {
      bestCount = tail;
      bestLabel = label;
    }
  }

  for (let i = 0; i < W * H; i++) {
    if (labels[i] !== bestLabel) {
      data[i * C + 3] = 0;
    }
  }
}

async function extractHero() {
  const meta = await sharp(SRC).metadata();
  const left = Math.round(meta.width * 0.24);
  const top = Math.round(meta.height * 0.33);
  const width = Math.round(meta.width * 0.25);
  const height = Math.round(meta.height * 0.51);

  const { data, info } = await sharp(SRC)
    .extract({ left, top, width, height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const C = info.channels;

  // Mask out the bottom-right command window box cleanly without cutting hero's boots
  for (let y = Math.floor(H * 0.78); y < H; y++) {
    for (let x = Math.floor(W * 0.56); x < W; x++) {
      data[(y * W + x) * C + 3] = 0;
    }
  }

  const visited = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;

  const canClear = (idx) => {
    const p = idx * C;
    if (data[p + 3] === 0) return true;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    if (isDarkOutline(r, g, b)) return false;

    const isRedScarf = r > 135 && g < 85 && b < 85;
    const isSkin = r > 185 && g > 115 && b > 75 && b < 180 && r - b > 42;
    const isTeal = b > 95 && g > 85 && r < 95 && Math.abs(g - b) < 55;
    const isBrown = r > 80 && g > 45 && b < 110 && r > g + 10 && g >= b;
    const isHair = r < 78 && g < 84 && b < 105;

    if (
      (isRedScarf || isSkin || isTeal || isBrown || isHair) &&
      !isGrassOrSky(r, g, b) &&
      !isExteriorMountain(r, g, b)
    ) {
      return false;
    }
    return true;
  };

  const push = (x, y) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const idx = y * W + x;
    if (visited[idx] || !canClear(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < W; x++) {
    push(x, 0);
    push(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    push(0, y);
    push(W - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * C + 3] = 0;
    const x = idx % W;
    const y = Math.floor(idx / W);
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  // Clear ONLY enclosed green grass or sky blue pockets (never skin/cream!)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = (y * W + x) * C;
      if (data[p + 3] === 0) continue;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      if (isGrassOrSky(r, g, b)) {
        data[p + 3] = 0;
      }
    }
  }

  keepLargestComponent(data, W, H, C);

  const outPath = path.join(OUT_DIR, "hero-battle.png");
  await sharp(data, { raw: { width: W, height: H, channels: C } })
    .trim()
    .resize({ height: 240, kernel: sharp.kernel.nearest })
    .png()
    .toFile(outPath);
  return outPath;
}

async function extractSlime() {
  const meta = await sharp(SRC).metadata();
  const left = Math.round(meta.width * 0.59);
  const top = Math.round(meta.height * 0.36);
  const width = Math.round(meta.width * 0.14);
  const height = Math.round(meta.height * 0.26);

  const { data, info } = await sharp(SRC)
    .extract({ left, top, width, height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const C = info.channels;

  // Inside-out flood fill starting from the slime's cyan interior center!
  const mask = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;

  // Find a bright cyan pixel near center to guarantee exact seed
  let seedX = Math.floor(W * 0.5);
  let seedY = Math.floor(H * 0.56);
  for (let r = 0; r < 24; r++) {
    const idx = (seedY + r) * W + seedX;
    const p = idx * C;
    if (data[p + 2] > 180 && data[p + 1] > 150 && data[p] < 90) {
      seedY += r;
      break;
    }
  }

  const seedIdx = seedY * W + seedX;
  mask[seedIdx] = 1;
  queue[tail++] = seedIdx;

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % W;
    const y = Math.floor(idx / W);
    const dirs = [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ];
    for (const [nx, ny] of dirs) {
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      const nIdx = ny * W + nx;
      if (mask[nIdx]) continue;
      const p = nIdx * C;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      // Stop at dark outline!
      if (isDarkOutline(r, g, b)) continue;
      mask[nIdx] = 1;
      queue[tail++] = nIdx;
    }
  }

  // Dilate mask up to 3px ONLY into dark outline pixels (including eyes/mouth/outer border)
  for (let step = 0; step < 3; step++) {
    const nextOutline = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x;
        if (mask[idx]) continue;
        const p = idx * C;
        if (!isDarkOutline(data[p], data[p + 1], data[p + 2])) continue;
        if (
          mask[idx - 1] ||
          mask[idx + 1] ||
          mask[idx - W] ||
          mask[idx + W]
        ) {
          nextOutline.push(idx);
        }
      }
    }
    for (const idx of nextOutline) mask[idx] = 1;
  }

  for (let i = 0; i < W * H; i++) {
    if (!mask[i]) {
      data[i * C + 3] = 0;
    }
  }

  const outPath = path.join(OUT_DIR, "slime-battle.png");
  await sharp(data, { raw: { width: W, height: H, channels: C } })
    .trim()
    .resize({ height: 170, kernel: sharp.kernel.nearest })
    .png()
    .toFile(outPath);
  return outPath;
}

async function main() {
  const heroPath = await extractHero();
  const slimePath = await extractSlime();

  const hBuf = await sharp(heroPath).toBuffer();
  const sBuf = await sharp(slimePath).toBuffer();
  await sharp({
    create: {
      width: 560,
      height: 280,
      channels: 4,
      background: { r: 22, g: 34, b: 64, alpha: 1 },
    },
  })
    .composite([
      { input: hBuf, left: 30, top: 20 },
      { input: sBuf, left: 320, top: 60 },
    ])
    .png()
    .toFile(CHECK_OUT);

  console.log("Updated cutout inspection image:", CHECK_OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
