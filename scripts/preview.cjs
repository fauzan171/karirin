const sharp = require("sharp");
const path = require("path");
const A = path.join(__dirname, "..", "public", "assets");
const OUT = "/tmp/prev2";
const BG = { lavender: "#efedfb", indigo: "#211375" };
(async () => {
  require("fs").mkdirSync(OUT, { recursive: true });
  for (const f of ["logokaririn", "sibunga", "sibunga2", "sibunga3", "sibunga4"]) {
    for (const [name, bg] of Object.entries(BG)) {
      const img = await sharp(path.join(A, f + ".png")).resize({ width: 420 }).toBuffer();
      const m = await sharp(img).metadata();
      await sharp({ create: { width: m.width + 40, height: m.height + 40, channels: 4, background: bg } })
        .composite([{ input: img, left: 20, top: 20 }])
        .jpeg({ quality: 88 })
        .toFile(path.join(OUT, `${f}-${name}.jpg`));
    }
  }
  console.log("ok");
})();
