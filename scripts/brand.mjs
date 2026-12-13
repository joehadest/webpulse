// npm run brand — project the same Blender silhouette and camera pose as the hero.
import { readFileSync, writeFileSync } from "node:fs";
import { Euler, Vector3 } from "three";
import { openSync } from "fontkit";
import sharp from "sharp";

const source = readFileSync("scripts/pulse-studio.py", "utf8");
const renderer = readFileSync("components/pulse-renderer.ts", "utf8");
const polygon = JSON.parse(
  source
    .match(/silhouette = (\[[^\]]+\])/)[1]
    .replaceAll("(", "[")
    .replaceAll(")", "]"),
);
const [pitch, yaw, roll, distance] = JSON.parse(
  renderer.match(/hero: (\[[^\]]+\])/)[1],
);
const rotation = new Euler(pitch, yaw, roll, "ZXY");
const dir = "public/logo/";
const round = (n) => Math.round(n * 100) / 100;
function project(z) {
  return polygon.map(([x, y]) => {
    const v = new Vector3((x - 102) * 0.032, (73 - y) * 0.032, z).applyEuler(
      rotation,
    );
    const zoom = 340 / (distance - v.z);
    return [v.x * zoom, (0.27 - v.y) * zoom];
  });
}
const front = project(0.77),
  back = project(-0.697);
const path = (points) =>
  "M" + points.map((p) => p.map(round).join(" ")).join("L") + "Z";
const face = path(front);
const rear = path(back);
const gradient = (id, stops) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="100%" y2="25%">${stops.map(([offset, color]) => `<stop offset="${offset}" stop-color="#${color}"/>`).join("")}</linearGradient>`;
const metal = gradient("titanium", [
  [0, "4277aa"],
  [0.13, "9fe6ff"],
  [0.24, "f5ffff"],
  [0.38, "84b9da"],
  [0.52, "325580"],
  [0.65, "619bcc"],
  [0.82, "edffff"],
  [1, "8beaff"],
]);
const facets = front
  .map((p, i) => {
    const j = (i + 1) % front.length;
    const q = front[j];
    const cross =
      (q[0] - p[0]) * (back[i][1] - p[1]) - (q[1] - p[1]) * (back[i][0] - p[0]);
    return cross < 0
      ? `<path fill="url(#side)" d="${path([p, q, back[j], back[i]])}"/>`
      : "";
  })
  .join("");
const full = `<defs>${metal}${gradient("side", [
  [0, "124793"],
  [1, "22caff"],
])}</defs>
<path d="${rear}" fill="#1b7dbd" stroke="#62dcff" stroke-width="2"/>
${facets}
<path d="${path(project(-0.32))}" fill="#0c376d" stroke="#28deff" stroke-width="3"/>
<path d="${path(project(0.25))}" fill="#12395c" stroke="#85faff" stroke-width="3"/>
<path d="${face}" fill="url(#titanium)" stroke="#cef4ff" stroke-width="1.65" stroke-linejoin="round"/>`;
const simple = `<path d="${face}" fill="#62dcff" stroke="#62dcff" stroke-width="3" stroke-linejoin="round"/>`;
// Fit the full depth, including rail highlights, inside the maskable safe circle.
function fit(content, points, width = 220, safe = false) {
  const centre = [0, 1].map(
    (i) =>
      (Math.max(...points.map((p) => p[i])) +
        Math.min(...points.map((p) => p[i]))) /
      2,
  );
  const radius = Math.max(
    ...points.map(([x, y]) => Math.hypot(x - centre[0], y - centre[1])),
  );
  const span = Math.max(...points.map((p) => p[0])) - centre[0];
  const scale = safe ? 99 / (radius + 2) : width / (span * 2);
  return `<g transform="translate(128 128) scale(${scale.toFixed(5)}) translate(${round(-centre[0])} ${round(-centre[1])})">${content}</g>`;
}
const svg = (body, w = 256, h = 256) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;
const master = fit(full, [...front, ...back], 222);
const tile = '<rect width="256" height="256" fill="#061020"/>';
const app = (safe = false) =>
  svg(tile + fit(full, [...front, ...back], 196, safe));
const small = svg(
  `<style>@media(prefers-color-scheme:dark){rect{fill:#0c2038}path{fill:#a6f4ff;stroke:#a6f4ff}}</style><rect width="256" height="256" rx="51" fill="#041020"/>${fit(simple, front, 215)}`,
);
writeFileSync(dir + "pulse-titanium.svg", svg(master));
writeFileSync(dir + "pulse-solid.svg", svg(fit(simple, front)));
writeFileSync("app/icon.svg", small);
writeFileSync(
  dir + "pulse-mask.svg",
  svg(fit(`<path fill="black" d="${face}"/>`, front, 220)),
);

// Outlined Manrope keeps both signatures portable without loading a font.
const font = openSync(
  "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
).getVariation({ wght: 800 });
const { glyphs, positions } = font.layout("WebPulse");
let pen = 0;
const letters = glyphs
  .map((glyph, i) => {
    const x = pen;
    pen += positions[i].xAdvance - 0.055 * font.unitsPerEm;
    return `<path transform="translate(${round(x)} 0)" d="${glyph.path.toSVG()}"/>`;
  })
  .join("");
for (const [theme, ink] of [
  ["dark", "#f6f8fc"],
  ["light", "#07162b"],
]) {
  const label = `<g transform="translate(271 189) scale(.084 -.084)" fill="${ink}">${letters}</g>`;
  writeFileSync(
    dir + "pulse-wordmark-" + theme + ".svg",
    svg(master + label, 1050, 256),
  );
}
async function raster(xml, size, file) {
  const buffer = await sharp(Buffer.from(xml), {
    density: Math.ceil((size * 72 * 4) / 256),
  })
    .resize(size, size)
    .png()
    .toBuffer();
  writeFileSync(file, buffer);
  return buffer;
}
await raster(svg(master), 1024, dir + "pulse-titanium.png");
await raster(app(), 180, "app/apple-icon.png");
await raster(small, 96, "app/icon.png");
for (const size of [192, 512]) {
  await raster(app(), size, dir + "pulse-" + size + ".png");
  await raster(app(true), size, dir + "pulse-maskable-" + size + ".png");
}
await raster(app(true), 1080, dir + "pulse-social.png");
const sizes = [16, 32, 48];
const images = await Promise.all(
  sizes.map((n) => raster(small, n, dir + "favicon-" + n + "x" + n + ".png")),
);
// ICO directory followed by lossless PNG frames.
const index = Buffer.alloc(6 + 16 * images.length);
index.writeUInt16LE(1, 2);
index.writeUInt16LE(images.length, 4);
let offset = index.length;
images.forEach((img, i) => {
  const pos = 6 + 16 * i;
  index[pos] = index[pos + 1] = sizes[i];
  index.writeUInt16LE(1, pos + 4);
  index.writeUInt16LE(32, pos + 6);
  index.writeUInt32LE(img.length, pos + 8);
  index.writeUInt32LE(offset, pos + 12);
  offset += img.length;
});
writeFileSync("app/favicon.ico", Buffer.concat([index, ...images]));
