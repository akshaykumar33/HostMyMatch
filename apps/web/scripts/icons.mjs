// Regenerates every icon file from the mark in src/components/brand.tsx. Run: node scripts/icons.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const brand = readFileSync("src/components/brand.tsx", "utf8");
const path = /MARK_PATH = "([^"]+)"/.exec(brand)[1];
const stroke = /MARK_STROKE = ([\d.]+)/.exec(brand)[1];
const [cx, cy, r] = JSON.parse(/MARK_HEAD = (\[.+?\])/.exec(brand)[1]);
const svg = (radius, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="${radius}" fill="#5145e8"/><g transform="translate(20 20) scale(${scale}) translate(-20 -20)"><path d="${path}" fill="none" stroke="#ffffff" stroke-width="${stroke}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#79dcc0"/></g></svg>`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
async function png(size, markup) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${markup}`);
  return page.screenshot({ omitBackground: true });
}

writeFileSync("src/app/icon.svg", svg(11));
// iPhone rounds the corners itself, so its icon is a full opaque square. Same for maskable Android icons.
writeFileSync("src/app/apple-icon.png", await png(180, svg(0, 0.86)));
writeFileSync("public/icon-192.png", await png(192, svg(0, 0.8)));
writeFileSync("public/icon-512.png", await png(512, svg(0, 0.8)));

// favicon.ico: PNG images in an ICO container.
const sizes = [16, 32, 48];
const images = [];
for (const s of sizes) images.push(await png(s, svg(s === 16 ? 8 : 11)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
images.forEach((img, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(sizes[i], at);
  head.writeUInt8(sizes[i], at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(img.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += img.length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...images]));
await browser.close();
