import { Hono } from "hono";

const app = new Hono();

// API routes — BE Karirin (Cloudflare Workers)
app.get("/api/health", (c) => c.json({ ok: true, service: "karirin-api" }));

app.get("/api/programs", (c) =>
  c.json([
    { id: "discovery", name: "Discovery", kind: "Career Assessment", price: 0, unit: "gratis" },
    { id: "experience", name: "Experience", kind: "Job Simulation", price: 19900, unit: "sesi" },
    { id: "connect", name: "Connect", kind: "Mentoring", price: 99000, unit: "sesi" },
    { id: "grow", name: "Grow", kind: "Career Training", price: 299000, unit: "program" },
  ])
);

app.get("/api/faqs", (c) =>
  c.json([
    { q: "Untuk siapa Karirin?", a: "Mahasiswa tingkat akhir, fresh graduate, job seeker, dan career switcher di bidang ekonomi & bisnis." },
    { q: "Apakah hasil assessment bisa jadi acuan pasti?", a: "Assessment memetakan kecocokan berdasarkan jawabanmu — pakai sebagai panduan arah, dipadukan dengan simulasi dan mentoring." },
    { q: "Apa saja yang gratis?", a: "Career assessment dan rekomendasi karier gratis selamanya. Layanan lanjutan bayar per sesi/program." },
    { q: "Siapa mentornya?", a: "Praktisi aktif: auditor, konsultan pajak, akuntan, financial analyst." },
    { q: "Apakah sertifikat training diakui?", a: "Sertifikat digital Karirin mencatat modul dan jam belajarmu — nilai tambah portofolio saat melamar kerja." },
  ])
);

// SPA fallback: serve static assets, API ditangani route Hono di atas
app.all("/{path:+}", async (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});

export default app;
