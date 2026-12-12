/* Single source of truth untuk data Karirin & scoring mini assessment. */

export const PROGRAMS_DATA = [
  {
    id: "discovery",
    name: "Discovery",
    kind: "Career Assessment",
    badge: "Gratis",
    popular: true,
    duration: "10 menit",
    price: 0,
    unit: "gratis",
    desc: "Tes minat, bakat, dan gaya kerja untuk memetakan jalur karier ekonomi & bisnis yang paling cocok.",
    highlights: [
      "Pemetaan 4 jalur profesi inti",
      "Skor kecocokan & gap skill",
      "Rekomendasi sertifikasi awal",
    ],
    sampleCase: "Analisis profil kecenderungan kerja: ketelitian audit, kepatuhan regulasi pajak, atau pemodelan keuangan.",
  },
  {
    id: "experience",
    name: "Experience",
    kind: "Job Simulation",
    badge: "Simulasi",
    popular: false,
    duration: "90 menit / sesi",
    price: 19900,
    unit: "sesi",
    desc: "Rasakan tugas nyata sebelum melamar: hitung PPh & PPN, audit piutang, hingga susun anggaran.",
    highlights: [
      "Studi kasus dokumen kerja riil",
      "Feedback rubrik standar industri",
      "Portofolio hasil simulasi",
    ],
    sampleCase: "Studi kasus KAP & korporasi: rekonsiliasi piutang usaha, koreksi fiskal PPh Badan, dan proyeksi arus kas.",
    catalog: [
      {
        id: "sim-akuntan-manajemen",
        title: "Simulasi Akuntan Manajemen",
      },
    ],
  },
  {
    id: "connect",
    name: "Connect",
    kind: "Mentoring",
    badge: "1-on-1",
    popular: false,
    duration: "45 menit / sesi",
    price: 99000,
    unit: "sesi",
    desc: "Konsultasi 1-on-1 langsung dengan auditor, konsultan pajak, akuntan, dan financial analyst aktif.",
    highlights: [
      "Review CV & arah karier personal",
      "Bedah realita kerja di KAP/bank",
      "Roadmap persiapan rekrutmen",
    ],
    sampleCase: "Diskusi langsung strategi lolos MT Perbankan, Big 4 Audit, atau persiapan Brevet & CPA bersama praktisi.",
  },
  {
    id: "grow",
    name: "Grow",
    kind: "Career Training",
    badge: "Bersertifikat",
    popular: false,
    duration: "1 minggu intensif",
    price: 299000,
    unit: "program",
    desc: "Pelatihan intensif akuntansi, brevet pajak, dan audit praktis lengkap dengan sertifikat digital.",
    highlights: [
      "Kurikulum aplikatif siap kerja",
      "Proyek akhir didampingi mentor",
      "Sertifikat digital terverifikasi",
    ],
    sampleCase: "Bootcamp praktik pembukuan PSAK, pelaporan e-Faktur/e-Bupot, serta kertas kerja audit berstandar industri.",
    catalog: [
      {
        id: "train-auditor-internal",
        title: "Training Auditor Internal",
      },
    ],
  },
];

export const FAQS_DATA = [
  {
    q: "Untuk siapa Karirin?",
    a: "Mahasiswa tingkat akhir, fresh graduate, job seeker, dan career switcher di bidang ekonomi & bisnis — akuntan, auditor, konsultan pajak, financial analyst, dan perbankan.",
  },
  {
    q: "Apakah hasil assessment bisa jadi acuan pasti?",
    a: "Assessment memetakan kecocokan berdasarkan jawabanmu — pakai sebagai panduan arah awal, lalu uji langsung lewat simulasi kerja dan diskusi bersama mentor.",
  },
  {
    q: "Apa saja yang gratis?",
    a: "Career assessment (Discovery) dan ringkasan rekomendasi karier gratis selamanya. Layanan lanjutan seperti simulasi, mentoring, dan training dibayar per sesi atau per program.",
  },
  {
    q: "Siapa mentornya?",
    a: "Praktisi aktif berpengalaman: auditor, konsultan pajak, akuntan korporat, dan financial analyst dari perusahaan serta firma terkemuka.",
  },
  {
    q: "Apakah sertifikat training diakui?",
    a: "Sertifikat digital Karirin mencatat modul, studi kasus yang diselesaikan, dan jam belajarmu — menjadi bukti konkret kesiapan kerja di portofolio lamaran.",
  },
];

