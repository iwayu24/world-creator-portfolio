import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import exifr from "exifr";

const ROOT = process.cwd();
const HD_DIR = path.join(ROOT, "public", "photos", "hd");
const PIXEL_DIR = path.join(ROOT, "public", "photos", "pixel");
const PHOTOS_JSON = path.join(ROOT, "content", "photos.json");

const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

async function main() {
  fs.mkdirSync(HD_DIR, { recursive: true });
  fs.mkdirSync(PIXEL_DIR, { recursive: true });

  const files = fs
    .readdirSync(HD_DIR)
    .filter((file) => SUPPORTED_EXTS.has(path.extname(file).toLowerCase()));

  if (files.length === 0) {
    console.log("No source photos found in public/photos/hd/");
    return;
  }

  let existingMeta = [];
  if (fs.existsSync(PHOTOS_JSON)) {
    try {
      existingMeta = JSON.parse(fs.readFileSync(PHOTOS_JSON, "utf-8"));
    } catch {
      existingMeta = [];
    }
  }
  const metaMap = new Map(existingMeta.map((item) => [item.id, item]));

  for (const file of files) {
    const id = path.basename(file, path.extname(file));
    const inputPath = path.join(HD_DIR, file);
    const outputPath = path.join(PIXEL_DIR, `${id}.png`);

    const image = sharp(inputPath);
    const metadata = await image.metadata();
    const targetWidth = 112;
    const targetHeight =
      metadata.width && metadata.height
        ? Math.max(56, Math.round((targetWidth * metadata.height) / metadata.width))
        : 74;

    await image
      .resize(targetWidth, targetHeight, {
        fit: "fill",
        kernel: sharp.kernel.lanczos3,
      })
      .modulate({ saturation: 1.25, brightness: 1.03 })
      .png({
        palette: true,
        colours: 24,
        dither: 0.35,
      })
      .toFile(outputPath);

    let exifInfo = null;
    try {
      exifInfo = await exifr.parse(inputPath, [
        "Make",
        "Model",
        "LensModel",
        "FocalLength",
        "FNumber",
        "ExposureTime",
        "ISO",
      ]);
    } catch {
      exifInfo = null;
    }

    const existing = metaMap.get(id);
    if (existing && exifInfo) {
      if (!existing.camera && exifInfo.Model) {
        existing.camera = exifInfo.Make
          ? `${exifInfo.Make} ${exifInfo.Model}`
          : exifInfo.Model;
      }
      if (!existing.lens && exifInfo.LensModel) {
        existing.lens = exifInfo.LensModel;
      }
    }

    console.log(
      `Pixelated ${file} -> public/photos/pixel/${id}.png (${targetWidth}x${targetHeight})`
    );
  }

  if (existingMeta.length > 0) {
    fs.writeFileSync(
      PHOTOS_JSON,
      JSON.stringify(existingMeta, null, 2) + "\n",
      "utf-8"
    );
  }
}

main().catch((err) => {
  console.error("Failed to pixelate photos:", err);
  process.exit(1);
});
