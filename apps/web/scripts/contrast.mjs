// Checks every theme's text and control colours against WCAG 2.2 AA. Run: node scripts/contrast.mjs
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/themes.css", import.meta.url), "utf8");
const vars = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const block = (selector) => css.slice(css.indexOf(selector)).split("}")[0];

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const themes = [...new Set([...css.matchAll(/\[data-theme="(\w+)"\] \{/g)].map((m) => m[1]))];
const failures = [];
let checks = 0;
const need = (label, fg, bg, min) => {
  checks++;
  const r = fg && bg ? ratio(fg, bg) : 0;
  if (r < min) failures.push(`${label}: ${r.toFixed(2)} (needs ${min})`);
};

for (const theme of themes) {
  const t = vars(block(`[data-theme="${theme}"] {`));
  for (const [p, mode] of [["l", "light"], ["d", "dark"]]) {
    // A theme has one field colour, or one per mode.
    const field = (name) => t[`${p}-${name}`] ?? t[name];
    need(`${theme} ${mode} field text`, field("field-ink"), field("field"), 4.5);
    need(`${theme} ${mode} field mark`, field("field-mark"), field("field"), 3);
    const status = vars(block(`[data-mode="${mode}"], `));
    for (const bg of ["ground", "surface", "surface-2"]) {
      for (const fg of ["ink", "ink-2", "ink-3", "accent-text"]) need(`${theme} ${mode} ${fg} on ${bg}`, t[`${p}-${fg}`], t[`${p}-${bg}`], 4.5);
      for (const s of ["win", "upcoming", "danger", "final"]) need(`${theme} ${mode} ${s} on ${bg}`, status[s], t[`${p}-${bg}`], 4.5);
    }
    need(`${theme} ${mode} button text`, t[`${p}-accent-ink`], t[`${p}-accent`], 4.5);
    need(`${theme} ${mode} control border`, t[`${p}-line-strong`], t[`${p}-surface`], 3);
  }
}

console.log(`${themes.length} themes, ${checks} checks, ${failures.length} failures`);
if (themes.length === 0 || failures.length) {
  failures.forEach((f) => console.error(`  ${f}`));
  process.exit(1);
}
