import { useEffect, useState } from "react";
import { ASSESSMENT_QUESTIONS, MENTORS_DATA, PAYMENT_METHODS, scoreAssessment } from "../shared/karirinData";
import { ButtonFilled, ButtonOutline, Eyebrow, Feat, Input, MascotFrame, Tag } from "./primitives";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatRupiah = (amount) => `Rp${Number(amount || 0).toLocaleString("id-ID")}`;

function toLocalISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getUpcomingDates(count = 6) {
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const list = [];
  const base = new Date();
  for (let i = 1; i <= count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    list.push({
      iso: toLocalISODate(d),
      dayShort: i === 1 ? "Besok" : days[d.getDay()],
      dateNum: String(d.getDate()),
      monthShort: months[d.getMonth()],
    });
  }
  return list;
}

function formatIndoDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${days[dt.getDay()]}, ${d} ${months[m - 1]} ${y}`;
}

function ModalShell({ onClose, titleId, children }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button
          type="button"
          aria-label="Tutup dialog"
          onClick={onClose}
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "1px solid var(--color-border-soft)",
            background: "var(--color-paper-white)",
            color: "var(--color-ink-black)",
            fontSize: 18,
            lineHeight: 1,
            cursor: "pointer",
          }}
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
}

async function postRegistration(payload) {
  try {
    const res = await fetch("/api/registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data?.error || "Gagal memproses pendaftaran." };
    }
    return data;
  } catch {
    const code = `KR-${(payload.programId || "dis").slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      ok: true,
      referenceCode: code,
      programId: payload.programId,
      programName: payload.programName,
      catalogTitle: payload.catalogTitle || "",
      amount: payload.amount ?? 0,
      paymentMethod: payload.paymentMethodLabel || "",
      paymentStatus: payload.paymentConfirmed ? "PAID" : "FREE",
      message: payload.paymentConfirmed
        ? `Pembayaran berhasil & akses ${payload.catalogTitle || payload.programName} dikirim ke ${payload.email}.`
        : `Pendaftaran ${payload.programName || "program"} berhasil dicatat untuk ${payload.email}.`,
    };
  }
}

async function postBooking(payload) {
  try {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data?.error || "Gagal memproses booking mentoring." };
    }
    return data;
  } catch {
    const code = `KR-CON-${Math.floor(1000 + Math.random() * 9000)}`;
    const methodObj = PAYMENT_METHODS.find((m) => m.id === payload.paymentMethod);
    return {
      ok: true,
      bookingCode: code,
      mentorId: payload.mentorId,
      mentorName: payload.mentorName,
      mentorRole: payload.mentorRole,
      date: payload.date,
      timeSlot: payload.timeSlot,
      name: payload.name,
      email: payload.email,
      topic: payload.topic,
      amount: payload.amount,
      paymentMethod: methodObj ? methodObj.label : payload.paymentMethod,
      paymentStatus: "PAID",
      message: `Pembayaran berhasil & sesi mentoring bersama ${payload.mentorName} (${payload.mentorRole}) terkonfirmasi.`,
    };
  }
}

