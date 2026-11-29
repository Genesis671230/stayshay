import sharp from "sharp";
import { writeFileSync } from "node:fs";
const out = process.argv[2] ?? new URL("../apps/web/public", import.meta.url).pathname;
const door = "M34 104V58a26 26 0 0 1 52 0v46Z";
const key = "M60 52.5a9.5 9.5 0 0 1 5.6 17.2L68.5 90h-17l2.9-20.3A9.5 9.5 0 0 1 60 52.5Z";
const mark = (light = false, rx = 34) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light ? "#FBF8F0" : "#1D5C45"}"/><stop offset="1" stop-color="${light ? "#EDE7D8" : "#0B2A1F"}"/></linearGradient><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light ? "#1D5C45" : "#A7F3CF"}"/><stop offset="1" stop-color="${light ? "#0B2A1F" : "#2B9A6A"}"/></linearGradient></defs><rect width="120" height="120" rx="${rx}" fill="url(#b)"/><path d="${door}" fill="url(#d)"/><path d="${key}" fill="${light ? "#6EE7B7" : "#0F3427"}"/></svg>`;
const mono = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path fill-rule="evenodd" d="${door} ${key}" fill="#123D2E"/></svg>`;
const files = {
  "stayshay-icon.svg": mark(), "stayshay-mark.svg": mark(), "stayshay-forest-mark.svg": mark(), "stayshay-ivory-mark.svg": mark(true),
  "stayshay-forest-appicon.svg": mark(false, 0), "stayshay-mono-mark.svg": mono,
};
const inner = (light) => mark(light).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replaceAll('id="b"', `id="b${+light}"`).replaceAll('id="d"', `id="d${+light}"`).replaceAll("url(#b)", `url(#b${+light})`).replaceAll("url(#d)", `url(#d${+light})`);
const word = (x, y, size, color, anchor = "start") => `<text x="${x}" y="${y}" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="${size}" letter-spacing="-${size * 0.035}" fill="${color}" text-anchor="${anchor}">stayshay</text>`;
const horizontal = (light) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 120"><g>${inner(light)}</g>${word(142, 84, 92, light ? "#F6F3EC" : "#123D2E")}</svg>`;
const stacked = (light) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 250"><g transform="translate(100 0)">${inner(light)}</g>${word(160, 228, 76, light ? "#F6F3EC" : "#123D2E", "middle")}</svg>`;
Object.assign(files, {
  "stayshay-forest-horizontal.svg": horizontal(false), "stayshay-ivory-horizontal.svg": horizontal(true),
  "stayshay-forest-stacked.svg": stacked(false), "stayshay-ivory-stacked.svg": stacked(true), "stayshay-mono-stacked.svg": stacked(false),
  "stayshay-forest-animated.svg": mark(),
});
for (const [f, s] of Object.entries(files)) writeFileSync(`${out}/brand/${f}`, s);
const png = (size, rx = 34) => sharp(Buffer.from(mark(false, rx))).resize(size, size).png().toBuffer();
writeFileSync(`${out}/brand/icon-48.png`, await png(48));
writeFileSync(`${out}/brand/icon-192.png`, await png(192));
writeFileSync(`${out}/brand/icon-512.png`, await png(512));
writeFileSync(`${out}/brand/apple-touch-icon.png`, await png(180, 0));
// favicon.ico with 48 and 32 px PNG entries
const imgs = [await png(48), await png(32)];
const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
let off = 6 + 16 * imgs.length; const dirs = [];
for (const [i, b] of imgs.entries()) { const d = Buffer.alloc(16); const sz = [48, 32][i]; d.writeUInt8(sz, 0); d.writeUInt8(sz, 1); d.writeUInt16LE(1, 4); d.writeUInt16LE(32, 6); d.writeUInt32LE(b.length, 8); d.writeUInt32LE(off, 12); off += b.length; dirs.push(d); }
writeFileSync(`${out}/favicon.ico`, Buffer.concat([head, ...dirs, ...imgs]));
console.log("ok");
