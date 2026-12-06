import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const HD_DIR = path.join(ROOT, "public", "photos", "hd");

const WIDTH = 1200;
const HEIGHT = 800;

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function buildSunsetCoastSvg() {
  let ripples = "";
  for (let i = 0; i < 42; i++) {
    const y = 470 + i * 7.5;
    const w = 140 + Math.sin(i * 0.7) * 90 + i * 3;
    const x = 440 - w * 0.5 + Math.sin(i * 1.3) * 24;
    const opacity = (0.55 - i * 0.01).toFixed(2);
    ripples += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="3.2" rx="1.6" fill="#ffd98e" opacity="${opacity}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1e2a5a"/>
        <stop offset="35%" stop-color="#6b3e6e"/>
        <stop offset="68%" stop-color="#d96b43"/>
        <stop offset="100%" stop-color="#ffbe6b"/>
      </linearGradient>
      <radialGradient id="sunGlow" cx="44%" cy="56%" r="38%">
        <stop offset="0%" stop-color="#fff5cc" stop-opacity="0.95"/>
        <stop offset="28%" stop-color="#ffae52" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#ff8c42" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#b85d43"/>
        <stop offset="35%" stop-color="#453d5e"/>
        <stop offset="100%" stop-color="#172038"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="465" fill="url(#sky)"/>
    <ellipse cx="520" cy="430" rx="460" ry="260" fill="url(#sunGlow)"/>
    <circle cx="520" cy="420" r="46" fill="#fff6d6" opacity="0.96"/>
    <path d="M0 160 Q220 120 460 175 T960 150 T1200 185 L1200 245 Q920 220 650 250 T0 230 Z" fill="#ff9e6d" opacity="0.22"/>
    <path d="M0 245 Q280 215 580 255 T1200 240 L1200 300 Q840 275 460 305 T0 285 Z" fill="#ffd28a" opacity="0.24"/>
    <rect y="465" width="${WIDTH}" height="335" fill="url(#sea)"/>
    <path d="M0 465 L0 420 Q160 410 310 435 L430 465 Z" fill="#1b1c30" opacity="0.88"/>
    <path d="M770 465 L860 438 L940 425 L1035 434 L1200 402 L1200 465 Z" fill="#17192b" opacity="0.92"/>
    <rect x="896" y="405" width="7" height="24" fill="#17192b"/>
    <circle cx="899.5" cy="404" r="3" fill="#ffe79e"/>
    ${ripples}
    <path d="M0 735 Q340 705 680 742 T1200 725 L1200 800 L0 800 Z" fill="#141827" opacity="0.72"/>
  </svg>`;
}

function buildFujiDawnSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#17244d"/>
        <stop offset="45%" stop-color="#3f5282"/>
        <stop offset="78%" stop-color="#c9858f"/>
        <stop offset="100%" stop-color="#f7c89c"/>
      </linearGradient>
      <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d4a09a"/>
        <stop offset="42%" stop-color="#4e5d84"/>
        <stop offset="100%" stop-color="#18233f"/>
      </linearGradient>
      <linearGradient id="mtBody" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stop-color="#3c4970"/>
        <stop offset="100%" stop-color="#222c4a"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="480" fill="url(#dawnSky)"/>
    <circle cx="240" cy="390" r="190" fill="#ffd9b3" opacity="0.22"/>
    <path d="M0 480 L190 420 L380 445 L510 340 L570 250 L630 250 L690 340 L860 440 L1060 412 L1200 450 L1200 480 Z" fill="url(#mtBody)"/>
    <path d="M510 340 L570 250 L630 250 L690 340 L655 332 L632 355 L606 328 L585 352 L560 326 L538 348 Z" fill="#f7e4df"/>
    <path d="M570 250 L630 250 L670 310 L620 295 L595 315 Z" fill="#ffc2b8" opacity="0.55"/>
    <rect y="480" width="${WIDTH}" height="320" fill="url(#lake)"/>
    <path d="M510 615 L570 705 L630 705 L690 615 L860 518 L380 518 Z" fill="#2c385a" opacity="0.45"/>
    <path d="M540 660 L570 705 L630 705 L660 660 Z" fill="#f2d5d0" opacity="0.38"/>
    <rect x="120" y="560" width="960" height="2" fill="#ffe5cc" opacity="0.2"/>
    <rect x="260" y="610" width="680" height="2" fill="#b7c6eb" opacity="0.16"/>
    <path d="M0 720 Q120 675 240 725 T520 755 L0 800 Z" fill="#0d1324"/>
    <path d="M980 800 L1050 695 L1120 725 L1200 660 L1200 800 Z" fill="#0d1324"/>
  </svg>`;
}

function buildTokyoRainSvg() {
  const rand = seededRandom(42);
  let rain = "";
  for (let i = 0; i < 120; i++) {
    const x = rand() * WIDTH;
    const y = rand() * HEIGHT;
    const len = 18 + rand() * 28;
    rain += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 3).toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="#9dc4ff" stroke-width="1.2" opacity="${(0.14 + rand() * 0.22).toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="nightAlley" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b1024"/>
        <stop offset="55%" stop-color="#192344"/>
        <stop offset="100%" stop-color="#0d1221"/>
      </linearGradient>
      <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffaa4c" stop-opacity="0.9"/>
        <stop offset="55%" stop-color="#e85d35" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#e85d35" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#nightAlley)"/>
    <polygon points="0,0 440,120 440,560 0,800" fill="#13192e"/>
    <polygon points="1200,0 760,120 760,560 1200,800" fill="#111629"/>
    <rect x="440" y="150" width="320" height="410" fill="#18223d" opacity="0.6"/>
    <polygon points="440,560 760,560 1200,800 0,800" fill="#131a2b"/>
    <circle cx="340" cy="280" r="130" fill="url(#lanternGlow)"/>
    <circle cx="850" cy="240" r="145" fill="url(#lanternGlow)"/>
    <circle cx="600" cy="370" r="110" fill="url(#lanternGlow)"/>
    <rect x="318" y="250" width="44" height="62" rx="18" fill="#ff9e44"/>
    <rect x="826" y="210" width="48" height="68" rx="20" fill="#ff7d3b"/>
    <rect x="190" y="340" width="120" height="190" fill="#ffbe6b" opacity="0.45"/>
    <rect x="875" y="325" width="140" height="210" fill="#4ecdc4" opacity="0.28"/>
    <ellipse cx="360" cy="665" rx="95" ry="26" fill="#ff943d" opacity="0.32"/>
    <ellipse cx="810" cy="685" rx="125" ry="30" fill="#ff7338" opacity="0.28"/>
    <ellipse cx="595" cy="635" rx="160" ry="24" fill="#63b3ed" opacity="0.16"/>
    <path d="M0 100 Q590 190 1200 90" stroke="#080b16" stroke-width="3" fill="none"/>
    <path d="M0 150 Q620 225 1200 135" stroke="#080b16" stroke-width="2" fill="none"/>
    ${rain}
  </svg>`;
}

function buildStarryRidgeSvg() {
  const rand = seededRandom(108);
  let stars = "";
  for (let i = 0; i < 240; i++) {
    const x = rand() * WIDTH;
    const y = rand() * 560;
    const r = 0.7 + rand() * 1.9;
    const op = (0.3 + rand() * 0.7).toFixed(2);
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 9 === 0 ? "#ffe7ad" : "#ffffff"}" opacity="${op}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="astroSky" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stop-color="#050816"/>
        <stop offset="55%" stop-color="#111d42"/>
        <stop offset="100%" stop-color="#1e345c"/>
      </linearGradient>
      <linearGradient id="milky" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stop-color="#60a5fa" stop-opacity="0"/>
        <stop offset="50%" stop-color="#a5b4fc" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="tentGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffcf70" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#ff8c38" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#astroSky)"/>
    <polygon points="180,680 920,0 1180,0 440,680" fill="url(#milky)"/>
    ${stars}
    <path d="M0 610 L170 500 L330 545 L520 440 L710 515 L910 420 L1080 485 L1200 450 L1200 800 L0 800 Z" fill="#0c1224"/>
    <path d="M0 690 L280 570 L560 635 L860 540 L1200 645 L1200 800 L0 800 Z" fill="#060913"/>
    <circle cx="645" cy="492" r="56" fill="url(#tentGlow)"/>
    <polygon points="626,506 645,480 666,506" fill="#ffd980"/>
  </svg>`;
}

function buildSakuraLaneSvg() {
  const rand = seededRandom(77);
  let petals = "";
  for (let i = 0; i < 110; i++) {
    const x = rand() * WIDTH;
    const y = rand() * HEIGHT;
    const rx = 3 + rand() * 5;
    const ry = 2 + rand() * 3;
    const rot = (rand() * 180).toFixed(0);
    petals += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#ffd6e6" opacity="${(0.5 + rand() * 0.45).toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="springSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9ad0f5"/>
        <stop offset="60%" stop-color="#dff2ff"/>
        <stop offset="100%" stop-color="#ffeef5"/>
      </linearGradient>
      <linearGradient id="canal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#b8dff5"/>
        <stop offset="100%" stop-color="#5d90b8"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#springSky)"/>
    <circle cx="600" cy="310" r="260" fill="#ffffff" opacity="0.55"/>
    <polygon points="370,800 540,420 660,420 830,800" fill="url(#canal)"/>
    <polygon points="0,800 0,480 540,420 370,800" fill="#d8d2cb"/>
    <polygon points="1200,800 1200,480 660,420 830,800" fill="#cfc9c2"/>
    <ellipse cx="220" cy="210" rx="290" ry="185" fill="#f7a8c4"/>
    <ellipse cx="980" cy="210" rx="290" ry="185" fill="#f7a8c4"/>
    <ellipse cx="380" cy="145" rx="240" ry="150" fill="#ffc4da"/>
    <ellipse cx="820" cy="145" rx="240" ry="150" fill="#ffc4da"/>
    <ellipse cx="600" cy="120" rx="200" ry="110" fill="#ffdceb"/>
    <path d="M80 800 Q150 510 260 320" stroke="#544348" stroke-width="26" fill="none"/>
    <path d="M1120 800 Q1050 510 940 320" stroke="#544348" stroke-width="26" fill="none"/>
    ${petals}
  </svg>`;
}

function buildCedarForestSvg() {
  let trunks = "";
  const xs = [65, 175, 290, 410, 770, 895, 1020, 1135];
  xs.forEach((x, idx) => {
    const w = 36 + (idx % 3) * 18;
    const fill = idx % 2 === 0 ? "#16261d" : "#213629";
    trunks += `<rect x="${x}" y="0" width="${w}" height="${HEIGHT}" fill="${fill}" opacity="0.9"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="forestBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1d3b2b"/>
        <stop offset="55%" stop-color="#2c593e"/>
        <stop offset="100%" stop-color="#14291d"/>
      </linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff8d6" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="#a7f3d0" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#forestBg)"/>
    <ellipse cx="600" cy="430" rx="520" ry="180" fill="#b7e4c7" opacity="0.22"/>
    <polygon points="360,0 510,0 820,800 580,800" fill="url(#beam)"/>
    <polygon points="550,0 680,0 1050,800 840,800" fill="url(#beam)"/>
    ${trunks}
    <path d="M470 800 Q555 590 610 470 Q665 590 760 800 Z" fill="#463a2e"/>
    <path d="M0 710 Q240 650 470 740 L470 800 L0 800 Z" fill="#1e422b"/>
    <path d="M760 740 Q980 655 1200 715 L1200 800 L760 800 Z" fill="#1a3b27"/>
  </svg>`;
}

const SCENES = [
  { name: "sunset-coast.jpg", svg: buildSunsetCoastSvg() },
  { name: "fuji-dawn.jpg", svg: buildFujiDawnSvg() },
  { name: "tokyo-rain.jpg", svg: buildTokyoRainSvg() },
  { name: "starry-ridge.jpg", svg: buildStarryRidgeSvg() },
  { name: "sakura-lane.jpg", svg: buildSakuraLaneSvg() },
  { name: "cedar-forest.jpg", svg: buildCedarForestSvg() },
];

async function main() {
  fs.mkdirSync(HD_DIR, { recursive: true });
  for (const scene of SCENES) {
    const outPath = path.join(HD_DIR, scene.name);
    await sharp(Buffer.from(scene.svg))
      .resize(WIDTH, HEIGHT)
      .blur(0.4)
      .jpeg({ quality: 92, mozjpeg: true })
      .toFile(outPath);
    console.log(`Generated sample HD photo: public/photos/hd/${scene.name}`);
  }
}

main().catch((err) => {
  console.error("Error generating sample photos:", err);
  process.exit(1);
});
