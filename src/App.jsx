import { useEffect, useState } from "react";
import {
  Eyebrow, ButtonFilled, ButtonOutline, ButtonNav,
  CardMist, CardPaper, MascotFrame, PhotoFrame, Tag, Feat,
} from "./components/primitives";
import { AssessmentModal, AuthModal, ProgramModal } from "./components/PresentationModals";
import { FAQS_DATA, MENTORS_DATA, PROGRAMS_DATA } from "./shared/karirinData";

const A = "/assets";

// Mascot mapping sesuai pose masing-masing file:
// sibunga2 = topi explorer + kaca pembesar (Discovery)
// sibunga4 = kedip pegang laptop/buku (Experience / Simulasi)
// sibunga3 = jas ungu + koper + CV (Connect / Mentoring Praktisi)
// sibunga  = peluk bintang kuning (Grow / Sertifikasi & Reach the Goal)
const PRESENTATION = {
  discovery: { free: true, img: `${A}/sibunga2.png`, imgAlt: "Sibunga eksplorer dengan kaca pembesar" },
  experience: { free: false, img: `${A}/sibunga4.png`, imgAlt: "Sibunga mengerjakan simulasi di laptop" },
  connect: { free: false, img: `${A}/sibunga3.png`, imgAlt: "Sibunga praktisi profesional dengan CV" },
  grow: { free: false, img: `${A}/sibunga.png`, imgAlt: "Sibunga merayakan pencapaian bintang" },
};

const formatPrice = (p) =>
  p.price === 0 ? "GRATIS" : `Rp${p.price.toLocaleString("id-ID")}/${p.unit}`;

const enrichProgram = (p) => ({
  ...p,
  ...(PRESENTATION[p.id] || PRESENTATION.discovery),
  priceLabel: formatPrice(p),
});

const FALLBACK_PROGRAMS = PROGRAMS_DATA.map(enrichProgram);

async function loadJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.json();
}

function useKaririnData() {
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);
  const [faqs, setFaqs] = useState(FAQS_DATA);
  const [mentors, setMentors] = useState(MENTORS_DATA);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [apiPrograms, apiFaqs, apiMentors] = await Promise.all([
          loadJson("/api/programs"),
          loadJson("/api/faqs"),
          loadJson("/api/mentors").catch(() => null),
        ]);
        if (cancelled) return;
        if (Array.isArray(apiPrograms) && apiPrograms.length > 0) {
          setPrograms(
            apiPrograms
              .filter((p) => PRESENTATION[p.id])
              .map(enrichProgram)
          );
        }
        if (Array.isArray(apiFaqs) && apiFaqs.length > 0) {
          setFaqs(apiFaqs.map(({ q, a }) => ({ q, a })));
        }
        if (Array.isArray(apiMentors) && apiMentors.length > 0) {
          setMentors(apiMentors);
        }
      } catch {
        /* keep fallback — aman saat demo offline / static preview */
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return { programs, faqs, mentors };
}

const PROBLEMS = [
  ["01", "Career Confusion", "Bingung memilih jalur: akuntan, auditor, konsultan pajak, perbankan, atau manajemen?"],
  ["02", "Zero Experience", "Sulit merasakan kerja nyata seperti audit piutang atau pelaporan pajak sebelum melamar."],
  ["03", "Wrong Decisions", "Mengambil sertifikasi mahal (CPA, Brevet, CFA) tanpa mengenal kecocokan diri dan tuntutan profesinya."],
  ["04", "Theory-Heavy", "Materi kuliah masih teoritis, belum menjembatani kebutuhan praktis di KAP, perusahaan, dan bank."],
];

const STEPS = [
  ["01", "Daftar & profil", "Buat akun gratis dalam 1 menit dan lengkapi latar belakang minat kariermu."],
  ["02", "Assessment", "Jawab pertanyaan minat, ketelitian kerja, serta preferensi gaya belajar."],
  ["03", "Rekomendasi", "Sistem mencocokkan profilmu dengan jalur profesi ekonomi & bisnis paling relevan."],
  ["04", "Aksi nyata", "Uji peran lewat simulasi kerja, konsultasi mentor praktisi, lalu ikuti training."],
];