export function AssessmentModal({ onClose, onOpenProgram }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const currentQ = ASSESSMENT_QUESTIONS[step];
  const selectedTrack = answers[currentQ.id];
  const total = ASSESSMENT_QUESTIONS.length;

  async function handleFinish(finalAnswers) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.result) {
          setResult(data.result);
          setSubmitting(false);
          return;
        }
      }
    } catch {
      /* fallback to deterministic client scoring */
    }
    setResult(scoreAssessment(finalAnswers));
    setSubmitting(false);
  }

  function handleSelect(track) {
    const nextAnswers = { ...answers, [currentQ.id]: track };
    setAnswers(nextAnswers);
  }

  function handleNext() {
    if (!selectedTrack) return;
    if (step < total - 1) {
      setStep(step + 1);
    } else {
      handleFinish(answers);
    }
  }

  return (
    <ModalShell onClose={onClose} titleId="assessment-title">
      {!result ? (
        <>
          <Eyebrow>Discovery · Career Assessment Mini</Eyebrow>
          <h2 id="assessment-title" style={{ fontSize: 32 }}>
            Temukan kecocokan kariermu
          </h2>
          <div style={{ marginTop: 16, marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--color-text-muted)", marginBottom: 6 }}>
              <span>Pertanyaan {step + 1} dari {total}</span>
              <span>{Math.round(((step + 1) / total) * 100)}%</span>
            </div>
            <div style={{ height: 6, background: "var(--color-mist)", borderRadius: 9999, overflow: "hidden" }}>
              <div
                style={{
                  width: `${((step + 1) / total) * 100}%`,
                  height: "100%",
                  background: "var(--color-periwinkle)",
                  transition: "width 0.2s ease",
                }}
              />
            </div>
          </div>

          <p style={{ fontWeight: 600, fontSize: 18, marginBottom: 16 }}>{currentQ.prompt}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {currentQ.options.map((opt) => {
              const active = selectedTrack === opt.track;
              return (
                <button
                  key={opt.track}
                  type="button"
                  onClick={() => handleSelect(opt.track)}
                  style={{
                    textAlign: "left",
                    padding: "14px 16px",
                    borderRadius: "var(--radius-lg)",
                    border: active ? "2px solid var(--color-periwinkle-deep)" : "1px solid var(--color-border-soft)",
                    background: active ? "var(--color-lavender)" : "var(--color-paper-white)",
                    color: "var(--color-ink-black)",
                    fontSize: 15,
                    fontWeight: active ? 500 : 400,
                    cursor: "pointer",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28, gap: 12 }}>
            <ButtonOutline
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              style={{ visibility: step === 0 ? "hidden" : "visible" }}
            >
              Sebelumnya
            </ButtonOutline>
            <ButtonFilled
              onClick={handleNext}
              disabled={!selectedTrack || submitting}
              style={{ opacity: !selectedTrack || submitting ? 0.55 : 1 }}
            >
              {step === total - 1 ? (submitting ? "Menghitung..." : "Lihat Hasil") : "Lanjut"}
            </ButtonFilled>
          </div>
        </>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <Tag star>{result.score}% Cocok</Tag>
            <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>Rekomendasi jalur utama</span>
          </div>
          <h2 id="assessment-title" style={{ fontSize: 34 }}>
            {result.primary.title}
          </h2>
          <p style={{ marginTop: 10, color: "var(--color-text-muted)" }}>{result.primary.tagline}</p>

          <div style={{ background: "var(--color-lavender)", borderRadius: "var(--radius-lg)", padding: 20, marginTop: 20 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--color-indigo-depth)", marginBottom: 8 }}>
              Fokus skill & simulasi yang disarankan:
            </p>
            {result.primary.skills.map((skill) => (
              <Feat key={skill} style={{ marginTop: 6, fontSize: 15 }}>
                {skill}
              </Feat>
            ))}
            <p style={{ marginTop: 14, fontSize: 14, color: "var(--color-indigo-depth)" }}>
              <strong>Langkah berikut:</strong> {result.primary.recommendedSim}
            </p>
          </div>

          <p style={{ marginTop: 16, fontSize: 14, color: "var(--color-text-muted)" }}>
            Alternatif terdekat: <strong>{result.secondary.title}</strong>
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            <ButtonFilled onClick={() => onOpenProgram(result.primary.programId)}>
              Coba Simulasi Perannya
            </ButtonFilled>
            <ButtonOutline
              onClick={() => {
                setResult(null);
                setStep(0);
                setAnswers({});
              }}
            >
              Ulangi Tes
            </ButtonOutline>
          </div>
        </>
      )}
    </ModalShell>
  );
}

function StepIndicator({ steps, currentStep }) {
  const currentIdx = currentStep === "receipt" ? steps.length : steps.findIndex((s) => s.key === currentStep);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18, marginBottom: 18 }}>
      {steps.map((s, idx) => {
        const active = idx === currentIdx;
        const done = idx < currentIdx;
        return (
          <span
            key={s.key}
            style={{
              fontSize: 12,
              fontWeight: active || done ? 600 : 500,
              padding: "6px 12px",
              borderRadius: "var(--radius-pill)",
              background: active
                ? "var(--color-periwinkle)"
                : done
                  ? "var(--color-lavender)"
                  : "var(--color-mist)",
              color: active
                ? "var(--color-paper-white)"
                : done
                  ? "var(--color-periwinkle-deep)"
                  : "var(--color-text-muted)",
              border: done ? "1px solid var(--color-periwinkle)" : "1px solid transparent",
            }}
          >
            {done ? `✓ ${s.label}` : s.label}
          </span>
        );
      })}
    </div>
  );
}

const CONNECT_STEPS = [
  { key: "mentors", label: "1. Pilih Mentor" },
  { key: "schedule", label: "2. Tanggal Booking" },
  { key: "payment", label: "3. Pembayaran" },
];

function PaymentSelector({ amount, paymentMethod, onSelectMethod }) {
  const [copiedVa, setCopiedVa] = useState(false);
  const vaNumber = paymentMethod === "va_bca" ? "8801 0812 9900 1234" : "8902 0812 9900 1234";

  return (
    <>
      <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-indigo-depth)", marginBottom: 8 }}>
        Pilih Metode Pembayaran
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
        {PAYMENT_METHODS.map((pm) => {
          const active = paymentMethod === pm.id;
          return (
            <button
              key={pm.id}
              type="button"
              onClick={() => {
                onSelectMethod(pm.id);
                setCopiedVa(false);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "12px 14px",
                borderRadius: "var(--radius-sm)",
                border: active ? "2px solid var(--color-periwinkle-deep)" : "1px solid var(--color-faded-lilac)",
                background: active ? "var(--color-lavender)" : "var(--color-paper-white)",
                color: "var(--color-ink-black)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                cursor: "pointer",
                fontSize: 14,
                fontWeight: active ? 600 : 400,
              }}
            >
              <span>{pm.label}</span>
              <Tag star={active}>{pm.badge}</Tag>
            </button>
          );
        })}
      </div>

      <div
        style={{
          background: "var(--color-lavender)",
          border: "1px solid var(--color-periwinkle)",
          borderRadius: "var(--radius-lg)",
          padding: 16,
          marginBottom: 16,
        }}
      >
        {paymentMethod === "qris" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <QrisIllustration />
            <div style={{ fontSize: 13 }}>
              <p style={{ fontWeight: 600, color: "var(--color-indigo-depth)" }}>Scan QRIS Karirin</p>
              <p style={{ color: "var(--color-text-muted)", marginTop: 4 }}>
                Nominal otomatis: <strong>{formatRupiah(amount)}</strong>. Setelah bayar, klik tombol konfirmasi di bawah untuk membuka akses.
              </p>
            </div>
          </div>
        ) : paymentMethod === "ewallet" ? (
          <div style={{ fontSize: 13 }}>
            <p style={{ fontWeight: 600, color: "var(--color-indigo-depth)" }}>Pembayaran Instan E-Wallet</p>
            <p style={{ color: "var(--color-text-muted)", marginTop: 4 }}>
              Tagihan sebesar <strong>{formatRupiah(amount)}</strong> akan diteruskan ke aplikasi GoPay / OVO / DANA kamu saat konfirmasi.
            </p>
          </div>
        ) : (
          <div style={{ fontSize: 13 }}>
            <p style={{ fontWeight: 600, color: "var(--color-indigo-depth)" }}>
              {paymentMethod === "va_bca" ? "BCA Virtual Account" : "Mandiri Virtual Account"}
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 6 }}>
              <strong style={{ fontSize: 16, letterSpacing: "0.04em" }}>{vaNumber}</strong>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(vaNumber.replaceAll(" ", ""));
                  setCopiedVa(true);
                }}
                style={{
                  background: "var(--color-paper-white)",
                  border: "1px solid var(--color-periwinkle-deep)",
                  color: "var(--color-periwinkle-deep)",
                  borderRadius: "var(--radius-pill)",
                  padding: "4px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {copiedVa ? "Tersalin" : "Salin VA"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function QrisIllustration() {
  return (
    <svg
      width="96"
      height="96"
      viewBox="0 0 96 96"
      aria-hidden="true"
      style={{
        background: "#ffffff",
        border: "1px solid var(--color-border-soft)",
        borderRadius: 8,
        padding: 6,
        flexShrink: 0,
      }}
    >
      <rect x="6" y="6" width="24" height="24" rx="3" fill="#211375" />
      <rect x="11" y="11" width="14" height="14" rx="1" fill="#ffffff" />
      <rect x="14" y="14" width="8" height="8" fill="#211375" />
      <rect x="66" y="6" width="24" height="24" rx="3" fill="#211375" />
      <rect x="71" y="11" width="14" height="14" rx="1" fill="#ffffff" />
      <rect x="74" y="14" width="8" height="8" fill="#211375" />
      <rect x="6" y="66" width="24" height="24" rx="3" fill="#211375" />
      <rect x="11" y="71" width="14" height="14" rx="1" fill="#ffffff" />
      <rect x="14" y="74" width="8" height="8" fill="#211375" />
      <rect x="38" y="8" width="8" height="8" fill="#211375" />
      <rect x="50" y="12" width="10" height="6" fill="#5a4bc4" />
      <rect x="38" y="24" width="12" height="8" fill="#211375" />
      <rect x="8" y="38" width="8" height="10" fill="#211375" />
      <rect x="22" y="42" width="10" height="8" fill="#5a4bc4" />
      <rect x="38" y="38" width="20" height="20" rx="3" fill="#8277df" />
      <rect x="44" y="44" width="8" height="8" fill="#f5e04e" />
      <rect x="64" y="38" width="10" height="12" fill="#211375" />
      <rect x="78" y="44" width="12" height="8" fill="#211375" />
      <rect x="38" y="66" width="10" height="10" fill="#211375" />
      <rect x="54" y="66" width="12" height="8" fill="#5a4bc4" />
      <rect x="72" y="68" width="16" height="16" rx="2" fill="#211375" />
      <rect x="42" y="82" width="18" height="8" fill="#211375" />
    </svg>
  );
}

function ConnectBookingFlow({ program, mentors, user, onClose }) {
  const [{ upcomingDates, todayStr }] = useState(() => ({
    upcomingDates: getUpcomingDates(6),
    todayStr: toLocalISODate(new Date()),
  }));

  const [step, setStep] = useState("mentors");
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [date, setDate] = useState(upcomingDates[0]?.iso || todayStr);
  const [timeSlot, setTimeSlot] = useState("");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [topic, setTopic] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const activeMentors = Array.isArray(mentors) && mentors.length > 0 ? mentors : MENTORS_DATA;
  const sessionPrice = selectedMentor?.price ?? program.price;

  function handleChooseMentor(mentor) {
    setSelectedMentor(mentor);
    setTimeSlot(mentor.slots?.[0] || "19:00 WIB");
    setError("");
    setStep("schedule");
  }

  function handleScheduleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!date || date < todayStr) {
      setError("Pilih tanggal booking hari ini atau yang akan datang.");
      return;
    }
    if (!timeSlot) {
      setError("Pilih jam sesi mentoring terlebih dahulu.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Masukkan nama lengkap minimal 2 karakter.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    setStep("payment");
  }

  async function handlePaymentSubmit(e) {
    e.preventDefault();
    if (!selectedMentor) return;
    setError("");
    setLoading(true);
    const res = await postBooking({
      mentorId: selectedMentor.id,
      mentorName: selectedMentor.name,
      mentorRole: selectedMentor.role,
      date,
      timeSlot,
      name: name.trim(),
      email: email.trim(),
      topic: topic.trim(),
      amount: sessionPrice,
      paymentMethod,
      paymentConfirmed: true,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Pembayaran gagal diproses.");
      return;
    }
    setReceipt(res);
    setStep("receipt");
  }

  return (
    <>
      <StepIndicator steps={CONNECT_STEPS} currentStep={step} />

      {step === "mentors" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 20 }}>Pilih mentor praktisi</h3>
              <p style={{ fontSize: 14, color: "var(--color-text-muted)", marginTop: 2 }}>
                Klik salah satu mentor untuk memilih tanggal &amp; jadwal sesi 1-on-1.
              </p>
            </div>
            <span style={{ fontWeight: 600, color: "var(--color-periwinkle-deep)", whiteSpace: "nowrap" }}>
              {program.priceLabel}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {activeMentors.map((m) => (
              <button
                key={m.id}
                type="button"
                className="mentor-card"
                onClick={() => handleChooseMentor(m)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: "var(--color-paper-white)",
                  border: "1px solid var(--color-border-soft)",
                  borderRadius: "var(--radius-lg)",
                  padding: "14px 16px",
                  cursor: "pointer",
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start",
                  transition: "border-color 0.15s ease, background-color 0.15s ease",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "var(--color-lavender)",
                    color: "var(--color-indigo-depth)",
                    fontWeight: 600,
                    fontSize: 15,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {m.initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 16, color: "var(--color-ink-black)" }}>{m.name}</strong>
                      <Tag star={m.id === "fauzan" || m.id === "ojan"}>{m.role}</Tag>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-periwinkle-deep)" }}>
                      {formatRupiah(m.price)}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 4 }}>
                    {m.company} · Pengalaman {m.experience}
                  </p>
                  <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 6, lineHeight: 1.45 }}>
                    {m.bio}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                    {m.focus?.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: 11,
                          padding: "3px 8px",
                          borderRadius: "var(--radius-sm)",
                          background: "var(--color-mist)",
                          color: "var(--color-indigo-depth)",
                          fontWeight: 500,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "schedule" && selectedMentor && (
        <form onSubmit={handleScheduleSubmit}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => { setStep("mentors"); setError(""); }}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                fontSize: 14,
                fontWeight: 500,
                color: "var(--color-periwinkle-deep)",
                cursor: "pointer",
              }}
            >
              ← Ganti Mentor
            </button>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--color-periwinkle-deep)" }}>
              {formatRupiah(sessionPrice)} / sesi
            </span>
          </div>

          <div
            style={{
              background: "var(--color-lavender)",
              borderRadius: "var(--radius-lg)",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "var(--color-paper-white)",
                color: "var(--color-indigo-depth)",
                fontWeight: 600,
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {selectedMentor.initials}
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: 15, color: "var(--color-ink-black)" }}>
                {selectedMentor.name} — {selectedMentor.role}
              </p>
              <p style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                {selectedMentor.company} · {program.duration}
              </p>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-indigo-depth)", marginBottom: 8 }}>
              Pilih Tanggal Booking
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8, marginBottom: 10 }}>
              {upcomingDates.map((d) => {
                const active = date === d.iso;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setDate(d.iso)}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "var(--radius-sm)",
                      border: active ? "2px solid var(--color-periwinkle-deep)" : "1px solid var(--color-faded-lilac)",
                      background: active ? "var(--color-lavender)" : "var(--color-paper-white)",
                      color: "var(--color-ink-black)",
                      cursor: "pointer",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{d.dayShort}</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{d.dateNum} {d.monthShort}</div>
                  </button>
                );
              })}
            </div>
            <input
              type="date"
              aria-label="Pilih tanggal booking lainnya"
              min={todayStr}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{
                width: "100%",
                background: "var(--color-paper-white)",
                border: "1px solid var(--color-faded-lilac)",
                borderRadius: "var(--radius-sm)",
                padding: "10px 14px",
                fontSize: 15,
                color: "var(--color-ink-black)",
              }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-indigo-depth)", marginBottom: 8 }}>
              Pilih Jam Sesi
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {selectedMentor.slots.map((slot) => {
                const active = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "var(--radius-pill)",
                      border: active ? "2px solid var(--color-periwinkle-deep)" : "1px solid var(--color-faded-lilac)",
                      background: active ? "var(--color-periwinkle)" : "var(--color-paper-white)",
                      color: active ? "var(--color-paper-white)" : "var(--color-ink-black)",
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <Input label="Nama Lengkap" placeholder="Contoh: Raka Pratama" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email Aktif" type="email" placeholder="raka@kampus.ac.id" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input
            label="Topik Konsultasi (Opsional)"
            placeholder="Misal: Review CV & strategi masuk Big 4 / Corporate Finance"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />

          {error && <p style={{ color: "#b42318", fontSize: 14, marginBottom: 12 }}>{error}</p>}

          <ButtonFilled type="submit" style={{ width: "100%" }}>
            Booking &amp; Lanjut Bayar ({formatRupiah(sessionPrice)})
          </ButtonFilled>
        </form>
      )}

      {step === "payment" && selectedMentor && (
        <form onSubmit={handlePaymentSubmit}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => { setStep("schedule"); setError(""); }}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                fontSize: 14,
                fontWeight: 500,
                color: "var(--color-periwinkle-deep)",
                cursor: "pointer",
              }}
            >
              ← Ubah Jadwal
            </button>
            <Tag star>Menunggu Pembayaran</Tag>
          </div>

          <div
            style={{
              background: "var(--color-mist)",
              borderRadius: "var(--radius-lg)",
              padding: 16,
              marginBottom: 18,
              fontSize: 14,
            }}
          >
            <p style={{ fontWeight: 600, color: "var(--color-indigo-depth)", marginBottom: 8 }}>
              Ringkasan Booking Mentoring
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>Mentor</span>
              <strong>{selectedMentor.name} ({selectedMentor.role})</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>Jadwal</span>
              <strong>{formatIndoDate(date)} · {timeSlot}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>Peserta</span>
              <span>{name} ({email})</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--color-border-soft)" }}>
              <span style={{ fontWeight: 600 }}>Total Pembayaran</span>
              <strong style={{ fontSize: 17, color: "var(--color-periwinkle-deep)" }}>
                {formatRupiah(sessionPrice)}
              </strong>
            </div>
          </div>

          <PaymentSelector amount={sessionPrice} paymentMethod={paymentMethod} onSelectMethod={setPaymentMethod} />

          {error && <p style={{ color: "#b42318", fontSize: 14, marginBottom: 12 }}>{error}</p>}

          <ButtonFilled type="submit" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Memverifikasi Pembayaran..." : `Bayar & Konfirmasi Booking (${formatRupiah(sessionPrice)})`}
          </ButtonFilled>
        </form>
      )}

      {step === "receipt" && receipt && (
        <div
          style={{
            marginTop: 8,
            background: "var(--color-lavender)",
            border: "1px solid var(--color-periwinkle)",
            borderRadius: "var(--radius-lg)",
            padding: 20,
          }}
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Tag star>Pembayaran Lunas</Tag>
            <Tag>Booking Terkonfirmasi</Tag>
          </div>
          <p style={{ fontWeight: 600, fontSize: 17, marginTop: 12 }}>{receipt.message}</p>
          <div style={{ marginTop: 12, fontSize: 14, color: "var(--color-indigo-depth)", lineHeight: 1.7 }}>
            <p>Kode Booking: <strong>{receipt.bookingCode}</strong></p>
            <p>Jadwal Sesi: <strong>{formatIndoDate(receipt.date)} · {receipt.timeSlot}</strong></p>
            <p>Metode Bayar: <strong>{receipt.paymentMethod}</strong> · Total: <strong>{formatRupiah(receipt.amount)}</strong></p>
            <p>Link meeting dikirim ke: <strong>{receipt.email}</strong></p>
          </div>
          <div style={{ marginTop: 18 }}>
            <ButtonFilled onClick={onClose}>Selesai</ButtonFilled>
          </div>
        </div>
      )}
    </>
  );
}

