/* Cut uniform black backgrounds to transparency (border-seeded flood fill). */
const sharp = require("sharp");
const path = require("path");

const THRESH = 46;   // flood-fill luminance ceiling (artwork outlines are ~50+)
const BLACK = 20;    // post-pass: max-channel ceiling for enclosed pure black (logo holes)
const OUT_W = 900;   // output width; displayed at <=600 CSS px
const FILES = ["sibunga.jpeg", "sibunga2.jpeg", "sibunga3.jpeg", "sibunga4.jpeg", "logokaririn.jpeg"];

(async () => {
  for (const f of FILES) {
    const src = path.join(__dirname, "..", "public", "assets", f);
    const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height, C = info.channels;
    const lum = (p) => 0.299 * data[p * C] + 0.587 * data[p * C + 1] + 0.114 * data[p * C + 2];

    const seen = new Uint8Array(W * H);
    const stack = [];
    const push = (x, y) => {
      const p = y * W + x;
      if (seen[p]) return;
      seen[p] = 1;
      if (lum(p) < THRESH) stack.push(p);
    };
    for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
    for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }

    let cleared = 0;
    while (stack.length) {
      const p = stack.pop();
      data[p * C + 3] = 0;
      cleared++;
      const x = p % W, y = (p - x) / W;
      if (x > 0) push(x - 1, y);
      if (x < W - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < H - 1) push(x, y + 1);
    }

    // Enclosed background pockets (e.g. the logo's black centre) are unreachable
    // from the border. Pure black is never part of the artwork, so clear it too.
    for (let p = 0; p < W * H; p++) {
      const i = p * C;
      if (data[i + 3] === 0) continue;
      if (Math.max(data[i], data[i + 1], data[i + 2]) < BLACK) { data[i + 3] = 0; cleared++; }
    }

    // Edge matte: boundary pixels are a black/artwork blend, so alpha = their
    // brightness and colour is un-premultiplied. Removes the dark rim a binary
    // cut leaves behind, without touching interior pixels.
    const opaque = (p) => data[p * C + 3] !== 0;
    for (let pass = 0; pass < 2; pass++) {
      const edge = [];
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const p = y * W + x;
          if (!opaque(p)) continue;
          if (
            (x > 0 && !opaque(p - 1)) || (x < W - 1 && !opaque(p + 1)) ||
            (y > 0 && !opaque(p - W)) || (y < H - 1 && !opaque(p + W))
          ) edge.push(p);
        }
      }
      for (const p of edge) {
        const i = p * C;
        const a = Math.max(data[i], data[i + 1], data[i + 2]) / 255;
        if (a < 0.08) { data[i + 3] = 0; continue; }
        data[i] = Math.min(255, Math.round(data[i] / a));
        data[i + 1] = Math.min(255, Math.round(data[i + 1] / a));
        data[i + 2] = Math.min(255, Math.round(data[i + 2] / a));
        data[i + 3] = Math.round(a * 255);
      }
    }

    const out = src.replace(/\.jpeg$/, ".png");
    const cutBuf = await sharp(data, { raw: { width: W, height: H, channels: C } })
      .png()
      .toBuffer();

    const trimmed = await sharp(cutBuf)
      .trim()
      .resize({
        width: 720,
        height: 720,
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .toBuffer();

    await sharp({
      create: {
        width: 800,
        height: 800,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: trimmed, gravity: "center" }])
      .resize({ width: OUT_W })
      .png({ compressionLevel: 9, palette: true, quality: 90 })
      .toFile(out);

    const pct = ((cleared / (W * H)) * 100).toFixed(1);
    console.log(`${f} -> ${path.basename(out)} ${OUT_W}px cleared=${pct}%`);
  }
})().catch((e) => { console.error(e); process.exit(1); });