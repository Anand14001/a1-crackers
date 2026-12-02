// Builds the transparent logo (orange background removed) + favicon (yellow "A" circle) from public/assets/logo.png.
// The orange disc is radially symmetric, so a per-radius median colour models it; pixels close to that model become transparent.
import sharp from 'sharp';

const dir = 'public/assets/';
const { data, info } = await sharp(dir + 'logo.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const DISC = { x: 803, y: 735, r: 283 }; // yellow circle with the "A"
const cx = (W - 1) / 2, cy = (H - 1) / 2;
const NB = Math.ceil(Math.hypot(cx, cy)) + 1;

// per-radius median background colour
const bins = Array.from({ length: NB }, () => [[], [], []]);
for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
  const i = (y * W + x) * 4;
  if (data[i + 3] < 1) continue;
  if (Math.hypot(x - DISC.x, y - DISC.y) < DISC.r + 12) continue; // exclude the yellow disc from the background model
  const b = bins[Math.round(Math.hypot(x - cx, y - cy))];
  b[0].push(data[i]); b[1].push(data[i + 1]); b[2].push(data[i + 2]);
}
const med = (a) => { if (!a.length) return null; a.sort((p, q) => p - q); return a[a.length >> 1]; };
const model = bins.map((b) => [med(b[0]), med(b[1]), med(b[2])]);
for (let r = 0; r < NB; r++) if (!model[r][0]) { let k = r; while (k < NB && !model[k][0]) k++; model[r] = (k < NB && model[k][0]) ? model[k] : model[r - 1]; }

const LO = +process.env.LO || 38, HI = +process.env.HI || 95;
const out = Buffer.alloc(data.length);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 4;
  const m = model[Math.round(Math.hypot(x - cx, y - cy))];
  const d = Math.hypot(data[i] - m[0], data[i + 1] - m[1], data[i + 2] - m[2]);
  let t = Math.min(1, Math.max(0, (d - LO) / (HI - LO)));
  t = t * t * (3 - 2 * t);
  // keep the yellow disc fully opaque, with a 1.5px soft edge
  const dd = Math.hypot(x - DISC.x, y - DISC.y) - DISC.r;
  if (dd < 1.5) t = Math.max(t, Math.min(1, (1.5 - dd) / 1.5));
  out[i] = data[i]; out[i + 1] = data[i + 1]; out[i + 2] = data[i + 2];
  out[i + 3] = Math.round(data[i + 3] * t);
}
const keyed = sharp(out, { raw: { width: W, height: H, channels: 4 } });
// trim empty margins, keep square
const trimmed = await keyed.clone().png().toBuffer();
const meta = await sharp(trimmed).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
const side = Math.max(meta.info.width, meta.info.height);
const square = await sharp(meta.data).resize(side, side, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
await sharp(square).resize(128, 128).webp({ quality: 88, alphaQuality: 90 }).toFile(dir + 'logo-128.webp');
await sharp(square).resize(256, 256).webp({ quality: 88, alphaQuality: 90 }).toFile(dir + 'logo-256.webp');
await sharp(square).resize(512, 512).png().toFile(process.env.PREVIEW || 'logo-preview.png');

// favicon: yellow circle with the blue "A" (centre of the source logo)
const FC = DISC;
const crop = sharp(dir + 'logo.png').extract({ left: FC.x - FC.r, top: FC.y - FC.r, width: FC.r * 2, height: FC.r * 2 });
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${FC.r * 2}" height="${FC.r * 2}"><circle cx="${FC.r}" cy="${FC.r}" r="${FC.r - 1}" fill="#fff"/></svg>`);
const fav = await crop.composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
await sharp(fav).resize(64, 64).png({ compressionLevel: 9 }).toFile('public/favicon.png');
await sharp(fav).resize(32, 32).png({ compressionLevel: 9 }).toFile('public/favicon-32.png');
await sharp(fav).resize(180, 180).flatten({ background: '#FFD84D' }).png({ compressionLevel: 9 }).toFile('public/apple-touch-icon.png');
console.log('logo + favicon done', { W, H });