export const ASSESSMENT_QUESTIONS = [
  {
    id: "q1",
    prompt: "Saat mengerjakan studi kasus bisnis, bagian mana yang paling bikin kamu antusias?",
    options: [
      { label: "Menelusuri kejanggalan angka & menguji bukti transaksi", track: "auditor" },
      { label: "Memahami aturan pajak & menyusun strategi efisiensi legal", track: "tax" },
      { label: "Membuat model proyeksi laba, valuasi, & analisis pasar", track: "analyst" },
      { label: "Menyusun pembukuan rapi & memastikan laporan keuangan akurat", track: "accountant" },
    ],
  },
  {
    id: "q2",
    prompt: "Lingkungan dan ritme kerja seperti apa yang paling cocok buatmu?",
    options: [
      { label: "Dinamis pindah-pindah klien/proyek bersama tim audit", track: "auditor" },
      { label: "Riset regulasi terbaru & memberi opini kepatuhan ke klien", track: "tax" },
      { label: "Cepat berbasis data makro, tren industri, & keputusan investasi", track: "analyst" },
      { label: "Terstruktur, konsisten, dan memegang kendali siklus bulanan", track: "accountant" },
    ],
  },
  {
    id: "q3",
    prompt: "Tools atau skill teknis mana yang paling ingin kamu kuasai duluan?",
    options: [
      { label: "Kertas kerja audit (working paper) & uji sampling risiko", track: "auditor" },
      { label: "Perhitungan PPh, PPN, rekonsiliasi fiskal, & Coretax", track: "tax" },
      { label: "Financial modeling Excel, rasio keuangan, & valuasi DCF", track: "analyst" },
      { label: "Jurnal penyesuaian PSAK, buku besar, & laporan arus kas", track: "accountant" },
    ],
  },
  {
    id: "q4",
    prompt: "Target sertifikasi atau jenjang awal yang paling menarik bagimu?",
    options: [
      { label: "Masuk KAP / Internal Audit & mengejar CPA / CIA", track: "auditor" },
      { label: "Ambil Brevet A/B & berkarier di firma konsultan pajak", track: "tax" },
      { label: "Masuk perbankan / riset ekuitas & mengejar CFA / WMI", track: "analyst" },
      { label: "Jadi Finance & Accounting Specialist lalu ke CA", track: "accountant" },
    ],
  },
];

const TRACK_PROFILES = {
  auditor: {
    track: "auditor",
    title: "External / Internal Auditor",
    tagline: "Teliti, kritis terhadap bukti transaksi, dan menikmati kerja berbasis tim & klien.",
    skills: ["Kertas Kerja Audit", "Risk & Control Testing", "Analisis Laporan Keuangan"],
    recommendedSim: "Simulasi Audit Piutang Usaha & Pengujian Bukti Transaksi",
    programId: "experience",
  },
  tax: {
    track: "tax",
    title: "Konsultan Pajak (Tax Specialist)",
    tagline: "Kuat dalam logika regulasi, ketelitian hitung fiskal, dan problem solving kepatuhan.",
    skills: ["PPh 21/23/Badan & PPN", "Rekonsiliasi Fiskal", "Update Regulasi Pajak"],
    recommendedSim: "Simulasi Hitung PPh & PPN serta Koreksi Fiskal",
    programId: "experience",
  },
  analyst: {
    track: "analyst",
    title: "Financial Analyst",
    tagline: "Tajam membaca tren angka, menyusun proyeksi, dan menerjemahkan data jadi strategi.",
    skills: ["Financial Modeling", "Analisis Rasio & Arus Kas", "Budgeting & Forecasting"],
    recommendedSim: "Simulasi Penyusunan Anggaran & Proyeksi Keuangan",
    programId: "experience",
  },
  accountant: {
    track: "accountant",
    title: "Corporate Accountant",
    tagline: "Terstruktur, menjaga integritas pembukuan, dan andal dalam pelaporan standar PSAK.",
    skills: ["Siklus Akuntansi & PSAK", "Rekonsiliasi Bank", "Penyusunan Laporan Keuangan"],
    recommendedSim: "Simulasi Penutupan Buku Bulanan & Rekonsiliasi Akun",
    programId: "experience",
  },
};