function Nav({ user, onOpenAuth, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid var(--color-mist)",
      }}
    >
      <nav style={{ height: 80, display: "flex", alignItems: "center" }}>
        <div className="container" style={{ display: "flex", alignItems: "center", width: "100%", gap: 32 }}>
          <a
            href="#"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: "'Playfair Display', serif",
              fontSize: 24,
              color: "var(--color-ink-black)",
              textDecoration: "none",
              flexShrink: 0,
            }}
          >
            <img src={`${A}/logokaririn.png`} alt="Logo Karirin" style={{ width: 38, height: 38, objectFit: "contain" }} />
            Karirin
          </a>

          <div className="nav-links" style={{ gap: 24, fontWeight: 500 }}>
            <ButtonNav as="a" href="#programs">Program</ButtonNav>
            <ButtonNav as="a" href="#cara-kerja">Cara Kerja</ButtonNav>
            <ButtonNav as="a" href="#harga">Harga</ButtonNav>
            <ButtonNav as="a" href="#faq">FAQ</ButtonNav>
          </div>

          <div className="nav-actions">
            {user ? (
              <>
                <span style={{ fontSize: 14, fontWeight: 500, color: "var(--color-indigo-depth)" }}>
                  Halo, {user.name}
                </span>
                <ButtonOutline onClick={onLogout} style={{ padding: "10px 18px", fontSize: 14 }}>
                  Keluar
                </ButtonOutline>
              </>
            ) : (
              <>
                <ButtonOutline onClick={() => onOpenAuth("login")}>Log in</ButtonOutline>
                <ButtonFilled onClick={() => onOpenAuth("register")}>Daftar Sekarang</ButtonFilled>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-toggle"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? "Tutup" : "Menu"}
          </button>
        </div>
      </nav>

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <a href="#programs" onClick={() => setMenuOpen(false)} style={{ color: "var(--color-ink-black)", textDecoration: "none", fontWeight: 500 }}>Program</a>
          <a href="#cara-kerja" onClick={() => setMenuOpen(false)} style={{ color: "var(--color-ink-black)", textDecoration: "none", fontWeight: 500 }}>Cara Kerja</a>
          <a href="#harga" onClick={() => setMenuOpen(false)} style={{ color: "var(--color-ink-black)", textDecoration: "none", fontWeight: 500 }}>Harga</a>
          <a href="#faq" onClick={() => setMenuOpen(false)} style={{ color: "var(--color-ink-black)", textDecoration: "none", fontWeight: 500 }}>FAQ</a>
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <ButtonOutline onClick={() => { setMenuOpen(false); onOpenAuth("login"); }} style={{ flex: 1 }}>Log in</ButtonOutline>
            <ButtonFilled onClick={() => { setMenuOpen(false); onOpenAuth("register"); }} style={{ flex: 1 }}>Daftar</ButtonFilled>
          </div>
        </div>
      </div>
    </header>
  );
}

function Hero({ onStartAssessment }) {
  return (
    <section className="hero-section" style={{ background: "var(--color-lavender)", padding: "80px 0 88px" }}>
      <div className="container hero-grid">
        <div>
          <Eyebrow>Career Platform Ekonomi & Bisnis</Eyebrow>
          <h1>Try the Role,<br />Reach the Goal.</h1>
          <p style={{ fontSize: "var(--text-subheading)", letterSpacing: "-0.2px", maxWidth: 540, marginTop: 18, color: "#1f1f29" }}>
            Karirin membantu mahasiswa &amp; lulusan ekonomi-bisnis menemukan karier yang tepat — akuntan, auditor,
            konsultan pajak, hingga financial analyst — lewat assessment, simulasi kerja, dan mentoring praktisi.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 32 }}>
            <ButtonFilled onClick={onStartAssessment}>Mulai Assessment Gratis</ButtonFilled>
            <ButtonOutline as="a" href="#programs">Lihat Program</ButtonOutline>
          </div>
          <div className="hero-badges" style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 28, fontSize: 14, fontWeight: 500, color: "var(--color-indigo-depth)" }}>
            <span>✦ Assessment gratis</span>
            <span>✦ Mentor praktisi aktif</span>
            <span>✦ Sertifikat digital</span>
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <PhotoFrame
            src={`${A}/hero-editorial.jpg`}
            alt="Mahasiswa dan profesional muda ekonomi bisnis berdiskusi melihat grafik karier di laptop"
          />
          <div
            className="hero-chip"
            style={{
              marginTop: 16,
              background: "var(--color-paper-white)",
              borderRadius: "var(--radius-lg)",
              padding: "14px 18px",
              border: "1px solid var(--color-border-soft)",
              boxShadow: "var(--shadow-mockup)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <img
              src={`${A}/sibunga2.png`}
              alt="Maskot Sibunga"
              style={{ width: 48, height: 48, objectFit: "contain", flexShrink: 0 }}
            />
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--color-indigo-depth)" }}>
                Discovery Assessment · 10 Menit
              </p>
              <p style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                Kenali kecocokanmu di Audit, Pajak, Finance, atau Akuntansi.
              </p>
            </div>
            <Tag star style={{ marginLeft: "auto", flexShrink: 0 }}>Gratis</Tag>
          </div>
        </div>
      </div>
    </section>
  );
}

