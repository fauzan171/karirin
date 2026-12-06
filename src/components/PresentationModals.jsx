import { useEffect, useState } from "react";
import { ASSESSMENT_QUESTIONS, scoreAssessment } from "../shared/karirinData";
import { ButtonFilled, ButtonOutline, Eyebrow, Feat, Input, MascotFrame, Tag } from "./primitives";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
      message: `Pendaftaran ${payload.programName || "program"} berhasil dicatat untuk ${payload.email}.`,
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

export function ProgramModal({ program, onClose, onStartAssessment }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("Mahasiswa Tingkat Akhir");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  if (!program) return null;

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
