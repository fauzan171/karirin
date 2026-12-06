import { Hono } from "hono";
import { FAQS_DATA, PROGRAMS_DATA, scoreAssessment } from "../shared/karirinData.js";

const app = new Hono();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// API routes — BE Karirin (Cloudflare Workers)
app.get("/api/health", (c) => c.json({ ok: true, service: "karirin-api" }));

app.get("/api/programs", (c) => c.json(PROGRAMS_DATA));

app.get("/api/faqs", (c) => c.json(FAQS_DATA));

app.post("/api/assessment", async (c) => {
  try {
    const body = await c.req.json();
    const answers = body?.answers;
    if (!answers || typeof answers !== "object" || Object.keys(answers).length === 0) {
      return c.json({ ok: false, error: "Jawaban assessment belum lengkap." }, 400);
    }
    return c.json({ ok: true, result: scoreAssessment(answers) });
  } catch {
    return c.json({ ok: false, error: "Format payload assessment tidak valid." }, 400);
  }
});

app.post("/api/registrations", async (c) => {
  try {
    const body = await c.req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const programId = typeof body?.programId === "string" ? body.programId.trim() : "discovery";
    const status = typeof body?.status === "string" ? body.status.trim() : "";

    if (name.length < 2) {
      return c.json({ ok: false, error: "Nama lengkap minimal 2 karakter." }, 400);
    }
    if (!EMAIL_RE.test(email)) {
      return c.json({ ok: false, error: "Format email tidak valid." }, 400);
    }

    const program = PROGRAMS_DATA.find((p) => p.id === programId) || PROGRAMS_DATA[0];
    const referenceCode = `KR-${program.id.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    return c.json(
      {
        ok: true,
        referenceCode,
        name,
        email,
        status,
        programId: program.id,
        programName: program.name,
        message: `Pendaftaran ${program.name} berhasil dicatat. Detail akses dikirim ke ${email}.`,
      },
      201
    );
  } catch {
    return c.json({ ok: false, error: "Format payload pendaftaran tidak valid." }, 400);
  }
});

// SPA fallback: serve static assets, API ditangani route Hono di atas
app.all("/{path:+}", async (c) => {
  if (c.env?.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.json({ ok: false, error: "Not found" }, 404);
});

export default app;
