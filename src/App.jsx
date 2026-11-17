import { useEffect, useState } from "react";
import {
  Eyebrow, ButtonFilled, ButtonOutline, ButtonNav,
  CardMist, CardPaper, CardStat, MascotFrame, Tag, Feat, Input,
} from "./components/primitives";

const A = "/assets";
// Presentation-only extras: image, copy, free flag — keyed by API program id.
// Substantive data (name, kind, price, unit) comes from /api/programs.
const PRESENTATION = {
  discovery: { desc: "Tes minat, bakat, gaya kerja — petakan jalur kariermu.", free: true, img: `${A}/sibunga.png` },
  experience: { desc: "Tugas nyata: hitung PPh & PPN, audit piutang, susun anggaran.", img: `${A}/sibunga3.png` },
  connect: { desc: "Konsultasi 1-on-1 dengan auditor, konsultan pajak, praktisi keuangan.", img: `${A}/sibunga2.png` },
  grow: { desc: "Pelatihan intensif akuntansi, brevet, audit — bersertifikat digital.", img: `${A}/sibunga4.png` },
};
// Price number + unit from API → display string. 0 = free.
const formatPrice = (p) =>
  p.price === 0 ? "GRATIS" : `Rp${p.price.toLocaleString("id-ID")}/${p.unit}`;

// Fallback when the API is unreachable — page must still render.
const FALLBACK_PROGRAMS = [
  { id: "discovery", name: "Discovery", kind: "Career Assessment", price: 0, unit: "gratis", ...PRESENTATION.discovery },
  { id: "experience", name: "Experience", kind: "Job Simulation", price: 19900, unit: "sesi", ...PRESENTATION.experience },
  { id: "connect", name: "Connect", kind: "Mentoring", price: 99000, unit: "sesi", ...PRESENTATION.connect },
  { id: "grow", name: "Grow", kind: "Career Training", price: 299000, unit: "program", ...PRESENTATION.grow },
].map((p) => ({ ...p, priceLabel: formatPrice(p) }));
const FALLBACK_FAQS = [
  ["Untuk siapa Karirin?", "Mahasiswa tingkat akhir, fresh graduate, job seeker, dan career switcher di bidang ekonomi & bisnis."],
  ["Apakah hasil assessment bisa jadi acuan pasti?", "Assessment memetakan kecocokan berdasarkan jawabanmu — pakai sebagai panduan arah, dipadukan dengan simulasi dan mentoring."],
  ["Apa saja yang gratis?", "Career assessment dan rekomendasi karier gratis selamanya. Layanan lanjutan bayar per sesi/program."],
  ["Siapa mentornya?", "Praktisi berpengalaman: auditor, konsultan pajak, akuntan, dan financial analyst aktif di industri."],
  ["Apakah sertifikat training diakui?", "Sertifikat digital Karirin mencatat modul dan jam belajarmu — nilai tambah portofolio saat melamar kerja."],
].map(([q, a]) => ({ q, a }));

// Fetch with fallback: any non-ok or network error → keep fallback data.
async function loadJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.json();
}

function useKaririnData() {
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);
  const [faqs, setFaqs] = useState(FALLBACK_FAQS);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [apiPrograms, apiFaqs] = await Promise.all([
          loadJson("/api/programs"),
          loadJson("/api/faqs"),
        ]);
        if (cancelled) return;
        setPrograms(
          apiPrograms
            .filter((p) => PRESENTATION[p.id])
            .map((p) => ({ ...p, ...PRESENTATION[p.id], priceLabel: formatPrice(p) }))
        );
        setFaqs(apiFaqs.map(({ q, a }) => ({ q, a })));
      } catch {
        /* keep fallback — page stays up when the API is down */
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return { programs, faqs };
}