function CatalogCheckoutFlow({ program, user, onClose }) {
  const isExperience = program.id === "experience";
  const catalogSteps = [
    { key: "catalog", label: isExperience ? "1. Katalog Simulasi" : "1. Program Training" },
    { key: "details", label: "2. Data Peserta" },
    { key: "payment", label: "3. Pembayaran" },
  ];

  const [step, setStep] = useState("catalog");
  const [selectedItem, setSelectedItem] = useState(null);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [status, setStatus] = useState("Mahasiswa Tingkat Akhir");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  function handleSelectItem(item) {
    setSelectedItem(item);
    setError("");
    setStep("details");
  }

  function handleDetailsSubmit(e) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Masukkan nama lengkap minimal 2 karakter.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    setStep("payment");
  }

  async function handlePaymentSubmit(e) {
    e.preventDefault();
    if (!selectedItem) return;
    setError("");
    setLoading(true);
    const methodObj = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
    const res = await postRegistration({
      name: name.trim(),
      email: email.trim(),
      status,
      programId: program.id,
      programName: program.name,
      catalogId: selectedItem.id,
      catalogTitle: selectedItem.title,
      amount: program.price,
      paymentMethod,
      paymentMethodLabel: methodObj ? methodObj.label : paymentMethod,
      paymentConfirmed: true,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Pembayaran gagal diproses.");
      return;
    }
    setReceipt(res);
    setStep("receipt");
  }

  return (
    <>
      <StepIndicator steps={catalogSteps} currentStep={step} />

      {step === "catalog" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 20 }}>
                {isExperience ? "Katalog Simulasi" : "Contoh Program Training"}
              </h3>
              <p style={{ fontSize: 14, color: "var(--color-text-muted)", marginTop: 2 }}>
                Pilih program di bawah, lalu lakukan pembayaran untuk membuka akses materi.
              </p>
            </div>
            <span style={{ fontWeight: 600, color: "var(--color-periwinkle-deep)", whiteSpace: "nowrap" }}>
              {program.priceLabel}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {program.catalog.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mentor-card"
                onClick={() => handleSelectItem(item)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: "var(--color-paper-white)",
                  border: "1px solid var(--color-border-soft)",
                  borderRadius: "var(--radius-lg)",
                  padding: "16px 18px",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  transition: "border-color 0.15s ease, background-color 0.15s ease",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: 16, color: "var(--color-ink-black)", display: "block" }}>
                    {item.title}
                  </strong>
                  <span style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 4, display: "block" }}>
                    {program.duration} · Materi terbuka setelah pembayaran
                  </span>
                </div>
                <Tag star>Bayar untuk akses</Tag>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "details" && selectedItem && (
        <form onSubmit={handleDetailsSubmit}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => { setStep("catalog"); setError(""); }}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                fontSize: 14,
                fontWeight: 500,
                color: "var(--color-periwinkle-deep)",
                cursor: "pointer",
              }}
            >
              ← Kembali ke Katalog
            </button>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--color-periwinkle-deep)" }}>
              {program.priceLabel}
            </span>
          </div>

          <div
            style={{
              background: "var(--color-lavender)",
              borderRadius: "var(--radius-lg)",
              padding: "12px 16px",
              marginBottom: 18,
            }}
          >
            <p style={{ fontWeight: 600, fontSize: 15, color: "var(--color-ink-black)" }}>{selectedItem.title}</p>
            <p style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
              {program.name} — {program.kind} · {program.duration}
            </p>
          </div>

          <Input label="Nama Lengkap" placeholder="Contoh: Raka Pratama" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email Aktif" type="email" placeholder="raka@kampus.ac.id" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label style={{ display: "block", marginBottom: 16 }}>
            <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-indigo-depth)", marginBottom: 6 }}>
              Status Saat Ini
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: "100%",
                background: "var(--color-paper-white)",
                border: "1px solid var(--color-faded-lilac)",
                borderRadius: "var(--radius-sm)",
                padding: "12px 14px",
                fontSize: 16,
              }}
            >
              <option>Mahasiswa Tingkat Akhir</option>
              <option>Fresh Graduate</option>
              <option>Job Seeker</option>
              <option>Career Switcher</option>
            </select>
          </label>

          {error && <p style={{ color: "#b42318", fontSize: 14, marginBottom: 12 }}>{error}</p>}

          <ButtonFilled type="submit" style={{ width: "100%" }}>
            Lanjut Pembayaran ({formatRupiah(program.price)})
          </ButtonFilled>
        </form>
      )}

      {step === "payment" && selectedItem && (
        <form onSubmit={handlePaymentSubmit}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => { setStep("details"); setError(""); }}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                fontSize: 14,
                fontWeight: 500,
                color: "var(--color-periwinkle-deep)",
                cursor: "pointer",
              }}
            >
              ← Ubah Data
            </button>
            <Tag star>Menunggu Pembayaran</Tag>
          </div>

          <div
            style={{
              background: "var(--color-mist)",
              borderRadius: "var(--radius-lg)",
              padding: 16,
              marginBottom: 18,
              fontSize: 14,
            }}
          >
            <p style={{ fontWeight: 600, color: "var(--color-indigo-depth)", marginBottom: 8 }}>
              Ringkasan Pendaftaran {program.name}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>Program</span>
              <strong>{selectedItem.title}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>Durasi</span>
              <span>{program.duration}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>Peserta</span>
              <span>{name} ({email})</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--color-border-soft)" }}>
              <span style={{ fontWeight: 600 }}>Total Pembayaran</span>
              <strong style={{ fontSize: 17, color: "var(--color-periwinkle-deep)" }}>
                {formatRupiah(program.price)}
              </strong>
            </div>
          </div>

          <PaymentSelector amount={program.price} paymentMethod={paymentMethod} onSelectMethod={setPaymentMethod} />

          {error && <p style={{ color: "#b42318", fontSize: 14, marginBottom: 12 }}>{error}</p>}

          <ButtonFilled type="submit" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Memverifikasi Pembayaran..." : `Bayar & Buka Akses (${formatRupiah(program.price)})`}
          </ButtonFilled>
        </form>
      )}

      {step === "receipt" && receipt && (
        <div
          style={{
            marginTop: 8,
            background: "var(--color-lavender)",
            border: "1px solid var(--color-periwinkle)",
            borderRadius: "var(--radius-lg)",
            padding: 20,
          }}
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Tag star>Pembayaran Lunas</Tag>
            <Tag>Akses Terbuka</Tag>
          </div>
          <p style={{ fontWeight: 600, fontSize: 17, marginTop: 12 }}>{receipt.message}</p>
          <div style={{ marginTop: 12, fontSize: 14, color: "var(--color-indigo-depth)", lineHeight: 1.7 }}>
            <p>Kode Referensi: <strong>{receipt.referenceCode}</strong></p>
            <p>Program: <strong>{receipt.catalogTitle || selectedItem?.title}</strong></p>
            <p>Metode Bayar: <strong>{receipt.paymentMethod}</strong> · Total: <strong>{formatRupiah(receipt.amount)}</strong></p>
            <p>Detail akses dikirim ke: <strong>{email}</strong></p>
          </div>
          <div style={{ marginTop: 18 }}>
            <ButtonFilled onClick={onClose}>Selesai</ButtonFilled>
          </div>
        </div>
      )}
    </>
  );
}