function Programs({ programs, onSelectProgram }) {
  return (
    <section className="section" style={{ background: "var(--color-mist)" }} id="programs">
      <div className="container">
        <Eyebrow>Solusi Karirin</Eyebrow>
        <h2>Empat layanan, satu alur pertumbuhan</h2>
        <div className="grid-4" style={{ gap: 20, marginTop: 40 }}>
          {programs.map((p) => (
            <CardPaper
              key={p.id}
              className="card-hover"
              style={{ padding: 0, overflow: "hidden" }}
            >
              <div
                className="program-media"
                style={{
                  position: "relative",
                  background: "var(--color-lavender)",
                  height: 216,
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Tag className="program-tag" star={p.popular} style={{ position: "absolute", top: 14, left: 14 }}>
                  {p.badge}
                </Tag>
                <img
                  src={p.img}
                  alt={p.imgAlt || p.name}
                  style={{ maxHeight: 168, maxWidth: "100%", width: "auto", objectFit: "contain", display: "block" }}
                />
              </div>

              <div className="program-body" style={{ padding: "24px", display: "flex", flexDirection: "column", flex: 1 }}>
                <h3>{p.name}</h3>
                <p className="card-meta" style={{ fontSize: 14, fontWeight: 500, color: "var(--color-periwinkle-deep)", marginTop: 4 }}>
                  {p.kind} · {p.duration}
                </p>
                <p className="card-desc" style={{ marginTop: 12, fontSize: 15, color: "var(--color-text-muted)", flexGrow: 1 }}>
                  {p.desc}
                </p>

                <div className="program-footer" style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--color-mist)" }}>
                  <p
                    className="card-price"
                    style={{
                      fontWeight: 600,
                      fontSize: 16,
                      marginBottom: 14,
                      color: p.free ? "var(--color-periwinkle-deep)" : "var(--color-ink-black)",
                    }}
                  >
                    {p.priceLabel}
                  </p>
                  {p.free ? (
                    <ButtonFilled style={{ width: "100%" }} onClick={() => onSelectProgram(p)}>
                      Coba Gratis
                    </ButtonFilled>
                  ) : (
                    <ButtonOutline style={{ width: "100%" }} onClick={() => onSelectProgram(p)}>
                      Pelajari
                    </ButtonOutline>
                  )}
                </div>
              </div>
            </CardPaper>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing({ programs, onSelectProgram }) {
  return (
    <section className="section" id="harga">
      <div className="container">
        <Eyebrow>Harga Transparan</Eyebrow>
        <h2>Mulai gratis, tumbuh sesuai kebutuhan</h2>
        <div className="grid-4" style={{ gap: 20, marginTop: 40 }}>
          {programs.map((p) => (
            <CardPaper
              key={p.id}
              className="card-hover compact-card"
              style={{
                border: p.popular ? "2px solid var(--color-periwinkle)" : "1px solid var(--color-border-soft)",
                padding: 24,
              }}
            >
              <div className="pricing-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <h3>{p.name}</h3>
                {p.popular ? <Tag star>Paling populer</Tag> : <Tag>{p.badge}</Tag>}
              </div>
              <p className="card-meta" style={{ fontSize: 13, fontWeight: 500, color: "var(--color-periwinkle-deep)", marginTop: 4 }}>
                {p.kind} · {p.duration}
              </p>
              <p
                className="pricing-amount"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 32,
                  lineHeight: 1.2,
                  marginTop: 12,
                  color: p.free ? "var(--color-periwinkle-deep)" : "var(--color-ink-black)",
                }}
              >
                {p.free ? "GRATIS" : `Rp${p.price.toLocaleString("id-ID")}`}
                {!p.free && (
                  <span className="pricing-unit" style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: "var(--color-text-muted)" }}>
                    {" "}/ {p.unit}
                  </span>
                )}
              </p>

              <p className="card-desc" style={{ marginTop: 10, fontSize: 14, color: "var(--color-text-muted)" }}>{p.desc}</p>

              <div className="pricing-highlights" style={{ marginTop: 14, marginBottom: 20, flexGrow: 1 }}>
                {p.highlights?.map((item) => (
                  <Feat key={item} style={{ fontSize: 14, marginTop: 8 }}>
                    {item}
                  </Feat>
                ))}
              </div>

              <div style={{ marginTop: "auto" }}>
                {p.free ? (
                  <ButtonFilled style={{ width: "100%" }} onClick={() => onSelectProgram(p)}>
                    Mulai Gratis
                  </ButtonFilled>
                ) : (
                  <ButtonOutline style={{ width: "100%" }} onClick={() => onSelectProgram(p)}>
                    Pilih {p.name}
                  </ButtonOutline>
                )}
              </div>
            </CardPaper>
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps() {
  return (
    <section className="section on-dark" style={{ background: "var(--color-indigo-depth)" }} id="cara-kerja">
      <div className="container">
        <Eyebrow>Cara Kerja</Eyebrow>
        <h2>Empat langkah menuju karier yang tepat</h2>
        <div className="grid-4" style={{ gap: 20, marginTop: 40 }}>
          {STEPS.map(([num, title, desc]) => (
            <div
              key={num}
              className="compact-card"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: "var(--radius-lg)",
                padding: 28,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  alignSelf: "flex-start",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--color-ink-black)",
                  background: "var(--color-star)",
                  borderRadius: "var(--radius-sm)",
                  padding: "3px 10px",
                }}
              >
                Langkah {num}
              </span>
              <h3 style={{ margin: "12px 0 6px" }}>{title}</h3>
              <p className="card-desc" style={{ color: "rgba(255,255,255,0.85)", fontSize: 15 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq({ faqs }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section" style={{ background: "var(--color-mist)" }} id="faq">
      <div className="container">
        <Eyebrow>FAQ</Eyebrow>
        <h2>Pertanyaan yang sering diajukan</h2>
        <div style={{ maxWidth: 760, marginTop: 28 }}>
          {faqs.map(({ q, a }, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={q}
                style={{
                  borderBottom: "1px solid var(--color-faded-lilac)",
                  padding: "18px 0",
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                    textAlign: "left",
                    fontSize: 17,
                    fontWeight: 600,
                    color: "var(--color-ink-black)",
                    cursor: "pointer",
                  }}
                >
                  <span>{q}</span>
                  <span style={{ fontSize: 22, fontWeight: 400, color: "var(--color-periwinkle-deep)", flexShrink: 0 }}>
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <p style={{ marginTop: 12, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                    {a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ onStartAssessment }) {
  return (
    <section className="section on-dark" style={{ background: "var(--color-indigo-depth)", textAlign: "center" }}>
      <div className="container">
        <MascotFrame style={{ width: 156, margin: "0 auto 20px" }}>
          <img
            src={`${A}/sibunga.png`}
            alt="Sibunga peluk bintang"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </MascotFrame>
        <Eyebrow>Try the Role, Reach the Goal</Eyebrow>
        <h2>Siap menemukan karier yang benar-benar cocok?</h2>
        <p style={{ margin: "16px auto 0", maxWidth: 560, color: "rgba(255,255,255,0.84)" }}>
          Mulai dengan career assessment gratis hari ini. Tidak perlu kartu kredit, hasil langsung keluar.
        </p>
        <div style={{ marginTop: 32 }}>
          <ButtonFilled onClick={onStartAssessment}>Mulai Assessment Gratis</ButtonFilled>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const { programs: PROGRAMS, faqs: FAQS, mentors: MENTORS } = useKaririnData();
  const [showAssessment, setShowAssessment] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [authMode, setAuthMode] = useState(null);
  const [user, setUser] = useState(null);

  function openProgramById(id) {
    const found = PROGRAMS.find((p) => p.id === id) || PROGRAMS[0];
    setShowAssessment(false);
    setSelectedProgram(found);
  }

  return (
    <>
      <Nav user={user} onOpenAuth={(mode) => setAuthMode(mode)} onLogout={() => setUser(null)} />

      <main>
        <Hero onStartAssessment={() => setShowAssessment(true)} />

        {/* Masalah */}
        <section className="section">
          <div className="container">
            <Eyebrow>Masalahnya</Eyebrow>
            <h2>Tantangan karier lulusan ekonomi &amp; bisnis</h2>
            <div className="grid-4" style={{ gap: 20, marginTop: 40 }}>
              {PROBLEMS.map(([num, title, desc]) => (
                <CardMist key={num} className="compact-card" style={{ padding: 28 }}>
                  <span
                    style={{
                      display: "inline-block",
                      alignSelf: "flex-start",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--color-periwinkle-deep)",
                      background: "var(--color-lavender)",
                      borderRadius: "var(--radius-sm)",
                      padding: "3px 10px",
                    }}
                  >
                    {num}
                  </span>
                  <h3 style={{ margin: "12px 0 6px" }}>{title}</h3>
                  <p className="card-desc" style={{ color: "var(--color-text-muted)", fontSize: 15 }}>{desc}</p>
                </CardMist>
              ))}
            </div>
          </div>
        </section>

        <Programs programs={PROGRAMS} onSelectProgram={(p) => setSelectedProgram(p)} />

        {/* Keunggulan */}
        <section className="section">
          <div className="container grid-2" style={{ gap: 56, alignItems: "center" }}>
            <PhotoFrame
              src={`${A}/mentoring-editorial.jpg`}
              alt="Sesi mentoring 1-on-1 bersama praktisi keuangan dan audit"
            />
            <div>
              <Eyebrow>Keunggulan Karirin</Eyebrow>
              <h2>Lebih dari sekadar platform karier</h2>
              <p style={{ marginTop: 12, color: "var(--color-text-muted)" }}>
                Dirancang khusus untuk realita rekrutmen ekonomi &amp; bisnis — dari tes kecocokan hingga pengalaman kerja nyata.
              </p>
              <div style={{ marginTop: 16 }}>
                <Feat>Fokus karier ekonomi &amp; bisnis — bukan portal lowongan generik</Feat>
                <Feat>Rekomendasi personal langsung dari skor assessment-mu sendiri</Feat>
                <Feat>Coba dulu perannya lewat simulasi studi kasus standar industri</Feat>
                <Feat>Harga ramah mahasiswa — career assessment gratis selamanya</Feat>
              </div>
              <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
                <ButtonFilled onClick={() => setShowAssessment(true)}>Coba Career Assessment</ButtonFilled>
                <ButtonOutline onClick={() => openProgramById("connect")}>Konsultasi Mentor</ButtonOutline>
              </div>
            </div>
          </div>
        </section>

        <Steps />
        <Pricing programs={PROGRAMS} onSelectProgram={(p) => setSelectedProgram(p)} />
        <Faq faqs={FAQS} />
        <FinalCta onStartAssessment={() => setShowAssessment(true)} />
      </main>

      <footer style={{ borderTop: "1px solid var(--color-mist)", padding: "48px 0", fontSize: 14 }}>
        <div className="container" style={{ display: "flex", justifyContent: "space-between", gap: 32, flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Playfair Display', serif", fontSize: 20 }}>
              <img src={`${A}/logokaririn.png`} alt="Logo Karirin" style={{ width: 32, height: 32, objectFit: "contain" }} />
              Karirin
            </div>
            <p style={{ marginTop: 10, maxWidth: 280, color: "var(--color-text-muted)" }}>
              Try the Role, Reach the Goal.<br />© 2026 Karirin by PT COSNAT.
            </p>
          </div>
          <div>
            <strong>Program</strong>
            {PROGRAMS.map((p) => (
              <p key={p.id} style={{ marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setSelectedProgram(p)}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    fontSize: 14,
                    color: "var(--color-text-muted)",
                    cursor: "pointer",
                  }}
                >
                  {p.name} — {p.kind}
                </button>
              </p>
            ))}
          </div>
          <div>
            <strong>Perusahaan</strong>
            <p style={{ marginTop: 8 }}><a href="#cara-kerja" style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>Cara Kerja</a></p>
            <p style={{ marginTop: 8 }}><a href="#faq" style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>FAQ</a></p>
            <p style={{ marginTop: 8 }}><a href="mailto:hello@karirin.id" style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>hello@karirin.id</a></p>
          </div>
        </div>
      </footer>

      {showAssessment && (
        <AssessmentModal
          onClose={() => setShowAssessment(false)}
          onOpenProgram={(programId) => openProgramById(programId)}
        />
      )}
      {selectedProgram && (
        <ProgramModal
          key={selectedProgram.id}
          program={selectedProgram}
          mentors={MENTORS}
          user={user}
          onClose={() => setSelectedProgram(null)}
          onStartAssessment={() => {
            setSelectedProgram(null);
            setShowAssessment(true);
          }}
        />
      )}
      {authMode && (
        <AuthModal
          initialMode={authMode}
          onClose={() => setAuthMode(null)}
          onSuccess={(u) => {
            setUser(u);
            setAuthMode(null);
          }}
        />
      )}
    </>
  );
}
