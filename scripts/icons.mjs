// Renders the raster icons from public/favicon.svg, the one source of the mark.
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile("public/favicon.svg");
const icons = [
  ["public/favicon-32.png", 32],
  ["public/icon-512.png", 512],
  ["public/apple-icon.png", 180],
];

for (const [file, size] of icons) {
  let image = sharp(svg, { density: (72 * size) / 64 }).resize(size, size);
  // iOS paints transparency black, so the touch icon is filled to its corners.
  if (file.includes("apple")) image = image.flatten({ background: "#0a66c2" });
  await image.png().toFile(file);
}