export function scoreAssessment(answers) {
  const counts = { auditor: 0, tax: 0, analyst: 0, accountant: 0 };
  for (const val of Object.values(answers || {})) {
    if (Object.hasOwn(counts, val)) {
      counts[val] += 1;
    }
  }
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const [topTrack, topHits] = ranked[0];
  const [secondTrack] = ranked[1];
  const score = Math.min(96, 76 + topHits * 5);

  return {
    score,
    primary: TRACK_PROFILES[topTrack],
    secondary: TRACK_PROFILES[secondTrack],
  };
}

export const MENTORS_DATA = [
  {
    id: "fauzan",
    name: "Fauzan",
    role: "Management Accountant",
    company: "Perusahaan Manufaktur Tbk · Divisi Finance",
    experience: "5+ tahun",
    price: 99000,
    initials: "FZ",
    bio: "Membantu mahasiswa & fresh graduate memahami akuntansi manajemen, penganggaran, pengendalian biaya, dan pelaporan manajerial.",
    focus: ["Akuntansi Biaya & Budgeting", "Analisis Kinerja Keuangan", "Karier Corporate Finance"],
    slots: ["09:00 WIB", "13:00 WIB", "16:00 WIB", "19:30 WIB"],
  },
  {
    id: "ojan",
    name: "Ojan",
    role: "Corporate Finance Manager",
    company: "Industri Perbankan & Jasa Keuangan",
    experience: "7+ tahun",
    price: 99000,
    initials: "OJ",
    bio: "Berpengalaman memimpin perencanaan keuangan dan strategi bisnis korporat; fokus pada manajemen keuangan, arah karier FEB, dan review CV.",
    focus: ["Manajemen Keuangan Korporat", "Strategi Bisnis & Perbankan", "Bedah CV & Interview MT"],
    slots: ["10:00 WIB", "14:00 WIB", "17:00 WIB", "20:00 WIB"],
  },
  {
    id: "nadia",
    name: "Nadia Putri, CPA",
    role: "Senior External Auditor",
    company: "KAP Big 4",
    experience: "6 tahun",
    price: 99000,
    initials: "NP",
    bio: "Praktisi audit eksternal yang membimbing persiapan tes teknis KAP, working paper, dan strategi sertifikasi CPA.",
    focus: ["Persiapan Rekrutmen Big 4", "Simulasi Working Paper Audit", "Strategi Sertifikasi CPA"],
    slots: ["18:30 WIB", "19:30 WIB", "20:30 WIB"],
  },
  {
    id: "bagas",
    name: "Bagas Pratama, BKP",
    role: "Tax Consultant",
    company: "Firma Konsultan Pajak",
    experience: "5 tahun",
    price: 99000,
    initials: "BP",
    bio: "Konsultan pajak bersertifikat yang siap membedah praktik Coretax, rekonsiliasi fiskal, dan jalur karier pajak.",
    focus: ["Koreksi Fiskal & PPh/PPN", "Roadmap Brevet A/B & USKP", "Karier di Divisi Tax"],
    slots: ["11:00 WIB", "15:00 WIB", "19:00 WIB"],
  },
  {
    id: "clarissa",
    name: "Clarissa Wijaya",
    role: "Financial Analyst",
    company: "Perbankan & Riset Ekuitas",
    experience: "5 tahun",
    price: 99000,
    initials: "CW",
    bio: "Analis keuangan perbankan yang mendampingi latihan financial modeling, valuasi DCF, dan persiapan MT Perbankan.",
    focus: ["Financial Modeling & Valuasi", "Persiapan MT Perbankan", "Review Portofolio Analisis"],
    slots: ["09:30 WIB", "13:30 WIB", "18:00 WIB"],
  },
];

export const PAYMENT_METHODS = [
  { id: "qris", label: "QRIS (Semua E-Wallet & Mobile Banking)", badge: "Instan" },
  { id: "va_bca", label: "BCA Virtual Account", badge: "Otomatis" },
  { id: "va_mandiri", label: "Mandiri Virtual Account", badge: "Otomatis" },
  { id: "ewallet", label: "GoPay / OVO / DANA", badge: "Instan" },
];