const PROBLEMS = [
  ["01", "Career Confusion", "Bingung memilih: akuntan, auditor, pajak, perbankan, atau manajemen?"],
  ["02", "Zero Experience", "Sulit merasakan kerja nyata seperti audit atau pelaporan pajak sebelum melamar."],
  ["03", "Wrong Decisions", "Memilih sertifikasi (CPA, Brevet, CFA) tanpa mengenal diri dan tuntutan profesinya."],
  ["04", "Theory-Heavy", "Materi kuliah teoritis, belum menjawab kebutuhan praktis KAP, perusahaan, dan bank."],
];
const STEPS = [
  ["01", "Daftar & profil", "Buat akun gratis, ceritakan minat kariermu."],
  ["02", "Assessment", "Jawab kuesioner minat, bakat, gaya kerja."],
  ["03", "Rekomendasi", "Sistem mencocokkanmu dengan profesi bisnis."],
  ["04", "Aksi", "Simulasi, mentoring, lalu training."],
];

function Nav() {
  return (
    <nav style={{ height: 80, display: "flex", alignItems: "center", borderBottom: "1px solid var(--color-mist)" }}>
      <div className="container" style={{ display: "flex", alignItems: "center", width: "100%", gap: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: "'Playfair Display', serif", fontSize: 24 }}>
          <img src={`${A}/logokaririn.png`} alt="Karirin" style={{ width: 40, height: 40, borderRadius: 12 }} />
          Karirin
        </div>
        <div className="nav-links" style={{ gap: 24, fontWeight: 500 }}>
          <ButtonNav as="a" href="#programs">Program</ButtonNav>
          <ButtonNav as="a" href="#cara-kerja">Cara Kerja</ButtonNav>
          <ButtonNav as="a" href="#harga">Harga</ButtonNav>
          <ButtonNav as="a" href="#faq">FAQ</ButtonNav>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 16 }}>
          <ButtonOutline as="a" href="#harga">Log in</ButtonOutline>
          <ButtonFilled as="a" href="#programs">Daftar Sekarang</ButtonFilled>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <div style={{ background: "var(--color-lavender)", padding: "96px 0" }}>
      <div className="container hero-grid" style={{ gap: 64 }}>
        <div>
          <Eyebrow>Career Platform Ekonomi & Bisnis</Eyebrow>
          <h1>Coba dulu perannya,<br />baru jalan kariernya.</h1>
          <p style={{ fontSize: "var(--text-subheading)", letterSpacing: "-0.29px", maxWidth: 560, marginTop: 16 }}>
            Karirin bantu mahasiswa & lulusan ekonomi-bisnis menemukan karier yang tepat — akuntan, auditor,
            konsultan pajak, financial analyst — lewat assessment, simulasi kerja, dan mentoring praktisi.
          </p>
          <div style={{ display: "flex", gap: 16, marginTop: 32 }}>
            <ButtonFilled as="a" href="#programs">Mulai Sekarang</ButtonFilled>
            <ButtonOutline as="a" href="#programs">Lihat Program</ButtonOutline>
          </div>
          <div style={{ display: "flex", gap: 24, marginTop: 32, fontSize: 14, fontWeight: 500 }}>
            <span>✦ Assessment gratis</span><span>✦ Mentor praktisi</span><span>✦ Sertifikat digital</span>
          </div>
        </div>
        <MascotFrame><img src={`${A}/sibunga2.png`} alt="Sibunga — profesional dengan CV" style={{ width: "100%", maxWidth: "100%", height: "auto", display: "block" }} /></MascotFrame>
      </div>
    </div>
  );
}