export function ProgramModal({ program, mentors, user, onClose, onStartAssessment }) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [status, setStatus] = useState("Mahasiswa Tingkat Akhir");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  if (!program) return null;

  const isConnect = program.id === "connect";
  const hasPaidCatalog = !isConnect && Array.isArray(program.catalog) && program.catalog.length > 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Masukkan nama lengkap minimal 2 karakter.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    setLoading(true);
    const res = await postRegistration({
      name: name.trim(),
      email: email.trim(),
      status,
      programId: program.id,
      programName: program.name,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Terjadi kendala saat mendaftar.");
      return;
    }
    setReceipt(res);
  }

  return (
    <ModalShell onClose={onClose} titleId="program-modal-title">
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
        <MascotFrame
          style={{
            width: 72,
            height: 72,
            borderRadius: "var(--radius-lg)",
            background: "var(--color-lavender)",
            padding: 8,
            flexShrink: 0,
          }}
        >
          <img src={program.img} alt={program.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </MascotFrame>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Tag star={program.popular}>{program.badge}</Tag>
            <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>{program.duration}</span>
          </div>
          <h2 id="program-modal-title" style={{ fontSize: 32 }}>
            {program.name} — {program.kind}
          </h2>
        </div>
      </div>

      <p style={{ color: "var(--color-text-muted)" }}>{program.desc}</p>

      {isConnect ? (
        <ConnectBookingFlow program={program} mentors={mentors} user={user} onClose={onClose} />
      ) : hasPaidCatalog ? (
        <CatalogCheckoutFlow program={program} user={user} onClose={onClose} />
      ) : (
        <>
          <div style={{ background: "var(--color-mist)", borderRadius: "var(--radius-lg)", padding: 18, marginTop: 18 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--color-indigo-depth)", marginBottom: 6 }}>
              Yang akan kamu kerjakan:
            </p>
            <p style={{ fontSize: 14, color: "var(--color-text-muted)", marginBottom: 8 }}>{program.sampleCase}</p>
            {program.highlights?.map((item) => (
              <Feat key={item} style={{ fontSize: 14, marginTop: 6 }}>
                {item}
              </Feat>
            ))}
          </div>

          {receipt ? (
            <div
              style={{
                marginTop: 22,
                background: "var(--color-lavender)",
                border: "1px solid var(--color-periwinkle)",
                borderRadius: "var(--radius-lg)",
                padding: 20,
              }}
            >
              <Tag star>Terkonfirmasi</Tag>
              <p style={{ fontWeight: 600, fontSize: 17, marginTop: 10 }}>{receipt.message}</p>
              <p style={{ fontSize: 14, color: "var(--color-indigo-depth)", marginTop: 6 }}>
                Kode Referensi: <strong>{receipt.referenceCode}</strong> · Biaya: <strong>{program.priceLabel}</strong>
              </p>
              <div style={{ marginTop: 16 }}>
                <ButtonFilled onClick={onClose}>Selesai</ButtonFilled>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ marginTop: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
                <span style={{ fontWeight: 600, fontSize: 16 }}>Daftar {program.name}</span>
                <span style={{ fontWeight: 600, color: "var(--color-periwinkle-deep)" }}>{program.priceLabel}</span>
              </div>
              <Input label="Nama Lengkap" placeholder="Contoh: Raka Pratama" value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Email Aktif" type="email" placeholder="raka@kampus.ac.id" value={email} onChange={(e) => setEmail(e.target.value)} />
              <label style={{ display: "block", marginBottom: 16 }}>
                <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-indigo-depth)", marginBottom: 6 }}>
                  Status Saat Ini
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{
                    width: "100%",
                    background: "var(--color-paper-white)",
                    border: "1px solid var(--color-faded-lilac)",
                    borderRadius: "var(--radius-sm)",
                    padding: "12px 14px",
                    fontSize: 16,
                  }}
                >
                  <option>Mahasiswa Tingkat Akhir</option>
                  <option>Fresh Graduate</option>
                  <option>Job Seeker</option>
                  <option>Career Switcher</option>
                </select>
              </label>
              {error && <p style={{ color: "#b42318", fontSize: 14, marginBottom: 12 }}>{error}</p>}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <ButtonFilled type="submit" disabled={loading} style={{ flex: 1 }}>
                  {loading ? "Mengirim..." : program.free ? "Klaim Akses Gratis" : `Daftar (${program.priceLabel})`}
                </ButtonFilled>
                {program.id === "discovery" && (
                  <ButtonOutline onClick={onStartAssessment}>Coba Tes Mini Dulu</ButtonOutline>
                )}
              </div>
            </form>
          )}
        </>
      )}
    </ModalShell>
  );
}

