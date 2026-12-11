// Ảnh trong /public được cắt sẵn thành 3 cỡ (640, 1080, 1600 px) lúc build, vì loader ảnh
// không dùng Vercel Image Optimization (hết quota). Kết quả nằm ở public/_w/<cỡ>/..., không commit.
// Chạy tăng dần: ảnh nào đã có bản cắt mới hơn ảnh gốc thì bỏ qua.
import { mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { cpus } from 'node:os';
import sharp from 'sharp';

const ROOTS = ['public/media', 'public/images'];
const WIDTHS = [640, 1080, 1600];
const OUT = 'public/_w';
const EXT = new Set(['.webp', '.jpg', '.jpeg', '.png']);

const walk = (d) => (existsSync(d) ? readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)])) : []);
const files = ROOTS.flatMap(walk).filter((f) => EXT.has(extname(f).toLowerCase()));

const jobs = [];
for (const file of files) {
  const rel = relative('public', file).replace(/\.(jpe?g|png|webp)$/i, '.webp');
  const mtime = statSync(file).mtimeMs;
  for (const w of WIDTHS) {
    const out = join(OUT, String(w), rel);
    if (existsSync(out) && statSync(out).mtimeMs >= mtime) continue;
    jobs.push({ file, out, w });
  }
}

let done = 0;
const t0 = Date.now();
sharp.concurrency(1);
const worker = async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    mkdirSync(dirname(j.out), { recursive: true });
    await sharp(j.file).rotate().resize({ width: j.w, withoutEnlargement: true }).webp({ quality: 74, effort: 4 }).toFile(j.out);
    done++;
  }
};
await Promise.all(Array.from({ length: Math.max(2, Math.min(6, cpus().length)) }, worker));
console.log(`media-variants: ${done} file(s) written for ${files.length} image(s) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