function Programs({ programs }) {
  return (
    <section className="section" style={{ background: "var(--color-mist)" }} id="programs">
      <div className="container">
        <Eyebrow>Solusi Karirin</Eyebrow>
        <h2>Empat layanan, satu alur pertumbuhan</h2>
        <div className="grid-4" style={{ gap: 16, marginTop: 40 }}>
          {programs.map((p) => (
            <div key={p.name} style={{ background: "var(--color-paper-white)", borderRadius: 12, overflow: "hidden", border: "1px solid var(--color-mist)" }}>
              <MascotFrame style={{ background: "var(--color-lavender)", borderRadius: "var(--radius-lg)", padding: 24 }}>
                <img src={p.img} alt={p.name} style={{ width: "100%", maxWidth: "100%", height: "auto", display: "block" }} />
              </MascotFrame>
              <div style={{ padding: "24px 32px 32px" }}>
                <h3>{p.name}</h3>
                <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-periwinkle-deep)", marginTop: 4 }}>{p.kind}</p>
                <p style={{ marginTop: 12, minHeight: 96 }}>{p.desc}</p>
                <p style={{ fontWeight: 600, marginTop: 16, color: p.free ? "var(--color-periwinkle-deep)" : "inherit" }}>{p.priceLabel}</p>
                <div style={{ marginTop: 16 }}>
                  {p.free ? <ButtonFilled style={{ width: "100%" }}>Coba Gratis</ButtonFilled> : <ButtonOutline style={{ width: "100%" }}>Pelajari</ButtonOutline>}
                </div>
              </div>
            </div>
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
        <div className="grid-4" style={{ gap: 16, marginTop: 40 }}>
          {STEPS.map(([num, title, desc]) => (
            <div key={num} style={{ background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: 32 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: "var(--color-periwinkle)" }}>{num}</p>
              <h3 style={{ margin: "12px 0 8px" }}>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq({ faqs }) {
  return (
    <section className="section" style={{ background: "var(--color-mist)" }} id="faq">
      <div className="container">
        <Eyebrow>FAQ</Eyebrow>
        <h2>Pertanyaan yang sering diajukan</h2>
        <div style={{ maxWidth: 720, marginTop: 24 }}>
          {faqs.map(({ q, a }, i) => (
            <details key={q} open={i === 0} style={{ borderBottom: "1px solid var(--color-faded-lilac)", padding: "16px 0" }}>
              <summary style={{ fontWeight: 500, cursor: "pointer" }}>{q}</summary>
              <p style={{ marginTop: 12 }}>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="section on-dark" style={{ background: "var(--color-indigo-depth)", textAlign: "center" }}>
      <div className="container">
        <MascotFrame style={{ width: 160, margin: "0 auto 24px" }}>
          <img src={`${A}/sibunga4.png`} alt="Sibunga peluk bintang" style={{ width: "100%", maxWidth: "100%", height: "auto", display: "block" }} />
        </MascotFrame>
        <Eyebrow>Try the Role, Reach the Goal</Eyebrow>
        <h2>Siap menemukan karier yang benar-benar cocok?</h2>
        <p style={{ margin: "16px auto 0", maxWidth: 560, color: "#ddd" }}>Mulai dengan career assessment gratis hari ini. Tidak perlu kartu kredit.</p>
        <div style={{ marginTop: 32 }}><ButtonFilled as="a" href="#programs">Mulai Sekarang</ButtonFilled></div>
      </div>
    </section>
  );
}

export default function App() {
  const { programs: PROGRAMS, faqs: FAQS } = useKaririnData();
  return (
    <>
      <Nav />
      <Hero />

      {/* Masalah */}
      <section className="section">
        <div className="container">
          <Eyebrow>Masalahnya</Eyebrow>
          <h2>Tantangan karier lulusan ekonomi & bisnis</h2>
          <div className="grid-4" style={{ gap: 16, marginTop: 40 }}>
            {PROBLEMS.map(([num, title, desc]) => (
              <CardMist key={num}>
                <p style={{ fontSize: 14, fontWeight: 600, color: "var(--color-periwinkle)" }}>{num}</p>
                <h3 style={{ margin: "12px 0 8px" }}>{title}</h3>
                <p>{desc}</p>
              </CardMist>
            ))}
          </div>
        </div>
      </section>

      <Programs programs={PROGRAMS} />

      {/* Keunggulan */}
      <section className="section">
        <div className="container grid-2" style={{ gap: 64, alignItems: "center" }}>
          <MascotFrame><img src={`${A}/sibunga4.png`} alt="Sibunga merayakan" style={{ width: "100%", maxWidth: "100%", height: "auto", display: "block" }} /></MascotFrame>
          <div>
            <Eyebrow>Keunggulan Karirin</Eyebrow>
            <h2>Lebih dari sekadar platform karier</h2>
            <div style={{ marginTop: 12 }}>
              <Feat>Fokus karier ekonomi & bisnis — bukan generik</Feat>
              <Feat>Rekomendasi personal dari skor assessment-mu sendiri</Feat>
              <Feat>Coba dulu perannya lewat simulasi studi kasus nyata</Feat>
              <Feat>Harga ramah mahasiswa — assessment gratis selamanya</Feat>
            </div>
          </div>
        </div>
      </section>

      <Steps />

      {/* Harga */}
      <section className="section" id="harga">
        <div className="container">
          <Eyebrow>Harga</Eyebrow>
          <h2>Mulai gratis, tumbuh sesuai kebutuhan</h2>
          <div className="grid-4" style={{ gap: 16, marginTop: 40 }}>
            <CardPaper style={{ border: "2px solid var(--color-periwinkle)", position: "relative" }}>
              <Tag star style={{ position: "absolute", top: -12, left: 24 }}>Paling populer</Tag>
              <h3>Discovery</h3>
              <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-periwinkle-deep)", marginTop: 4 }}>Career Assessment</p>
              <p style={{ marginTop: 12, minHeight: 96 }}>Tes minat, bakat, gaya kerja — petakan jalur kariermu.</p>
              <p style={{ fontWeight: 600, marginTop: 16, color: "var(--color-periwinkle-deep)" }}>GRATIS</p>
              <div style={{ marginTop: 16 }}><ButtonFilled style={{ width: "100%" }}>Coba Gratis</ButtonFilled></div>
            </CardPaper>
            {PROGRAMS.slice(1).map((p) => (
              <CardPaper key={p.name}>
                <h3>{p.name}</h3>
                <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-periwinkle-deep)", marginTop: 4 }}>{p.kind}</p>
                <p style={{ marginTop: 12, minHeight: 96 }}>{p.desc}</p>
                <p style={{ fontWeight: 600, marginTop: 16 }}>{p.priceLabel}</p>
                <div style={{ marginTop: 16 }}><ButtonOutline style={{ width: "100%" }}>Pelajari</ButtonOutline></div>
              </CardPaper>
            ))}
          </div>
        </div>
      </section>

      <Faq faqs={FAQS} />
      <FinalCta />

      {/* Design system showcase */}
      <section className="section" style={{ borderTop: "1px solid var(--color-mist)" }}>
        <div className="container">
          <Eyebrow>Design System — v3 Karirin Brand</Eyebrow>
          <h2>Komponen & tokens</h2>
          <div className="grid-2" style={{ gap: 16, marginTop: 40 }}>
            <CardMist>
              <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 16 }}>Buttons — pill 40px</p>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <ButtonFilled>Get started</ButtonFilled>
                <ButtonOutline>Log in</ButtonOutline>
                <ButtonNav active>Home</ButtonNav>
              </div>
            </CardMist>
            <CardMist>
              <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 16 }}>Tags & badge star</p>
              <Tag>meetings</Tag> <Tag star>Paling populer</Tag>
            </CardMist>
            <CardMist>
              <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 16 }}>Feature list — '+' glyph</p>
              <Feat>HD video & audio</Feat>
              <Feat>Up to 5000 participants</Feat>
            </CardMist>
            <CardMist>
              <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 16 }}>Input</p>
              <Input placeholder="nama@email.com" />
            </CardMist>
            <CardStat label="Pengguna Assessment" value="8.2K" />
            <CardStat label="Sesi Simulasi" value="9.6K" />
          </div>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid var(--color-mist)", padding: "48px 0", fontSize: 14 }}>
        <div className="container" style={{ display: "flex", justifyContent: "space-between", gap: 32, flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: "'Playfair Display', serif", fontSize: 20 }}>
              <img src={`${A}/logokaririn.png`} alt="" style={{ width: 32, height: 32, borderRadius: 8 }} />
              Karirin
            </div>
            <p style={{ marginTop: 8, maxWidth: 280 }}>Try the Role, Reach the Goal.<br />© 2026 Karirin by PT COSNAT.</p>
          </div>
          <div>
            <strong>Program</strong>
            {PROGRAMS.map((p) => <p key={p.name} style={{ marginTop: 8 }}>{p.name}</p>)}
          </div>
          <div>
            <strong>Perusahaan</strong>
            <p style={{ marginTop: 8 }}>Tentang Kami</p>
            <p style={{ marginTop: 8 }}>Kebijakan Privasi</p>
            <p style={{ marginTop: 8 }}>hello@karirin.id</p>
          </div>
        </div>
      </footer>
    </>
  );
}