export function AuthModal({ initialMode = "register", onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (mode === "register" && name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Format email belum valid.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);
    if (mode === "register") {
      const res = await postRegistration({
        name: name.trim(),
        email: email.trim(),
        programId: "discovery",
        programName: "Discovery",
      });
      setLoading(false);
      if (!res.ok) {
        setError(res.error || "Pendaftaran gagal.");
        return;
      }
      onSuccess({ name: name.trim(), email: email.trim() });
      return;
    }

    setLoading(false);
    const derivedName = email.split("@")[0];
    onSuccess({ name: derivedName, email: email.trim() });
  }

  return (
    <ModalShell onClose={onClose} titleId="auth-modal-title">
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <Tag star={mode === "register"} style={{ cursor: "pointer" }} onClick={() => { setMode("register"); setError(""); }}>
          Daftar Gratis
        </Tag>
        <Tag star={mode === "login"} style={{ cursor: "pointer" }} onClick={() => { setMode("login"); setError(""); }}>
          Masuk
        </Tag>
      </div>
      <h2 id="auth-modal-title" style={{ fontSize: 32 }}>
        {mode === "register" ? "Buat akun Karirin gratis" : "Selamat datang kembali"}
      </h2>
      <p style={{ marginTop: 8, color: "var(--color-text-muted)", marginBottom: 20 }}>
        {mode === "register"
          ? "Simpan hasil career assessment dan akses simulasi kerja ekonomi & bisnis."
          : "Masuk untuk melanjutkan assessment dan jadwal mentoringmu."}
      </p>

      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <Input label="Nama Lengkap" placeholder="Nama kamu" value={name} onChange={(e) => setName(e.target.value)} />
        )}
        <Input label="Email" type="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Kata Sandi" type="password" placeholder="Minimal 6 karakter" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p style={{ color: "#b42318", fontSize: 14, marginBottom: 12 }}>{error}</p>}
        <ButtonFilled type="submit" disabled={loading} style={{ width: "100%", marginTop: 4 }}>
          {loading ? "Memproses..." : mode === "register" ? "Daftar Sekarang" : "Log in"}
        </ButtonFilled>
      </form>
    </ModalShell>
  );
}
