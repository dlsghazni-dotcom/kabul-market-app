import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const html = await fs.readFile("www/index.html", "utf8");
const urlMatch = html.match(/const SUPABASE_URL='([^']+)'/);
const keyMatch = html.match(/const SUPABASE_KEY='([^']+)'/);
if (!urlMatch || !keyMatch) throw new Error("Supabase public app configuration was not found.");

const response = await fetch(
  urlMatch[1] + "/rest/v1/city_app_branding?select=icon_url&city=eq.%D9%87%D8%B1%D8%A7%D8%AA",
  { headers: { apikey: keyMatch[1], Authorization: "Bearer " + keyMatch[1] } }
);
if (!response.ok) throw new Error("Could not read app icon settings: HTTP " + response.status);
const rows = await response.json();
const iconUrl = rows?.[0]?.icon_url;
if (!iconUrl) {
  console.log("No custom app icon selected yet; keeping the default Android icon.");
  process.exit(0);
}

const imageResponse = await fetch(iconUrl);
if (!imageResponse.ok) throw new Error("Could not download selected app icon: HTTP " + imageResponse.status);
const source = Buffer.from(await imageResponse.arrayBuffer());
const base = sharp(source).rotate();
const metadata = await base.metadata();
if (!metadata.width || !metadata.height) throw new Error("Selected app icon is not a readable image.");

const resDir = "android/app/src/main/res";
const densities = [
  ["mdpi", 48, 108],
  ["hdpi", 72, 162],
  ["xhdpi", 96, 216],
  ["xxhdpi", 144, 324],
  ["xxxhdpi", 192, 432],
];

for (const [density, launcherSize, foregroundSize] of densities) {
  const dir = path.join(resDir, "mipmap-" + density);
  await fs.mkdir(dir, { recursive: true });

  const launcher = await sharp(source)
    .rotate()
    .resize(launcherSize, launcherSize, { fit: "cover", position: "centre" })
    .png()
    .toBuffer();

  await fs.writeFile(path.join(dir, "ic_launcher.png"), launcher);
  await fs.writeFile(path.join(dir, "ic_launcher_round.png"), launcher);

  const safeSize = Math.round(foregroundSize * 0.68);
  const foreground = await sharp(source)
    .rotate()
    .resize(safeSize, safeSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const canvas = await sharp({
    create: {
      width: foregroundSize,
      height: foregroundSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  }).composite([{ input: foreground, gravity: "centre" }]).png().toBuffer();

  await fs.writeFile(path.join(dir, "ic_launcher_foreground.png"), canvas);
}

console.log("Applied the latest admin-selected icon to Android launcher resources.");
