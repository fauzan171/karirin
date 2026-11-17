import "./tokens.css";

/* Base styles — Karirin v3: paper canvas, Playfair/Lora serif, Inter body */
document.head.insertAdjacentHTML(
  "beforeend",
  `<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500&family=Lora:wght@400;500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">`
);

export default function GlobalStyles() {
  return (
    <style>{`
      * { box-sizing: border-box; margin: 0; }

      html { scroll-behavior: smooth; }

      body {
        background: var(--color-paper-white);
        color: var(--color-ink-black);
        font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
        font-size: var(--text-body);
        line-height: 1.5;
      }

      /* Hover states — inline styles can't express :hover */
      .btn-filled:hover { background: var(--color-periwinkle-deep); }
      .btn-outline:hover { background: rgba(90, 75, 196, 0.08); }
      .btn-nav:hover { opacity: 0.7; }

      h1, h2 {
        font-family: 'Playfair Display', ui-serif, Georgia, serif;
        font-weight: 400;
        line-height: 1.15;
        color: var(--color-ink-black);
      }
      h1 { font-size: 64px; }
      h2 { font-size: 40px; }
      h3 {
        font-family: 'Lora', ui-serif, Georgia, serif;
        font-weight: 500;
        font-size: var(--text-heading-sm);
        line-height: 1.25;
      }

      .on-dark h1, .on-dark h2, .on-dark h3, .on-dark { color: var(--color-paper-white); }

      .container { max-width: var(--page-max-width); margin: 0 auto; padding: 0 var(--spacing-24); }
      .section { padding: 80px 0; }
      .eyebrow { font-size: 14px; font-weight: 500; color: var(--color-periwinkle-deep); margin-bottom: 8px; }
      .on-dark .eyebrow { color: var(--color-star); }

      .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); }
      .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); }
      .hero-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 48px; align-items: center; }
      .nav-links { display: flex; }

      @media (max-width: 900px) {
        h1 { font-size: 44px; }
        h2 { font-size: 32px; }
        .grid-4 { grid-template-columns: repeat(2, 1fr); }
        .grid-2, .hero-grid { grid-template-columns: 1fr; }
        .nav-links { display: none; }
        .section { padding: 56px 0; }
      }

      @media (max-width: 560px) {
        .grid-4 { grid-template-columns: 1fr; }
        h1 { font-size: 36px; }
        h2 { font-size: 28px; }
      }
    `}</style>
  );
}
