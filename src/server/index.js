import { Hono } from "hono";
import { FAQS_DATA, MENTORS_DATA, PAYMENT_METHODS, PROGRAMS_DATA, scoreAssessment } from "../shared/karirinData.js";

const app = new Hono();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// API routes — BE Karirin (Cloudflare Workers)
app.get("/api/health", (c) => c.json({ ok: true, service: "karirin-api" }));

app.get("/api/programs", (c) => c.json(PROGRAMS_DATA));

app.get("/api/faqs", (c) => c.json(FAQS_DATA));

app.get("/api/mentors", (c) => c.json(MENTORS_DATA));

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
    const catalogId = typeof body?.catalogId === "string" ? body.catalogId.trim() : "";
    const catalogTitleInput = typeof body?.catalogTitle === "string" ? body.catalogTitle.trim() : "";
    const paymentMethod = typeof body?.paymentMethod === "string" ? body.paymentMethod.trim() : "";
    const paymentConfirmed = body?.paymentConfirmed === true;

    if (name.length < 2) {
      return c.json({ ok: false, error: "Nama lengkap minimal 2 karakter." }, 400);
    }
    if (!EMAIL_RE.test(email)) {
      return c.json({ ok: false, error: "Format email tidak valid." }, 400);
    }

    const program = PROGRAMS_DATA.find((p) => p.id === programId) || PROGRAMS_DATA[0];
    const catalogItem = program.catalog?.find((item) => item.id === catalogId) || program.catalog?.[0];
    const catalogTitle = catalogItem?.title || catalogTitleInput;

    let method = null;
    if (program.price > 0) {
      method = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
      if (!method) {
        return c.json({ ok: false, error: "Pilih metode pembayaran terlebih dahulu." }, 400);
      }
      if (!paymentConfirmed) {
        return c.json({ ok: false, error: "Pembayaran harus diselesaikan sebelum mengakses program." }, 402);
      }
    }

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
        catalogTitle,
        amount: program.price,
        paymentMethod: method ? method.label : "",
        paymentStatus: program.price > 0 ? "PAID" : "FREE",
        message:
          program.price > 0
            ? `Pembayaran berhasil & akses ${catalogTitle || program.name} dikirim ke ${email}.`
            : `Pendaftaran ${program.name} berhasil dicatat. Detail akses dikirim ke ${email}.`,
      },
      201
    );
  } catch {
    return c.json({ ok: false, error: "Format payload pendaftaran tidak valid." }, 400);
  }
});

app.post("/api/bookings", async (c) => {
  try {
    const body = await c.req.json();
    const mentorId = typeof body?.mentorId === "string" ? body.mentorId.trim() : "";
    const date = typeof body?.date === "string" ? body.date.trim() : "";
    const timeSlot = typeof body?.timeSlot === "string" ? body.timeSlot.trim() : "";
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const topic = typeof body?.topic === "string" ? body.topic.trim() : "";
    const paymentMethod = typeof body?.paymentMethod === "string" ? body.paymentMethod.trim() : "";
    const paymentConfirmed = body?.paymentConfirmed === true;

    const mentor = MENTORS_DATA.find((m) => m.id === mentorId);
    if (!mentor) {
      return c.json({ ok: false, error: "Mentor yang dipilih tidak ditemukan." }, 400);
    }
    if (!DATE_RE.test(date)) {
      return c.json({ ok: false, error: "Pilih tanggal booking yang valid." }, 400);
    }
    if (!timeSlot) {
      return c.json({ ok: false, error: "Pilih jam sesi mentoring." }, 400);
    }
    if (name.length < 2) {
      return c.json({ ok: false, error: "Nama lengkap minimal 2 karakter." }, 400);
    }
    if (!EMAIL_RE.test(email)) {
      return c.json({ ok: false, error: "Format email tidak valid." }, 400);
    }
    const method = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
    if (!method) {
      return c.json({ ok: false, error: "Pilih metode pembayaran terlebih dahulu." }, 400);
    }
    if (!paymentConfirmed) {
      return c.json({ ok: false, error: "Pembayaran harus diselesaikan sebelum konfirmasi booking." }, 402);
    }

    const bookingCode = `KR-CON-${Math.floor(1000 + Math.random() * 9000)}`;
    return c.json(
      {
        ok: true,
        bookingCode,
        mentorId: mentor.id,
        mentorName: mentor.name,
        mentorRole: mentor.role,
        date,
        timeSlot,
        name,
        email,
        topic,
        amount: mentor.price,
        paymentMethod: method.label,
        paymentStatus: "PAID",
        message: `Pembayaran berhasil & sesi mentoring bersama ${mentor.name} (${mentor.role}) terkonfirmasi.`,
      },
      201
    );
  } catch {
    return c.json({ ok: false, error: "Format payload booking tidak valid." }, 400);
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
